import React, { useState, useEffect } from "react";
import { useHistory } from "react-router-dom";
import { Button } from "primereact";
import "../container/";
function Header(props) {
  const [currentTime, setCurrentTime] = useState("");
  const currentDate = new Date().toLocaleDateString("th-TH", { year: "numeric", month: "long", day: "numeric" });
  const updateDateTime = () => {
    const now = new Date();

    const currentTime = now.toLocaleTimeString("th-TH", { hour12: false, hour: "numeric", minute: "numeric" });
    setCurrentTime(`${currentTime}`);
  };

  useEffect(() => {
    const interval = setInterval(() => {
      updateDateTime();
    }, 1000); 

    return () => clearInterval(interval);
  }, []);
  return (
        <div className="xl:hidden">
          <button
            onClick={() => {
              props.handleSidebarToggle();
            }}
            className=" text-black h-full pi pi-bars bg-none px-5"
          />
        </div>
  );
}
export default Header;
