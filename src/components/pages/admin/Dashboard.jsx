import AdminHeader, { AdminMain } from "../../layout/AdminHeader";
import AdminFooter from "../../layout/AdminFooter";
import { useNavigate } from "react-router-dom";
import {useEffect} from 'react';
import { useSelector } from "react-redux";
export default function Dashboard() {

    const [isAdminAuthenticated,access_token ] = useSelector((state) => [state.admin.isAdminAuthenticated, state.admin.access_token]);  

    const navigate = useNavigate();
    useEffect(() => {
        if (!isAdminAuthenticated || !access_token) {
            navigate("/system/admin/login");
        }

    }, []);

  return (
    <>
      <AdminHeader />
      <AdminMain>
        <h1>Welcome to the Admin Dashboard</h1>
        <p>This is the admin dashboard page. You can manage your application from here.</p>
      <AdminFooter />
      </AdminMain>
      
    </>
  );
}