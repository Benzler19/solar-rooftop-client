import React, { useState, useEffect } from 'react';
const Clock = () => {
    const [currentTime, setCurrentTime] = useState(new Date());
    useEffect(() => {
        const intervalId = setInterval(() => {
            setCurrentTime(new Date());
        }, 1000);
        return () => clearInterval(intervalId);
    }, []);


    const currentDate = new Date()
    const formattedDate = currentDate.toLocaleString("th-TH", {
        year: "numeric",
        month: "long",
        day: "numeric",
        hour12: false,
    })

    const formattedTime = currentTime.toLocaleString("th-TH", {
        hour: "numeric",
        minute: "numeric",
        second: "numeric",
        hour12: false,
    });
    return (
        <>
            <div className="font-black text-white mt-20 flex-col justify-center text-[clamp(1rem,1.2vw,1.5rem)]">
                <div className="flex justify-center mb-2 mr-14">
                    <label>{formattedDate}</label>
                </div>
                <div className="flex justify-center mr-14">
                    <label>{formattedTime}</label>
                </div>
            </div>
        </>

    );
};

export default Clock;
