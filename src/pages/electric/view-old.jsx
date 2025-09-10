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
        station_code: station_code
      });
      let meter = await huawei_model.getHuaweiMeterById({
        station_code: station_code
      });
      let today = await huawei_model.getHuaweiTodayById({
        station_code: station_code
      });
      let month = await huawei_model.getHuaweiMonthById({
        station_code: station_code
      });
      let station = await huawei_model.getHuaweiStationById({
        station_code: station_code
      });
      let detail_today = await huawei_model.getHuaweiDetailTodayById({
        station_code: station_code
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
    const unitPrice = Array.isArray(state.station) && state.station.length > 0
      ? parseFloat(state.station[0].unit || 0)
      : 0;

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
      <div className="h-screen top-0 py-5 lg:fixed mr-2">
        <Card className="opacity-90 rounded-2xl shadow-2xl bg-black pl-10">
          <label className="text-[clamp(1rem,1.5vw,2rem)] font-black text-white">
            โรงพยาบาลส่งเสริมสุขภาพตำบล {Array.isArray(state.station) && state.station.length > 0 ? state.station[0].station_name : ""}
          </label>
          <div className="grid sm:grid-cols-2 grid-cols-1 gap-1 ">
            {/* Col 1 */}
            <div className="col-1 text-[clamp(0.8rem,1vw,1.2rem)] text-white md:pl-10 pl-0">
              <div className="flex mt-2">
                <div>
                  <div>
                    <label>ไฟฟ้าจากการไฟฟ้า</label>
                    <img className="sm:w-[4vw] w-[12vw] h-full ml-8 shadow-image" src={electric} alt="electric pole" />
                  </div>
                  <div className="mt-2">
                    {state.meter && state.meter.length > 0 && <label className="ml-8">{calculateMeter(state.meter[0].active_power)} kW</label>}
                  </div>
                </div>

                <div className="mt-20 flex flex-col items-center justify-center">
                  <div className="flex gap-5">
                    <div className="border-r-4 border-t-4 sm:w-[5vw] w-[15vw] sm:ml-0 ml-4 h-[12vh] border-[#21869d] sm:translate-x-0 sm:translate-y-0 -translate-x-2 -translate-y-5 rounded-tr-2xl flex items-center justify-center">
                      <div className="electric-current2 ball-1"></div>
                      <div className="electric-current2 ball-2"></div>
                      <div className="electric-current2 ball-3"></div>
                      <div className="electric-current2 ball-4"></div>
                      <div className="electric-current2 ball-5"></div>
                    </div>
                    <div className="border-l-4 border-t-4 sm:w-[5vw] w-[15vw] h-[12vh] border-[#08cb31] sm:translate-x-0 -translate-x-4 sm:translate-y-0 -translate-y-5 rounded-tl-2xl flex items-center justify-center">
                      <div className="electric-current ball-1"></div>
                      <div className="electric-current ball-2"></div>
                      <div className="electric-current ball-3"></div>
                      <div className="electric-current ball-4"></div>
                      <div className="electric-current ball-5"></div>
                    </div>
                  </div>
                  <div className="flex flex-col items-center mt-4">
                    <div className="flex flex-col items-center">
                      <label className='text-center'>การใช้ไฟฟ้าทั้งหมด</label>
                      <img className="sm:w-[4vw] w-[12vw] h-full shadow-image mt-2" src={home} alt="home" />
                    </div>
                    <div className="mt-2 text-center">
                      {state.meter && state.meter.length > 0 && state.inverter && state.inverter.length > 0 && (
                        <label>{calculateLoad(state.meter[0].active_power, state.inverter[0].active_power)} kW</label>
                      )}
                    </div>
                  </div>
                </div>
                <div>
                  <div>
                    <label className="ml-4">แผงโซล่าเซลล์</label>
                    <img className="sm:w-[4vw] w-[12vw] h-full ml-8 shadow-image" src={solar} alt="solar panel" />
                  </div>
                  <div className="mt-2">
                    {state.inverter && state.inverter.length > 0 && (
                      <label className="ml-9">{parseFloat(state.inverter[0].active_power).toFixed(3)} kW</label>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Col 2 */}
            <div className="grid sm:grid-cols-2 grid-cols-1 gap-1 text-white text-[clamp(0.8rem,1vw,1.2rem)] m-auto md:pr-10 pr-0">
              <div className="col-1">
                <label className="font-black flex justify-center">
                  {state.detail_today && state.detail_today.length > 0
                    ? state.detail_today[0].day_power
                      ? `${parseFloat(state.detail_today[0].day_power).toFixed(3)} kWh`
                      : "ไม่มีข้อมูล"
                    : "ไม่มีข้อมูล"}
                </label>
                <label className="font-black flex justify-center">การผลิตไฟจากแผงทั้งหมดในวันนี้</label>
                <br />
                <label className="font-black flex justify-center">
                  {state.detail_today && state.detail_today.length > 0
                    ? state.detail_today[0].total_power
                      ? `${parseFloat(state.detail_today[0].total_power).toFixed(3)} kWh`
                      : "ไม่มีข้อมูล"
                    : "ไม่มีข้อมูล"}
                </label>
                <label className="font-black flex justify-center">การใช้ไฟจากแผงทั้งหมดในวันนี้</label>
              </div>

              <div className="col-1">
                <label className="font-black flex justify-center">
                  {state.today
                    ? state.today.use_power
                      ? `${parseFloat(state.today.use_power).toFixed(3)} kWh`
                      : "ไม่มีข้อมูล"
                    : "ไม่มีข้อมูล"}
                </label>
                <label className="font-black flex justify-center">การใช้ไฟฟ้าทั้งหมดวันนี้</label>
                <br />
                <label className="font-black flex justify-center">
                  {calculateConsumedPV()} 
                </label>
                <label className="font-black flex justify-center mb-10">การผลิตไฟจากแผงทั้งหมด</label>
              </div>

              {/* พระอาทิตย์ตาเฒ่านุ๊ก */}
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
                      ) : "ไม่มีข้อมูล"}
                    </div>
                    <div className="border-b-2 border-white md:w-[25vw] sm:w-[48vw] w-[80vw] translate-y-48 absolute"></div>
                  </div>
                </div>
              </div>

              <div className="grid sm:grid-cols-1 grid-cols-1">
                <div className="flex justify-center">
                  <img className="" src={co2} alt="CO2" />
                </div>
                <div className="flex justify-center text-[clamp(1rem,1.5vw,2rem)]">
                  <label>
                    {state.today
                      ? state.today.co2
                        ? `${parseFloat(state.today.co2).toFixed(3)} kg`
                        : "ไม่มีข้อมูล"
                      : "ไม่มีข้อมูล"}
                  </label>
                </div>
              </div>
            </div>
          </div>
        </Card>

        {/* Chart */}
        <div className="grid sm:grid-cols-3 col-1 gap-2 mt-2">
          <div className="sm:col-span-2 col-1 sm:order-1 order-2 ">
            <Card pt={{root:{className: "pb-0"}}} className=" bg-black opacity-90 rounded-2xl shadow-2xl h-full">
              <NegativeChart ivt={dev_id_inverter} mt={dev_id_meter} />
            </Card>
          </div>

          {/* Detail Month */}
          <div className="sm:col-span-1 col-1 sm:order-2 order-1">
            <Card pt={{root:{className: "pb-0"}}} className=" bg-black opacity-90 rounded-2xl text-white shadow-2xl2 h-full">
              <label className="text-xl text-white">ยอดรวมทั้งหมดของเดือนนี้</label>
              <div className="h-full">
                <div className="grid grid-cols-2">
                  <div className="col-1 text-xs">
                    <div className="flex justify-center items-center mt-4">
                      <img className="w-10 h-10 shadow-image" src={money} />
                    </div>
                    <div className="flex justify-center items-center mb-3">
                      <label>ลดค่าใช้จ่าย</label>
                    </div>
                    <div className="flex justify-center items-center">
                      <img className="w-10 h-10 shadow-image" src={solar} />
                    </div>
                    <div className="flex justify-center items-center mb-3 mt-2">
                      <label>การใช้ไฟฟ้าจากโซล่าเซลล์</label>
                    </div>
                    <div className="flex justify-center items-center">
                      <img className="w-10 h-10 shadow-image" src={bolt} />
                    </div>
                    <div className="flex justify-center items-center mb-3">
                      <label>การใช้ไฟฟ้าทั้งหมด</label>
                    </div>
                    <div className="flex justify-center items-center">
                      <img className="w-10 h-10 shadow-image" src={co2_1} />
                    </div>
                    <div className="flex justify-center items-center">
                      <label>ลดคาร์บอนไดออกไซด์</label>
                    </div>
                  </div>

                  <div className="col-1 text-[clamp(0.8rem,1vw,1.2rem)] mt-6">
                    <div className="flex justify-around">
                      <div>=</div>
                      <div>{state.station && state.station.length > 0
                        ? <div>{calculateMoney()}</div>
                        : "ไม่มีข้อมูล"}
                      </div>
                    </div>
                    <div className="flex justify-around mt-12">
                      <div>=</div>
                      <div>
                        {state.month
                          ? state.month.use_power !== undefined && state.month.use_power !== ""
                            ? parseFloat(state.month.use_power || 0).toLocaleString("en-US", { minimumFractionDigits: 3 }) + " kWh"
                            : "ไม่มีข้อมูล"
                          : "ไม่มีข้อมูล"}
                      </div>
                    </div>
                    <div className="flex justify-around mt-12">
                      <div>=</div>
                      <div>
                        {state.month
                          ? state.month.use_power !== undefined && state.month.use_power !== ""
                            ? parseFloat(state.month.use_power || 0).toLocaleString("en-US", { minimumFractionDigits: 3 }) + " kWh"
                            : "ไม่มีข้อมูล"
                          : "ไม่มีข้อมูล"}
                      </div>
                    </div>
                    <div className="flex justify-around mt-12">
                      <div>=</div>
                      <div>
                        {state.month
                          ? state.month.reduction_total_co2 !== undefined && state.month.reduction_total_co2 !== ""
                            ? parseFloat(state.month.reduction_total_co2 || 0).toLocaleString("en-US", { minimumFractionDigits: 3 }) + " Tons"
                            : "ไม่มีข้อมูล"
                          : "ไม่มีข้อมูล"}
                      </div>
                    </div>
                  </div>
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
