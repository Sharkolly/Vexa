import { lazy, Suspense } from "react";
import {
  createBrowserRouter,
  createRoutesFromElements,
  Route,
  RouterProvider,
} from "react-router-dom";

import { Toaster } from "react-hot-toast";
const Home = lazy(() => import("./pages/Home"));
// const AddToCart = lazy(() => import("./pages/AddToCart"));
const SignIn = lazy(() => import("./pages/auth/SignIn"));
const SignUp = lazy(() => import("./pages/auth/SignUp"));
const Delivery = lazy(() => import("./pages/Delivery"));
const NotFound = lazy(() => import("./pages/404"));
const Search = lazy(() => import("./pages/Search"));
const Layout = lazy(() => import("../components/ui/Layout"));
const LayoutNoFooter = lazy(() => import("../components/ui/LayoutNoFooter"));
const ForgotPassword = lazy(() => import("./pages/auth/forgot-password"));
const Services = lazy(() => import("./pages/Services"));
const ProtectedRoute = lazy(() => import("../components/ProtectedRoute"));
const ProductDetails = lazy(() => import("./pages/Product"));
const Cart = lazy(() => import("./pages/Cart"));
const Shop = lazy(() => import("./pages/Shop"));
const VendorProduct = lazy(() => import("./pages/VendorProduct"));
// const VendorProduct2 = lazy(() => import("./pages/VendorProduct2"));
const Profile = lazy(() => import("./pages/Profile"));
const SuccessfulOrdersPage = lazy(() => import("./pages/Order"));
const VendorComingSoon = lazy(() => import("./pages/ComingSoon"));
const Checkout = lazy(() => import("./pages/Checkout"));
const RedirectRoute = lazy(() => import("../components/RedirectRoute"));
import Loader from "../components/Loader";
import PaymentSuccess from "./pages/PaymentSuccess";
import { RouteErrorBoundary } from "../components/ui/RouteErrorBoundary";

function App() {
  const router = createBrowserRouter(
    createRoutesFromElements(
      <Route>
        <Route
          errorElement={<RouteErrorBoundary />}
          path="/login"
          element={
            <RedirectRoute>
              <SignIn />
            </RedirectRoute>
          }
        />
        <Route
          path="/signup"
          errorElement={<RouteErrorBoundary/>}
          element={
            <RedirectRoute>
              <SignUp />
            </RedirectRoute>
          }
        />
        <Route
        errorElement={<RouteErrorBoundary/>}
          path="/forgot-password"
          element={
            <RedirectRoute>
              <ForgotPassword />
            </RedirectRoute>
          }
        />
        <Route
          path="/"
          element={<Layout />}
          errorElement={<RouteErrorBoundary />}
        >
          <Route index element={<Home />} />
          <Route path="/services" element={<Services />} />
          <Route path="*" element={<NotFound />} />
        </Route>

        <Route path="/" element={<LayoutNoFooter />}>
          <Route
            path="/products/:category/:subCategory/:slug/:id"
            element={<ProductDetails />}
          />

          <Route path="/shop" element={<Shop />} />
          <Route path="/vendor/:id/:businessName" element={<VendorProduct />} />
          {/*   <Route path="/vendor2/:id" element={<VendorProduct2 />} /> */}
          <Route path="/search/category/:category" element={<Search />} />
          <Route
            path="/checkout"
            element={
              <ProtectedRoute>
                <Checkout />
              </ProtectedRoute>
            }
          />
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <Profile />
              </ProtectedRoute>
            }
          />
          <Route
            path="/delivery"
            element={
              <ProtectedRoute>
                <Delivery />
              </ProtectedRoute>
            }
          />
          <Route
            path="/saved-products"
            element={
              <ProtectedRoute>
                {/* <Delivery /> */}
                <VendorComingSoon />
              </ProtectedRoute>
            }
          />
          <Route
            path="/orders"
            element={
              <ProtectedRoute>
                <SuccessfulOrdersPage />
                {/* <VendorComingSoon/> */}
              </ProtectedRoute>
            }
          />
          <Route path="/cart" element={<Cart />} />
        </Route>
        <Route
          path="/payment-callback"
          element={
            <ProtectedRoute>
              <PaymentSuccess />
            </ProtectedRoute>
          }
        />
      </Route>,
    ),
  );
  // http://localhost:5174/payment-callback?trxref=FEXA-6b1051a97e64cc24baf75558&reference=FEXA-6b1051a97e64cc24baf75558
  return (
    <Suspense fallback={<Loader />}>
      <RouterProvider router={router} />
      <Toaster />
    </Suspense>
  );
}

export default App;
