import "./App.css";
import Home from "./components/pages/Home";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { ErrorBoundary } from "react-error-boundary";
import { Provider } from "react-redux";

// Import Pages
import store from "./store/store";
import AddProduct from "./components/pages/admin/AddProduct";
import Register from "./components/pages/Register";
import Login from "./components/pages/Login";
import CheckOut from "./components/pages/CheckOut";
import AdminLogin from "./components/pages/admin/AdminLogin";
import Dashboard from "./components/pages/admin/Dashboard";
import Products from "./components/pages/admin/Products";
import EditProduct from "./components/pages/admin/EditProduct";
import About from "./components/pages/About";
import Contact from "./components/pages/Contact";
import Featured from "./components/pages/Featured";
import Feedback from "./components/pages/admin/Feedback";
import Transactions from "./components/pages/admin/Transactions";
import Sales from "./components/pages/admin/Sales";
import CustomerRouteGuard from "./components/CustomerRouteGuard";
import AdminRouteGuard from "./components/AdminRouteGuard";

export default function App() {
  return (
    <ErrorBoundary fallback={<h1>Sorry Some error Occured Please Try Later </h1>}>
      <Provider store={store}>
        <Router>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/about" element={<About />} />
            <Route path="/featured" element={<Featured />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/signup" element={<Register />} />
            <Route path="/login" element={<Login />} />
           { /* Authenticated Customer Routes */ }
            <Route element={<CustomerRouteGuard />}>
              <Route path="/checkout" element={<CheckOut />} />
            </Route>
            {/* Pathless-element parent just prefixes /system/admin */}
            
            <Route path="/system/admin">

              <Route path="login" element={<AdminLogin />} />
               
               {/* protected admin routes */}
               <Route element={<AdminRouteGuard/>}> 

               <Route path="dashboard" element={<Dashboard />} />
               <Route path="feedback" element={<Feedback />} />
               <Route path="add-product" element={<AddProduct />} />
               <Route path="products/:id" element={<EditProduct />} />
               <Route path="products" element={<Products />} />  
               <Route path="sales/:period" element={<Sales />} />
               <Route path="transactions/:period/:kind" element={<Transactions/>} />
               </Route>
            </Route>
          </Routes>
        </Router>
      </Provider>
    </ErrorBoundary>
  );
}