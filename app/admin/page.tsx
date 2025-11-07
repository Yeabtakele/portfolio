"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Mail,
  Phone,
  MapPin,
  Search,
  Filter,
  Download,
  Send,
  CheckCircle,
  XCircle,
  AlertCircle,
  LogOut,
  Settings,
  BarChart3,
  Globe,
  RefreshCw,
} from "lucide-react"
import { useToast } from "@/hooks/use-toast"

interface Booking {
  id: string
  first_name: string
  last_name: string
  email: string
  phone: string
  country?: string
  tour_type: string
  group_size: number
  selected_date: string
  time_slot: string
  special_requests?: string
  language?: string
  status: "pending" | "confirmed" | "cancelled" | "completed"
  created_at: string
}

export default function AdminDashboard() {
  const router = useRouter()
  const { toast } = useToast()
  const [bookings, setBookings] = useState<Booking[]>([])
  const [filteredBookings, setFilteredBookings] = useState<Booking[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null)
  const [emailTemplate, setEmailTemplate] = useState("")
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchBookings()
  }, [])

  useEffect(() => {
    filterBookings()
  }, [bookings, searchTerm, statusFilter])

  const fetchBookings = async () => {
    try {
      const response = await fetch("/api/bookings")
      const data = await response.json()
      if (data.success) {
        setBookings(data.bookings)
      }
    } catch (error) {
      console.error("Error fetching bookings:", error)
      toast({
        title: "Error",
        description: "Failed to fetch bookings",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const filterBookings = () => {
    let filtered = bookings

    if (searchTerm) {
      filtered = filtered.filter(
        (booking) =>
          booking.first_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          booking.last_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          booking.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
          booking.id.toLowerCase().includes(searchTerm.toLowerCase()),
      )
    }

    if (statusFilter !== "all") {
      filtered = filtered.filter((booking) => booking.status === statusFilter)
    }

    setFilteredBookings(filtered)
  }

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" })
      toast({
        title: "👋 Logged Out",
        description: "You have been successfully logged out.",
      })
      router.push("/admin/login")
    } catch (error) {
      console.error("Logout error:", error)
    }
  }

  const updateBookingStatus = async (bookingId: string, newStatus: Booking["status"]) => {
    try {
      // Here you would call your API to update the booking status
      // For now, we'll update locally
      setBookings((prev) =>
        prev.map((booking) => (booking.id === bookingId ? { ...booking, status: newStatus } : booking)),
      )

      toast({
        title: "✅ Status Updated",
        description: `Booking ${bookingId} status changed to ${newStatus}`,
      })
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update booking status",
        variant: "destructive",
      })
    }
  }

  const sendCustomEmail = async () => {
    if (!selectedBooking || !emailTemplate) {
      toast({
        title: "❌ Error",
        description: "Please select a booking and enter email content",
        variant: "destructive",
      })
      return
    }

    // Here you would call your email API
    toast({
      title: "📧 Email Sent",
      description: `Custom email sent to ${selectedBooking.email}`,
    })

    setEmailTemplate("")
    setSelectedBooking(null)
  }

  const getStatusBadge = (status: Booking["status"]) => {
    const colors = {
      pending: "bg-yellow-100 text-yellow-800",
      confirmed: "bg-green-100 text-green-800",
      cancelled: "bg-red-100 text-red-800",
      completed: "bg-blue-100 text-blue-800",
    }

    return <Badge className={colors[status]}>{status.charAt(0).toUpperCase() + status.slice(1)}</Badge>
  }

  const stats = {
    total: bookings.length,
    pending: bookings.filter((b) => b.status === "pending").length,
    confirmed: bookings.filter((b) => b.status === "confirmed").length,
    completed: bookings.filter((b) => b.status === "completed").length,
  }

  const tourTypeNames: Record<string, string> = {
    "addis-historical": "Addis Ababa Historical Tour",
    "cultural-immersion": "Cultural Immersion Experience",
    "nature-highlights": "Addis Highlights & Nature",
    "photography-tour": "Photography Tour",
    "custom-tour": "Custom Tour Package",
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-4">
              <h1 className="text-2xl font-bold text-gray-900">🇪🇹 Admin Dashboard</h1>
              <Badge variant="outline">Eyob Salemot Tours</Badge>
            </div>

            <div className="flex items-center space-x-4">
              <Button variant="outline" size="sm" onClick={() => router.push("/admin/blog")}>
                📝 Blog
              </Button>
              <Button variant="outline" size="sm" onClick={() => router.push("/admin/settings")}>
                <Settings className="h-4 w-4 mr-2" />
                Settings
              </Button>
              <Button variant="outline" size="sm" onClick={fetchBookings}>
                <RefreshCw className="h-4 w-4 mr-2" />
                Refresh
              </Button>
              <Button variant="outline" size="sm" onClick={handleLogout}>
                <LogOut className="h-4 w-4 mr-2" />
                Logout
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Total Bookings</p>
                  <p className="text-3xl font-bold text-gray-900">{stats.total}</p>
                </div>
                <BarChart3 className="h-8 w-8 text-blue-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Pending</p>
                  <p className="text-3xl font-bold text-yellow-600">{stats.pending}</p>
                </div>
                <AlertCircle className="h-8 w-8 text-yellow-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Confirmed</p>
                  <p className="text-3xl font-bold text-green-600">{stats.confirmed}</p>
                </div>
                <CheckCircle className="h-8 w-8 text-green-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Completed</p>
                  <p className="text-3xl font-bold text-blue-600">{stats.completed}</p>
                </div>
                <CheckCircle className="h-8 w-8 text-blue-600" />
              </div>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="bookings" className="space-y-6">
          <TabsList>
            <TabsTrigger value="bookings">📋 Bookings</TabsTrigger>
            <TabsTrigger value="email">📧 Email Center</TabsTrigger>
            <TabsTrigger value="analytics">📊 Analytics</TabsTrigger>
          </TabsList>

          {/* Bookings Tab */}
          <TabsContent value="bookings" className="space-y-6">
            {/* Filters */}
            <Card>
              <CardHeader>
                <CardTitle>Booking Management</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-col sm:flex-row gap-4 mb-6">
                  <div className="flex-1">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                      <Input
                        placeholder="Search bookings..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-10"
                      />
                    </div>
                  </div>

                  <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger className="w-48">
                      <Filter className="h-4 w-4 mr-2" />
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Status</SelectItem>
                      <SelectItem value="pending">Pending</SelectItem>
                      <SelectItem value="confirmed">Confirmed</SelectItem>
                      <SelectItem value="cancelled">Cancelled</SelectItem>
                      <SelectItem value="completed">Completed</SelectItem>
                    </SelectContent>
                  </Select>

                  <Button variant="outline">
                    <Download className="h-4 w-4 mr-2" />
                    Export
                  </Button>
                </div>

                {/* Bookings List */}
                <div className="space-y-4">
                  {filteredBookings.map((booking) => (
                    <Card key={booking.id} className="hover:shadow-md transition-shadow">
                      <CardContent className="p-6">
                        <div className="grid lg:grid-cols-4 gap-4">
                          <div className="lg:col-span-2">
                            <div className="flex items-start justify-between mb-2">
                              <div>
                                <h3 className="font-semibold text-lg">
                                  {booking.first_name} {booking.last_name}
                                </h3>
                                <p className="text-sm text-gray-600">ID: {booking.id}</p>
                              </div>
                              {getStatusBadge(booking.status)}
                            </div>

                            <div className="space-y-1 text-sm text-gray-600">
                              <p className="flex items-center gap-2">
                                <Mail className="h-4 w-4" />
                                {booking.email}
                              </p>
                              <p className="flex items-center gap-2">
                                <Phone className="h-4 w-4" />
                                {booking.phone}
                              </p>
                              {booking.country && (
                                <p className="flex items-center gap-2">
                                  <MapPin className="h-4 w-4" />
                                  {booking.country}
                                </p>
                              )}
                              {booking.language && (
                                <p className="flex items-center gap-2">
                                  <Globe className="h-4 w-4" />
                                  {booking.language}
                                </p>
                              )}
                            </div>
                          </div>

                          <div>
                            <h4 className="font-medium text-gray-900 mb-2">Tour Details</h4>
                            <div className="space-y-1 text-sm text-gray-600">
                              <p>
                                <strong>Tour:</strong> {tourTypeNames[booking.tour_type] || booking.tour_type}
                              </p>
                              <p>
                                <strong>Date:</strong> {new Date(booking.selected_date).toLocaleDateString()}
                              </p>
                              <p>
                                <strong>Time:</strong> {booking.time_slot}
                              </p>
                              <p>
                                <strong>Group:</strong> {booking.group_size} people
                              </p>
                            </div>

                            {booking.special_requests && (
                              <div className="mt-2">
                                <p className="text-sm font-medium text-gray-700">Special Requests:</p>
                                <p className="text-sm text-gray-600">{booking.special_requests}</p>
                              </div>
                            )}
                          </div>

                          <div className="flex flex-col gap-2">
                            <Button
                              size="sm"
                              onClick={() => updateBookingStatus(booking.id, "confirmed")}
                              disabled={booking.status === "confirmed"}
                              className="bg-green-600 hover:bg-green-700"
                            >
                              <CheckCircle className="h-4 w-4 mr-1" />
                              Confirm
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => updateBookingStatus(booking.id, "cancelled")}
                              disabled={booking.status === "cancelled"}
                            >
                              <XCircle className="h-4 w-4 mr-1" />
                              Cancel
                            </Button>
                            <Button size="sm" variant="outline" onClick={() => setSelectedBooking(booking)}>
                              <Send className="h-4 w-4 mr-1" />
                              Email
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>

                {filteredBookings.length === 0 && (
                  <div className="text-center py-12">
                    <div className="text-6xl mb-4">📋</div>
                    <h3 className="text-xl font-semibold text-gray-900 mb-2">No bookings found</h3>
                    <p className="text-gray-600">Try adjusting your search terms or filters</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Email Center Tab */}
          <TabsContent value="email" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Email Communication Center</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid lg:grid-cols-2 gap-6">
                  <div>
                    <h3 className="font-medium mb-4">Select Booking</h3>
                    <Select
                      value={selectedBooking?.id || ""}
                      onValueChange={(value) => {
                        const booking = bookings.find((b) => b.id === value)
                        setSelectedBooking(booking || null)
                      }}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Choose a booking..." />
                      </SelectTrigger>
                      <SelectContent>
                        {bookings.map((booking) => (
                          <SelectItem key={booking.id} value={booking.id}>
                            {booking.first_name} {booking.last_name} - {booking.id}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>

                    {selectedBooking && (
                      <div className="mt-4 p-4 bg-gray-50 rounded-lg">
                        <h4 className="font-medium">Selected Booking:</h4>
                        <p className="text-sm text-gray-600">
                          {selectedBooking.first_name} {selectedBooking.last_name}
                          <br />
                          {selectedBooking.email}
                          <br />
                          {tourTypeNames[selectedBooking.tour_type] || selectedBooking.tour_type}
                        </p>
                      </div>
                    )}
                  </div>

                  <div>
                    <h3 className="font-medium mb-4">Email Template</h3>
                    <Textarea
                      placeholder="Enter your custom email message..."
                      value={emailTemplate}
                      onChange={(e) => setEmailTemplate(e.target.value)}
                      rows={8}
                      className="mb-4"
                    />

                    <Button onClick={sendCustomEmail} className="w-full">
                      <Send className="h-4 w-4 mr-2" />
                      Send Custom Email
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Analytics Tab */}
          <TabsContent value="analytics" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Booking Analytics</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                  <div className="p-4 bg-blue-50 rounded-lg">
                    <h4 className="font-medium text-blue-900">Most Popular Tour</h4>
                    <p className="text-2xl font-bold text-blue-600">Historical Tour</p>
                    <p className="text-sm text-blue-700">45% of bookings</p>
                  </div>

                  <div className="p-4 bg-green-50 rounded-lg">
                    <h4 className="font-medium text-green-900">Average Group Size</h4>
                    <p className="text-2xl font-bold text-green-600">
                      {bookings.length > 0
                        ? (bookings.reduce((sum, b) => sum + b.group_size, 0) / bookings.length).toFixed(1)
                        : "0"}{" "}
                      people
                    </p>
                    <p className="text-sm text-green-700">Per booking</p>
                  </div>

                  <div className="p-4 bg-purple-50 rounded-lg">
                    <h4 className="font-medium text-purple-900">Top Countries</h4>
                    <p className="text-lg font-bold text-purple-600">USA, Spain, Egypt</p>
                    <p className="text-sm text-purple-700">Most bookings from</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
