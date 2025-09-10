import React, { useState, useEffect } from "react";
import { useHistory } from "react-router-dom";
// import { Button } from "primereact"; // ถ้าไม่ใช้ Button สามารถลบการ import นี้ได้
import "."; // แก้ไขให้ถูกต้องตามไฟล์ที่ต้องการ import

function Footer(props) {
    const [currentTime, setCurrentTime] = useState("");
    const currentDate = new Date().toLocaleDateString("th-TH", {
        year: "numeric",
        month: "long",
        day: "numeric",
    });

    const updateDateTime = () => {
        const now = new Date();
        const currentTime = now.toLocaleTimeString("th-TH", {
            hour12: false,
            hour: "numeric",
            minute: "numeric",
        });
        setCurrentTime(`${currentTime}`);
    };

    useEffect(() => {
        const interval = setInterval(() => {
            updateDateTime();
        }, 1000); // อัพเดททุก ๆ วินาที

        // ล้าง interval เมื่อคอมโพเนนต์ถูกถอดออก
        return () => clearInterval(interval);
    }, []);

    return (
        <div className="h-[3.8rem] ml-[0px] xl:ml-[230px] flex flex-wrap justify-end items-center z-[800] bg-[#033A66] ">
            <div className="xl:hidden"></div>
            <div>
                <label className="max-xl:hidden flex justify-end items-center text-xl text-white mr-[10rem] translate-y-3">
                    {currentDate}
                </label>
                <label className="max-xl:hidden flex justify-end items-center text-3xl text-white font-bold mr-5 -translate-y-5">
                    {currentTime}
                </label>
            </div>
        </div>
    );
}

export default Footer;