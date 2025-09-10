import React, { useState, useEffect } from "react";
import { Card } from "primereact/card";
import electric from "../../assets/image/smart-grid.png";
import solar from "../../assets/image/solar-panel.png";
import home from "../../assets/image/shopping.png";
import sun from "../../assets/image/sun.png";
import money from "../../assets/image/money.png";
import bolt from "../../assets/image/bolt.png";
import co2 from "../../assets/image/co2.png";
import co2_1 from "../../assets/image/co2-1.png";
import "./animation.css";
import NegativeChart from "./component/negative-chart";
import { HuaweiModel } from "../../models";
import Clock from "./component/clock";
import { Loading } from "../../component/custom-component";
import { useLocation } from "react-router-dom";

const huawei_model = new HuaweiModel();

const View = () => {
  const location = useLocation();
  const { station_code, dev_id_inverter, dev_id_meter } = location.state;
  const [state, setState] = useState({
    meter: [],
    inverter: [],
    loading: true,
  });

  useEffect(() => {
    const fetchData = async () => {
      let inverter = await huawei_model.getHuaweiInverterById({
        station_code: station_code,
      });
      let meter = await huawei_model.getHuaweiMeterById({
        station_code: station_code,
      });
      let today = await huawei_model.getHuaweiTodayById({
        station_code: station_code,
      });
      let month = await huawei_model.getHuaweiMonthById({
        station_code: station_code,
      });
      let station = await huawei_model.getHuaweiStationById({
        station_code: station_code,
      });
      let detail_today = await huawei_model.getHuaweiDetailTodayById({
        station_code: station_code,
      });
      const latestTodayData = today.data.reduce((latest, current) => {
        return new Date(current.create_ref) > new Date(latest.create_ref) ? current : latest;
      }, today.data[0]);
      const latestMonthData = month.data.reduce((latest, current) => {
        return new Date(current.create_ref) > new Date(latest.create_ref) ? current : latest;
      }, month.data[0]);
      setState({
        ...state,
        inverter: inverter.data,
        meter: meter.data,
        today: latestTodayData,
        month: latestMonthData,
        station: station.data,
        detail_today: detail_today.data,
        loading: false,
      });
    };
    fetchData();
  }, []);
  const calculateMeter = (activePower) => {
    return (parseFloat(activePower) / -1000).toFixed(3);
  };
  const calculateLoad = (meterPower, inverterPower) => {
    const meterKW = parseFloat(meterPower) / -1000;
    const inverterKW = parseFloat(inverterPower);
    return parseFloat((meterKW + inverterKW).toFixed(3));
  };

  const calculateMoney = () => {
    const selfUsePower = parseFloat(state.month?.self_use_power || 0);
    const unitPrice = Array.isArray(state.station) && state.station.length > 0 ? parseFloat(state.station[0].unit || 0) : 0;

    const money = (selfUsePower * unitPrice).toFixed(2);

    return parseFloat(money) === 0 ? "ไม่มีข้อมูล" : parseFloat(money).toLocaleString("en-US", { minimumFractionDigits: 2 }) + " " + "บาท";
  };

  const calculateConsumedPV = () => {
    if (!state.today) {
      return "ไม่มีข้อมูล";
    }

    const inverterPower = parseFloat(state.today.inverter_power);
    const ongridPower = parseFloat(state.today.ongrid_power);

    if (isNaN(inverterPower) || isNaN(ongridPower)) {
      return "ไม่มีข้อมูล";
    }

    const difference = inverterPower - ongridPower;
    return `${difference.toFixed(3)} kWh`;
  };

  return (
    <>
      <Loading shows={state.loading} />
      <div className="xl:fixed h-screen top-0 lg:py-5 lg:pr-3">
        <div className="grid grid-cols-9 xl:grid-rows-[62%_38%] gap-1 xl:h-full">
          <div className="col-span-9">
            <Card className="opacity-90 rounded-2xl shadow-2xl bg-black xl:h-full">
              <label className="text-[clamp(1rem,1.5vw,2rem)] font-black text-white xl:pl-10">
                โรงพยาบาลส่งเสริมสุขภาพตำบล {Array.isArray(state.station) && state.station.length > 0 ? state.station[0].station_name : ""}
              </label>
              <div className="grid grid-cols-2 gap-5">
                {/*ซ้าย*/}
                <div className="max-lg:col-span-2 flex justify-center items-center text-[clamp(0.8rem,1vw,1.2rem)] text-white pl-0">
                  <div className="flex mt-2">
                    <div>
                      <div className="flex flex-col ">
                        <label className="flex text-center">ไฟฟ้าจากการไฟฟ้า</label>
                        <div className="flex justify-center items-center">
                          <img className="w-[12vw] sm:w-[4vw] md:w-[8vw] lg:w-[4vw] h-full shadow-image" src={electric} alt="electric pole" />
                        </div>
                      </div>
                      <div className="text-center mt-2">
                        {state.meter && state.meter.length > 0 && <label className="">{calculateMeter(state.meter[0].active_power)} kW</label>}
                      </div>
                    </div>

                    <div className="mt-20 flex flex-col items-center justify-center">
                      <div className="flex gap-5">
                        <div className="border-r-4 border-t-4 sm:w-[5vw] w-[15vw] md:w-[13vw] lg:w-[5vw] sm:ml-0 ml-4 h-[12vh] md:h-[10vh] border-[#21869d] sm:translate-x-0 sm:translate-y-0   -translate-x-2 -translate-y-5 rounded-tr-2xl flex items-center justify-center">
                          <div className="electric-current2 ball-1"></div>
                          <div className="electric-current2 ball-2"></div>
                          <div className="electric-current2 ball-3"></div>
                          <div className="electric-current2 ball-4"></div>
                          <div className="electric-current2 ball-5"></div>
                        </div>
                        <div className="border-l-4 border-t-4 sm:w-[5vw] w-[15vw] md:w-[13vw] lg:w-[5vw] h-[12vh] md:h-[10vh] border-[#08cb31] sm:translate-x-0 -translate-x-4 sm:translate-y-0 -translate-y-5 rounded-tl-2xl flex items-center justify-center">
                          <div className="electric-current ball-1"></div>
                          <div className="electric-current ball-2"></div>
                          <div className="electric-current ball-3"></div>
                          <div className="electric-current ball-4"></div>
                          <div className="electric-current ball-5"></div>
                        </div>
                      </div>
                      <div className="flex flex-col items-center lg:mt-4 md:mt-3">
                        <div className="flex flex-col items-center">
                          <label className="text-center">การใช้ไฟฟ้าทั้งหมด</label>
                          <img className="sm:w-[4vw] w-[12vw] md:w-[8vw] lg:w-[4vw] h-full shadow-image mt-2" src={home} alt="home" />
                        </div>
                        <div className="mt-2 text-center">
                          {state.meter && state.meter.length > 0 && state.inverter && state.inverter.length > 0 && (
                            <label>{calculateLoad(state.meter[0].active_power, state.inverter[0].active_power)} kW</label>
                          )}
                        </div>
                      </div>
                    </div>
                    <div>
                      <div className="flex flex-col">
                        <label className="flex text-center ">แผงโซล่าเซลล์</label>
                        <div className="flex justify-center items-center">
                          <img className="sm:w-[4vw] w-[12vw] md:w-[8vw] lg:w-[4vw] h-full shadow-image" src={solar} alt="solar panel" />
                        </div>
                      </div>
                      <div className="text-center mt-2">
                        {state.inverter && state.inverter.length > 0 && (
                          <label >{parseFloat(state.inverter[0].active_power).toFixed(3)} kW</label>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/*ขวา*/}
                <div className="max-lg:col-span-2 flex justify-center items-center text-[clamp(0.8rem,1vw,1.2rem)] text-white">
                  <div className="grid grid-cols-2 gap-3">
                    {/* สรุป */}
                    <div className="flex flex-col max-sm:col-span-2 justify-center items-center text-white">
                      <label className="font-black">
                        {state.detail_today && state.detail_today.length > 0
                          ? state.detail_today[0].day_power
                            ? `${parseFloat(state.detail_today[0].day_power).toFixed(3)} kWh`
                            : "ไม่มีข้อมูล"
                          : "ไม่มีข้อมูล"}
                      </label>

                      <label className="font-black text-center">การผลิตไฟจากแผงทั้งหมดในวันนี้</label>
                    </div>
                    <div className="flex flex-col max-sm:col-span-2 justify-center items-center text-white ">
                      <label className="font-black">
                        {state.detail_today && state.detail_today.length > 0
                          ? state.detail_today[0].total_power
                            ? `${parseFloat(state.detail_today[0].total_power).toFixed(3)} kWh`
                            : "ไม่มีข้อมูล"
                          : "ไม่มีข้อมูล"}
                      </label>
                      <label className="font-black text-center">การใช้ไฟจากแผงทั้งหมดในวันนี้</label>
                    </div>
                    <div className="flex flex-col max-sm:col-span-2 justify-center items-center text-white">
                      <label className="font-black ">
                        {state.today
                          ? state.today.use_power
                            ? `${parseFloat(state.today.use_power).toFixed(3)} kWh`
                            : "ไม่มีข้อมูล"
                          : "ไม่มีข้อมูล"}
                      </label>
                      <label className="font-black text-center">การใช้ไฟฟ้าทั้งหมดวันนี้</label>
                    </div>
                    <div className="flex flex-col max-sm:col-span-2 justify-center items-center text-white">
                      <label className="font-black flex">{calculateConsumedPV()}</label>
                      <label className="font-black text-center">การผลิตไฟจากแผงทั้งหมด</label>
                    </div>
                    {/* พระอาทิตย์ตาเฒ่านุ๊ก */}
                    <div className="max-sm:col-span-2 flex justify-center items-center text-white">
                      <div className="grid sm:grid-cols-1 grid-cols-1">
                        <div className="col-1 flex justify-center items-center">
                          <div className="relative w-96 h-48 flex justify-center">
                            <img className="w-16 h-16 -translate-y-1/3 mt-5 relative z-20" src={sun} alt="Sun" />
                            <div className="absolute inset-0 border-t-2 border-l-2 border-r-2 border-white rounded-t-full"></div>
                            {/* <Clock /> */}
                            <div className="font-black text-white mt-10 flex flex-col items-center justify-center text-[clamp(1rem,1.4vw,1.5rem)]">
                              {state.today ? (
                                <div className="mr-16 flex flex-col items-center justify-center">
                                  <div>{state.today.create_date.split(" ")[0]}</div>
                                  <div>{state.today.create_date.split(" ")[1].slice(0, 5)}</div>
                                </div>
                              ) : (
                                "ไม่มีข้อมูล"
                              )}
                            </div>
                            <div className="border-b-2 border-white lg:w-[25vw] md:w-[45vw] sm:w-[40vw] w-[80vw] translate-y-48 absolute"></div>
                          </div>
                        </div>
                      </div>
                    </div>
                    {/* CO2 */}
                    <div className="max-sm:col-span-2 flex justify-center items-center text-white">
                      {" "}
                      <div className="grid sm:grid-cols-1 grid-cols-1">
                        <div className="flex justify-center">
                          <img className="" src={co2} alt="CO2" />
                        </div>
                        <div className="flex justify-center text-[clamp(1rem,1.5vw,2rem)]">
                          <label>
                            {state.today ? (state.today.co2 ? `${parseFloat(state.today.co2).toFixed(3)} kg` : "ไม่มีข้อมูล") : "ไม่มีข้อมูล"}
                          </label>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </Card>
          </div>
          {/* Chart */}
          <div className="xl:col-span-6 col-span-9">
            <Card
              pt={{ root: { className: "pb-0" }, body: { className: "flex flex-col justify-center h-full" }, content: { className: "py-0" } }}
              className=" bg-black opacity-90 rounded-2xl shadow-2xl lg:h-full"
            >
              <NegativeChart ivt={dev_id_inverter} mt={dev_id_meter} />
            </Card>
          </div>
          {/* Monthly */}
          <div className="xl:col-span-3 col-span-9 max-xl:pb-10">
            <Card
              subTitle="ยอดรวมทั้งหมดของเดือนนี้"
              pt={{
                root: { className: "pb-0" },
                subTitle: { className: "text-xl text-white -mt-2" },
                body: { className: "flex flex-col justify-center h-full" },
                content: { className: "py-0" },
              }}
              className=" bg-black opacity-90 rounded-2xl text-white shadow-2xl lg:h-full"
            >
              {/* <label className="text-xl text-white">ยอดรวมทั้งหมดของเดือนนี้</label> */}
              <div className="grid grid-cols-3 grid-rows-4 gap-1">
                {/* 1*/}
                <div className="flex flex-col justify-center items-center">
                  <img className="w-8 h-8 shadow-image" src={money} />
                  <label className="text-[clamp(0.65rem,1.5vw,0.75rem)] text-center">ลดค่าใช้จ่าย</label>
                </div>
                <div className="flex flex-col justify-center items-center">
                  <label>=</label>
                </div>
                <div className="flex flex-col justify-center items-center text-[clamp(0.65rem,1.5vw,0.75rem)]">
                  <label>{state.station && state.station.length > 0 ? <div>{calculateMoney()}</div> : "ไม่มีข้อมูล"}</label>
                </div>
                {/* 2 */}
                <div className="flex flex-col justify-center items-center">
                  <img className="w-8 h-8 shadow-image" src={solar} />
                  <label className="text-[clamp(0.65rem,1.5vw,0.75rem)] text-center">การใช้ไฟฟ้าจากโซล่าเซลล์</label>
                </div>
                <div className="flex flex-col justify-center items-center">
                  <label>=</label>
                </div>
                <div className="flex flex-col justify-center items-center text-[clamp(0.65rem,1.5vw,0.75rem)]">
                  {state.month
                    ? state.month.use_power !== undefined && state.month.use_power !== ""
                      ? parseFloat(state.month.use_power || 0).toLocaleString("en-US", { minimumFractionDigits: 3 }) + " kWh"
                      : "ไม่มีข้อมูล"
                    : "ไม่มีข้อมูล"}
                </div>
                {/* 3 */}
                <div className="flex flex-col justify-center items-center">
                  <img className="w-8 h-8 shadow-image" src={bolt} />
                  <label className="text-[clamp(0.65rem,1.5vw,0.75rem)] text-center">การใช้ไฟฟ้าทั้งหมด</label>
                </div>
                <div className="flex flex-col justify-center items-center">
                  <label>=</label>
                </div>
                <div className="flex flex-col justify-center items-center text-[clamp(0.65rem,1.5vw,0.75rem)]">
                  {state.month
                    ? state.month.use_power !== undefined && state.month.use_power !== ""
                      ? parseFloat(state.month.use_power || 0).toLocaleString("en-US", { minimumFractionDigits: 3 }) + " kWh"
                      : "ไม่มีข้อมูล"
                    : "ไม่มีข้อมูล"}
                </div>
                {/* 4 */}
                <div className="flex flex-col justify-center items-center">
                  <img className="w-8 h-8 shadow-image" src={co2_1} />
                  <label className="text-[clamp(0.65rem,1.5vw,0.75rem)] text-center">ลดคาร์บอนไดออกไซด์</label>
                </div>
                <div className="flex flex-col justify-center items-center">
                  <label>=</label>
                </div>
                <div className="flex flex-col justify-center items-center text-[clamp(0.65rem,1.5vw,0.75rem)]">
                  {state.month
                    ? state.month.reduction_total_co2 !== undefined && state.month.reduction_total_co2 !== ""
                      ? parseFloat(state.month.reduction_total_co2 || 0).toLocaleString("en-US", { minimumFractionDigits: 3 }) + " Tons"
                      : "ไม่มีข้อมูล"
                    : "ไม่มีข้อมูล"}
                </div>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </>
  );
};

export default View;
