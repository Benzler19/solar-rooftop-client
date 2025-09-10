import React, { useState } from "react";
import { Header, Content, Sidebar, Footer } from "./index";
import { AuthConsumer } from "../role-access/authContext"
const Login = React.lazy(() => import("../component/Login/Login"))

function Layout(props) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleSidebarToggle = () => {
    setMobileOpen(!mobileOpen);
  };

  return (
    <AuthConsumer>
      {({ authenticated, user, permissions, _handleLogout }) =>
        authenticated ? (
          <div className="bg-[url('/img/bg-sky.jpg')] bg-fixed w-screen h-screen bg-cover ">
            <Header handleSidebarToggle={handleSidebarToggle} />
            <Sidebar
              mobileOpen={mobileOpen}
              handleSidebarToggle={handleSidebarToggle}
              USER={user}
              PERMISSIONS={permissions}
              handleLogout={_handleLogout}
            />
            <div className="overflow-y-auto h-full w-full fixed">
              <Content USER={user} PERMISSIONS={permissions} handleLogout={_handleLogout} />
              <br/>
            </div>
          </div>
        ) : (
          <Login />
        )
      }
    </AuthConsumer>
  )
}

export default Layout;
