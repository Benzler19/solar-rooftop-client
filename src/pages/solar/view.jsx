import React, { useState, useEffect } from "react";
import { Card } from "primereact/card";
import { Loading } from "../../component/custom-component";
import axios from "axios";
import earth from "../../assets/image/planet-earth.png";
import sun from "../../assets/image/solar-sun.png";
import { GoogleMap, useJsApiLoader, Marker } from "@react-google-maps/api";
import "./animation.css";
import { motion } from "framer-motion";
import GLOBAL from "../../../GLOBAL";
import solarStreet from "../../assets/image/streetlight.png";

const View = () => {
  const [key, setKey] = useState(Date.now());
  const [state, setState] = useState({
    meter: [],
    inverter: [],
    loading: true,
    defaultCenter: { lat: 14.9788739, lng: 102.0846441 },
    markerPosition: { lat: 14.9788739, lng: 102.0846441 },
  });
  const emissionFactor = 0.543; // kgCO₂ per kWh (ตาม กฟผ.)

  useEffect(() => {
    const fetchData = async () => {
      const response = await axios.get(
        "http://43.229.134.24:3001/lamp_data_left"
      );
      const lampData = response.data;
      const oneHourAgo = Date.now() - 3600000;
      const filterSolar = (lampData || []).filter((row) => {
        if (!row?.datetime) return false;
        const datetime = new Date(row.datetime).getTime();
        if (isNaN(datetime)) return false;
        return datetime >= oneHourAgo;
      });
      const totalEnergy = filterSolar.reduce((sum, item) => {
        const energy = parseFloat(item.Generated_energy_of_day);
        return sum + (isNaN(energy) ? 0 : energy);
      }, 0);

      const formattedTotal = totalEnergy.toLocaleString();
      setState({
        ...state,
        lampData: filterSolar,
        SolarTotalEnergy: formattedTotal,
        loading: false,
      });
    };
    fetchData();
    setKey(Date.now());
  }, []);

  const formatEnergyYearUnit = (wh) => {
    if (wh >= 1_000_000) {
      return (
        (wh / 1_000_000).toLocaleString(undefined, {
          maximumFractionDigits: 2,
        }) + " MWh/ปี"
      );
    } else if (wh >= 1_000) {
      return (
        (wh / 1_000).toLocaleString(undefined, { maximumFractionDigits: 2 }) +
        " kWh/ปี"
      );
    } else {
      return wh.toLocaleString() + " Wh/ปี";
    }
  };

  const formatEnergyDayUnit = (wh) => {
    if (!wh || isNaN(wh)) return "0 Wh/วัน";

    if (wh >= 1_000_000) {
      return (
        (wh / 1_000_000).toLocaleString(undefined, {
          maximumFractionDigits: 2,
        }) + " MWh/วัน"
      );
    } else if (wh >= 1_000) {
      return (
        (wh / 1_000).toLocaleString(undefined, { maximumFractionDigits: 2 }) +
        " kWh/วัน"
      );
    } else {
      return wh.toLocaleString() + " Wh/วัน";
    }
  };

  const calculateCO2Reduction = () => {
    const dailyWh = parseFloat(
      state.SolarTotalEnergy?.replace(/,/g, "") || "0"
    );
    const yearlyWh = dailyWh * 365;
    const yearlyKWh = yearlyWh / 1000;
    const co2Kg = yearlyKWh * emissionFactor; // kg/year

    if (co2Kg >= 1_000_000) {
      return (
        (co2Kg / 1_000_000).toLocaleString(undefined, {
          maximumFractionDigits: 2,
        }) + " ktCO₂/ปี"
      );
    } else if (co2Kg >= 1_000) {
      return (
        (co2Kg / 1_000).toLocaleString(undefined, {
          maximumFractionDigits: 2,
        }) + " tCO₂/ปี"
      );
    } else {
      return (
        co2Kg.toLocaleString(undefined, {
          maximumFractionDigits: 2,
        }) + " kgCO₂/ปี"
      );
    }
  };

  const calculateTreeEquivalent = () => {
    const dailyWh = parseFloat(
      state.SolarTotalEnergy?.replace(/,/g, "") || "0"
    );
    const yearlyWh = dailyWh * 365;
    const yearlyKWh = yearlyWh / 1000;
    const co2Kg = yearlyKWh * emissionFactor; // kg/year
    const treeCO2AbsorptionPerYear = 20; // kgCO₂/year/tree

    const treeCount = co2Kg / treeCO2AbsorptionPerYear;

    return (
      treeCount.toLocaleString(undefined, {
        maximumFractionDigits: 0,
      }) + " ต้น/ปี"
    );
  };

  const formatDate = (date) => {
    return date.toLocaleDateString("th-TH", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const cardpt = {
    body: {
      style: { padding: "0.5rem", paddingTop: "0rem", paddingBottom: "0rem" },
    },
  };

  const MapComponent = () => {
    const { isLoaded } = useJsApiLoader({
      id: "google-map-script",
      googleMapsApiKey: GLOBAL.API.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY,
    });
    const containerStyle = {
      width: "100%",
      height: "100%",
    };

    const center = {
      lat: 14.9788739,
      lng: 102.0846441,
    };

    return isLoaded ? (
      <GoogleMap
        mapContainerStyle={containerStyle}
        center={center}
        zoom={11}
        options={{ gestureHandling: "cooperative" }}
      >
        {state.lampData &&
          state.lampData.length > 0 &&
          state.lampData.map((lamp) => {
            const lat = parseFloat(lamp.lat);
            const lng = parseFloat(lamp.lng);

            if (isNaN(lat) || isNaN(lng)) return null;
            const markerTitle = `${lamp.address} - ${lamp.device_id}`;
            return (
              <Marker
                key={`lamp-${lamp.lamp_id}`}
                position={{ lat, lng }}
                icon={{
                  url: solarStreet,
                  scaledSize: new window.google.maps.Size(40, 40),
                }}
                title={markerTitle}
              />
            );
          })}
      </GoogleMap>
    ) : (
      <></>
    );
  };

  return (
    <>
      <Loading shows={state.loading} />
      <div className="lg:fixed lg:h-[calc(105vh_-_90px)] lg:w-[calc(446vw_-_270px)] max-lg:pb-4">
        <div className="grid lg:grid-rows-[15%_85%] gap-1 h-full">
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-4 h-full">
            <Card className="opacity-80 rounded-2xl shadow-2xl bg-black h-full flex items-center  text-white">
              <label className="text-[clamp(1rem,1.5vw,2rem)] font-black text-white">
                เสาไฟอัจฉริยะ (Solar Street Light)
              </label>
            </Card>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-10 gap-1 h-full">
            {/* col 1 */}
            <div className="relative overflow-hidden pt-1">
              <motion.div
                initial={{ opacity: 0, y: 50 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 1 }}
                className="relative overflow-hidden"
              ></motion.div>
              <Card className="relative opacity-80 shadow-2xl bg-white h-full text-black">
                <Card
                  pt={cardpt}
                  className="rounded-2xl relative opacity-90 bg-black h-auto"
                >
                  <div className="h-[20rem] w-full border-gray-400 rounded-xl opacity-100 relative">
                    <MapComponent />
                  </div>
                </Card>
                <motion.div
                  initial={{ scale: 0.9 }}
                  animate={{ scale: 1 }}
                  transition={{ duration: 0.6 }}
                  className="flex flex-col items-center justify-center h-full gap-4 p-6 text-center"
                >
                  <div className="lg:col-span-4 p-1">
                    <div className="flex flex-col items-center justify-center h-full gap-4 text-center">
                      <motion.img
                        src={sun}
                        alt="Solar Icon"
                        className="w-24 h-24"
                        initial={{ rotate: 0 }}
                        animate={{ rotate: 360 }}
                        transition={{
                          repeat: Infinity,
                          duration: 20,
                          ease: "linear",
                        }}
                      />

                      <h1 className="text-4xl font-bold text-green-700">
                        ระบบพลังงานแสงอาทิตย์
                      </h1>

                      <motion.p
                        className="text-2xl text-gray-700"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.5 }}
                      >
                        ข้อมูลนี้เป็นผลจากการวิเคราะห์พลังงานแสงอาทิตย์ที่ผลิตได้
                        จากโคมไฟพลังงานแสงอาทิตย์ในพื้นที่
                      </motion.p>

                      <div className="text-xl text-gray-500">
                        เชื่อมต่อข้อมูลเรียลไทม์จาก API
                        <br />
                        อัปเดตล่าสุดเมื่อ: {formatDate(new Date())}
                      </div>
                    </div>
                  </div>
                </motion.div>
              </Card>
            </div>

            {/* col 2 */}
            <div className="p-1">
              <Card className="opacity-80 shadow-2xl bg-black h-full text-white">
                <div className="flex justify-center text-4xl mb-4">
                  <label>รายละเอียดข้อมูล</label>
                </div>
                <div className="flex justify-between p-6 text-2xl">
                  <label>จำนวนโคมไฟทั้งหมด</label>
                  <br />
                  <label>=</label>
                  <br />
                  <label>
                    {state.lampData?.length?.toLocaleString() || "0"} โคม
                  </label>
                </div>
                <div className="flex justify-between p-6 text-2xl">
                  <label>ปริมาณไฟฟ้าที่ผลิตได้</label>
                  <br />
                  <label>=</label>
                  <br />
                  <label>
                    {state.SolarTotalEnergy
                      ? formatEnergyDayUnit(
                          parseFloat(state.SolarTotalEnergy.replace(/,/g, ""))
                        )
                      : "0 Wh"}
                  </label>
                </div>
                <div className="flex justify-between p-6 text-2xl">
                  <label>ปริมาณไฟฟ้าที่ผลิตได้</label>
                  <br />
                  <label>=</label>
                  <br />
                  <label>
                    {state.SolarTotalEnergy
                      ? formatEnergyYearUnit(
                          parseFloat(state.SolarTotalEnergy.replace(/,/g, "")) *
                            365
                        )
                      : "0 Wh"}
                  </label>
                </div>
                <div className="flex justify-between p-6 text-2xl">
                  <label>ลดการปล่อยก๊าซเรือนกระจก</label>
                  <br />
                  <label>=</label>
                  <br />
                  <label>{calculateCO2Reduction()}</label>
                </div>
                <div className="flex justify-between p-6 text-2xl">
                  <label>เทียบกับการปลูกต้นไม้</label>
                  <br />
                  <label>=</label>
                  <br />
                  <label>{calculateTreeEquivalent()}</label>
                </div>
                <div className="flex justify-center mt-10">
                  <img className="w-40 h-auto" src={earth} />
                </div>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default View;
