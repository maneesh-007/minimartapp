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

export default function App() {
  return (
    <ErrorBoundary fallback={<h1>Sorry Some error Occured Please Try Later </h1>}>
      <Provider store={store}>
        <Router>
          <Routes>
            <Route path="/" element={<Home />} />
            
            <Route path="/signup" element={<Register />} />
            <Route path="/login" element={<Login />} />
            <Route path="/checkout" element={<CheckOut />} />

            {/* Pathless-element parent just prefixes /system/admin */}
            <Route path="/system/admin">
              <Route path="login" element={<AdminLogin />} />
               <Route path="dashboard" element={<Dashboard />} />
               <Route path="add-product" element={<AddProduct />} />
              {/* <Route path="products" element={<AdminProducts />} /> */} 
            </Route>
          </Routes>
        </Router>
      </Provider>
    </ErrorBoundary>
  );
}