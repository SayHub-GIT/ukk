import { createBrowserRouter, RouterProvider } from "react-router-dom";
import Layout from "./components/Layout";
import ProtectedRoute from "./components/ProtectedRoute";
import { AuthProvider } from "./contexts/AuthContext";
import AdminPaymentsPage from "./pages/AdminPaymentsPage";
import BookingPage from "./pages/BookingPage";
import BookingReviewPage from "./pages/BookingReviewPage";
import HomePage from "./pages/HomePage";
import LoginPage from "./pages/LoginPage";
import MyReservationsPage from "./pages/MyReservationsPage";
import NotFoundPage from "./pages/NotFoundPage";
import PaymentPage from "./pages/PaymentPage";
import PaymentResultPage from "./pages/PaymentResultPage";
import PaymentsPage from "./pages/PaymentsPage";
import RegisterPage from "./pages/RegisterPage";
import ReservationDetailPage from "./pages/ReservationDetailPage";
import RoomDetailPage from "./pages/RoomDetailPage";
import RoomsPage from "./pages/RoomsPage";
import VerifyEmailPage from "./pages/VerifyEmailPage";
import AdminDashboardPage from "./pages/AdminDashboardPage";
import AdminRoomsPage from "./pages/AdminRoomsPage";
import AdminRestaurantPage from "./pages/AdminRestaurantPage";
import AdminRestaurantOrdersPage from "./pages/AdminRestaurantOrdersPage";
import AdminPaymentsTransactionsPage from "./pages/AdminPaymentsTransactionsPage";
import MyRestaurantOrdersPage from "./pages/MyRestaurantOrdersPage";
import RestaurantOrderDetailPage from "./pages/RestaurantOrderDetailPage";
import RestaurantPage from "./pages/RestaurantPage";
import AdminBookingsPage from "./pages/AdminBookingsPage";
import ReceptionistDashboardPage from "./pages/ReceptionistDashboardPage";
import ReceptionistArrivalsPage from "./pages/ReceptionistArrivalsPage";
import ReceptionistCheckOutPage from "./pages/ReceptionistCheckOutPage";
import ReceptionistGuestsPage from "./pages/ReceptionistGuestsPage";
import ReceptionistBookingDetailPage from "./pages/ReceptionistBookingDetailPage";
import ManagerDashboardPage from "./pages/ManagerDashboardPage";

const router = createBrowserRouter([
  {
    element: <Layout />,
    children: [
      { index: true, element: <HomePage /> },
      { path: "login", element: <LoginPage /> },
      { path: "register", element: <RegisterPage /> },
      { path: "verify-email/:token", element: <VerifyEmailPage /> },
      { path: "rooms", element: <RoomsPage /> },
      { path: "rooms/:id", element: <RoomDetailPage /> },
      { path: "restaurant", element: <RestaurantPage /> },
      {
        element: <ProtectedRoute />,
        children: [
          { path: "account", element: <PaymentsPage /> },
          { path: "payments", element: <PaymentsPage /> },
          { path: "payments/:id", element: <PaymentPage /> },
          { path: "payments/result", element: <PaymentResultPage /> },
          { path: "reservations", element: <MyReservationsPage /> },
          { path: "reservations/:id", element: <ReservationDetailPage /> },
          { path: "booking/:roomId", element: <BookingPage /> },
          { path: "booking/review", element: <BookingReviewPage /> },
          { path: "my-restaurant-orders", element: <MyRestaurantOrdersPage /> },
          { path: "my-restaurant-orders/:id", element: <RestaurantOrderDetailPage /> },
        ],
      },
    {
      element:<ProtectedRoute staffOnly />,
      children:[
        { path:"admin", element:<AdminDashboardPage/> },
        { path:"admin/bookings", element:<AdminBookingsPage/> },
        { path:"admin/payments", element:<AdminPaymentsPage/> },
        { path:"admin/payments/transactions", element:<AdminPaymentsTransactionsPage/> },
        { path:"admin/rooms", element:<AdminRoomsPage/> },
        { path:"admin/restaurant", element:<AdminRestaurantPage/> },
        { path:"admin/restaurant-orders", element:<AdminRestaurantOrdersPage/> },
        { path:"receptionist", element:<ReceptionistDashboardPage/> },
        { path:"receptionist/arrivals", element:<ReceptionistArrivalsPage/> },
        { path:"receptionist/check-out", element:<ReceptionistCheckOutPage/> },
        { path:"receptionist/guests", element:<ReceptionistGuestsPage/> },
        { path:"receptionist/guests/:id", element:<ReceptionistBookingDetailPage/> },
        { path:"manager", element:<ManagerDashboardPage/> },
      ]
    },
      { path: "*", element: <NotFoundPage /> },
    ],
  },
]);

function App() {
  return (
    <AuthProvider>
      <RouterProvider router={router} />
    </AuthProvider>
  );
}

export default App;