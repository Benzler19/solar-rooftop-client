import React, { useState } from "react";
import { Button, InputText } from "primereact";
import { AuthConsumer } from "../../role-access/authContext";
import "./Login.scss";
import Bg from "../../assets/Background/login1.png";

const Login = () => {
  const [state, setState] = React.useState({
    username: "",
    password: "",
  });

  return (
    <AuthConsumer>
      {({ _handleLogin }) => (
        <div className="relative bg-gradient-to-r from-black via-gray-800 to-black animate-gradient-x">
          <div className="absolute inset-0 flex items-center justify-center">
            <img
              src={Bg}
              alt="Watermark"
              className="opacity-25 watermark-image"
            />
          </div>
          <div className="flex justify-center items-center min-h-screen backdrop-blur-[1px] relative z-10">
            <form
              className="login lg:w-[40rem] sm:w-[35rem] w-[23rem]"
              onSubmit={(e) => {
                e.preventDefault();
                _handleLogin(state);
              }}
            >
              <p className="text-2xl font-bold">ลงชื่อเข้าใช้งาน</p>
              <input
                type="text"
                placeholder="ชื่อผู้ใช้งาน"
                autoComplete="username"
                onChange={(e) => {
                  setState({ ...state, username: e.target.value });
                }}
              />
              <input
                type="password"
                placeholder="รหัสผ่าน"
                autoComplete="current-password"
                onChange={(e) => {
                  setState({ ...state, password: e.target.value });
                }}
              />
              <button className="bg-red-600 hover:bg-red-900 text-white font-asap text-base cursor-pointer uppercase w-20 py-2 mt-2 ml-[-5px] rounded-[5px] shadow-lg shadow-red-600 transition-colors duration-300">
                Login
              </button>
            </form>
          </div>
        </div>
      )}
    </AuthConsumer>
  );
};

export default Login;
