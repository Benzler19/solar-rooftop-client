import React, { useEffect } from "react";

const Loading = (show) => {
    const { shows } = show;

    useEffect(() => {
        shows ?  _disableContent() : _ableContent() 
    }, [shows]);

    const _disableContent = () =>
        document.getElementById("root").classList.contains("disabled-content");
    const _ableContent = () =>
        document.getElementById("root").classList.contains("disabled-content");

    return shows ? (
            <div
            className="w-screen h-screen fixed bg-slate-500 inset-0 z-[9999] opacity-60">
                <div className='flex space-x-2 justify-center items-center bg-none h-screen '>
                    <span className='sr-only'>Loading...</span>
                    <div className='h-8 w-8 bg-[#00ff38] rounded-full animate-bounce [animation-delay:-0.3s]'></div>
                    <div className='h-8 w-8 bg-[#1be1cb] rounded-full animate-bounce [animation-delay:-0.15s]'></div>
                    <div className='h-8 w-8 bg-[#24D7FE] rounded-full animate-bounce'></div>
                </div>
            </div>
    )
    : (
        <>
    
        </>
      )
};

export default Loading;
