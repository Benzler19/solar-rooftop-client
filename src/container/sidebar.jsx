import React, { useState, useEffect } from "react";
import { Link, useHistory } from "react-router-dom";
import accessMenu from "./menu";
import { Button } from "primereact/button";
import logo from "../assets/image/bg-rooftop.png";

function Sidebar(props) {
  const [menuItems, setMenuItems] = useState([]);
  const [menuprojectItems, setMenuprojectItems] = useState([]);
  const [openDashboard, setOpenDashboard] = useState(false);
  const history = useHistory();
  useEffect(() => {
    const { menuItems, menuprojectItems } = accessMenu({ PERMISSIONS: props.PERMISSIONS });
    setMenuItems(menuItems);
    setMenuprojectItems(menuprojectItems);
  }, []);
  const logout = () => {
    localStorage.clear();
    window.location.reload();
  };

  const _checkPermission = (data, permissions) => {
    if (Array.isArray(permissions)) {
        const permission = permissions.find((item) => item.menu_name === data && item.permission_view === 1);
        return permission !== undefined;
    }
    return false;
};

  const SidebarClass = `
    z-20 
    fixed  
    h-screen 
    bg-none 
    w-[270px]  
    ease-in-out 
    duration-300 
    xl:duration-50 
    xl:-translate-x-0 
    overflow-auto 
    top-0 
    p-5
    bottom-0
    ${props.mobileOpen ? "-translate-x-0" : "-translate-x-full"}
  `;

  const drawer = (
    <div className="flex flex-col justify-center">
      {menuItems.map((item, idx) => (
        <div
          key={idx}
          className="flex flex-col justify-center py-2 w-full hover:bg-white cursor-pointer hover:font-bold group rounded-2xl transition-all"
          onClick={() => history.push(item.to)}
        >
          <div className="flex justify-start items-center font-bold px-2 gap-4 group-hover:text-black">
            <img src="img/right-arrow.png" className="w-4" alt="" />
            <i className={`text-white group-hover:text-black ${item.icon}`}></i>
            <label className="text-center cursor-pointer text-white text-lg group-hover:text-black">{item.name}</label>
          </div>
        </div>
      ))}
    </div>
  );

  const dashboard = menuprojectItems.length > 0 ? (
    <div>
      <button
        onClick={() => setOpenDashboard(!openDashboard)}
        className="w-full flex justify-between items-center py-2 px-10 cursor-pointer hover:bg-white hover:text-black focus:outline-none text-white text-xl rounded-2xl transition-all"
      >
        <span className="flex items-center text-lg">
          <label className="font-medium flex items-center cursor-pointer">
            <i className="pi pi-sun mr-2"></i>
            Inverter
          </label>
        </span>
        <span>
          <i className={`pi ${openDashboard ? "pi-chevron-up" : "pi-chevron-down"}`}></i>
        </span>
      </button>
      {openDashboard && (
        <div className="bg-black rounded-lg mt-2 p-2 transition-all cursor-pointer">
          {menuprojectItems.map((item, idx) => (
            <div
              key={idx}
              className="flex flex-col justify-center m-auto py-2 w-full hover:bg-white cursor-pointer hover:font-bold rounded-2xl transition-all group"
              onClick={() => history.push(item.to)}
            >
              <div className="flex justify-start items-center font-bold px-2 gap-4 group-hover:text-black">
                <Button severity="secondary" text className="text-white h-2" />
                <label className="cursor-pointer text-white text-sm group-hover:text-black">{item.name}</label>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  ) : null;

  return (
    <>
      {props.mobileOpen && (
        <div
          className="fixed inset-0 w-screen h-screen bg-black bg-opacity-80 z-10"
          style={{ pointerEvents: "auto" }}
          onClick={props.handleSidebarToggle}
        ></div>
      )}

      <div className={SidebarClass}>
        <div className="relative h-full bg-black opacity-90 rounded-2xl">
          <Link to="/">
            <div className="w-full lg:h-24 sm:h-12 rounded-none text-white box-border border-b-2 p-2">
              <div className="flex justify-center items-center">
                <img src={logo} alt="Menu" className="h-8 xl:h-10" />
              </div>
              <div className="flex justify-center items-center">
                <label className="text-xl xl:text-xl ml-3 cursor-pointer mt-1">KPAO Energy Wise</label>
              </div>
            </div>
          </Link>

          <div>{drawer}</div>
          <div className="absolute bottom-10 px-14 translate-y-6 text-white">
            <button className="w-full h-14 flex items-center justify-center" onClick={logout}>
              <label className="text-md font-bold cursor-pointer">ออกจากระบบ</label>
              <i className="pi pi-sign-out ml-4"></i>
            </button>
          </div>

          {dashboard}
        </div>
      </div>
    </>
  );
}

export default Sidebar;
