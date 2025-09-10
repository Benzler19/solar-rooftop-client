import React, { useState, useEffect } from "react";
import { useHistory } from "react-router-dom";
import { Card, Button } from "primereact";
import BarChart from "./component/bar-chart";
import DonutChart from "./component/donut-chart";
import { HuaweiModel } from "../../models";
import { Loading } from "../../component/custom-component";

const huawei_model = new HuaweiModel();

const View = (props) => {
  const history = useHistory();
  const [showStatus, setShowStatus] = useState([]);
  const [state, setState] = useState({
    loading: true,
    avg_zone: [],
    result: [],
    report: [],
  });

  // Extract zone_id from props
  const zone_id = props.match.params.id;
  useEffect(() => {
    const fetchData = async () => {
      setState((prevState) => ({ ...prevState, loading: true }));
      try {
        const result = await huawei_model.getHuaweiByZone({ zone: zone_id });
        const report = await huawei_model.getHuaweiReportZoneById({ zone: zone_id });
        setState({
          loading: false,
          result: result.data,
          report: report.data,
          avg_zone: result.avg_zone[0] || [],
        });
      } catch (error) {
        console.error(error);
        setState((prevState) => ({ ...prevState, loading: false }));
      }
    };

    fetchData();
  }, [zone_id]);
  const header = <div className="max-sm:text-base lg:text-lg text-white pt-4 pl-8">สัดส่วนปริมาณการใช้ไฟฟ้า รพ.สต.โซนที่ 1</div>;
  const headerStatus = <div className="text-base text-white pt-3 pl-8">สถานะการใช้ไฟฟ้า</div>;
  const footer = (
    <div className="flex justify-center items-center gap-2">
      <div className="box-content h-3 w-3 bg-[#24d7fe]"></div>
      <div className="text-[0.7rem] text-white">สัดส่วนปริมาณการใช้ไฟฟ้าจากการไฟฟ้า</div>
      <div className="box-content h-3 w-3 bg-[#00ff38]"></div>
      <div className="text-[0.7rem] text-white">สัดส่วนปริมาณการใช้ไฟฟ้าจากแผงโซล่าเซลล์</div>
      <div className="box-content h-3 w-3 bg-white"></div>
      <div className="text-[0.7rem] text-white">สถานะการเชื่อมต่อกับอุปกรณ์ผิดปกติ</div>
      <div className="text-[0.7rem] text-[#00ff38]">
        PV <span className="text-[0.7rem] text-white">= ปริมาณการใช้ไฟฟ้าจากแผงโซล่าเซลล์ (kWh)</span>
      </div>
    </div>
  );

  const handleStatus = (index) => {
    setShowStatus((prev) => {
      const newStatus = [...prev];
      newStatus[index] = !newStatus[index];
      return newStatus;
    });
  };

  const handleSelect = (data) => {
    history.push("/electric", {
      station_code: data.station_code,
      dev_id_inverter: data.dev_id_inverter,
      dev_id_meter: data.dev_id_meter,
    })
  }
  return (
    <>
      <Loading shows={state.loading} />
      <div className="lg:fixed h-screen top-0 lg:py-5 pr-3">
        <div className="grid grid-cols-8 lg:grid-rows-[70%_30%] max-lg:grid-cols-8 gap-1 h-full pb-1 ">
          <div className="col-span-6 max-lg:col-span-8">
            <Card
              header={header}
              footer={footer}
              pt={{
                // root: { className: "opacity-90 rounded-2xl shadow-2xl bg-black h-full" },
                body: { className: "max-sm:h-full lg:h-[85%] p-2" },
                content: { className: "lg:h-full p-0" },
                footer: { className: "p-2" },
              }}
              className="opacity-90 rounded-2xl shadow-2xl bg-black h-full"
            >
              <div className="grid max-sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-1 lg:overflow-x-hidden lg:overflow-y-auto scrollbar w-full h-full">
                {/* {Array(25).fill(<DonutChart  />)} */}

                {state.result?.map((item) => {
                  return item.zones.map((zone, index) => {
                    return (
                      <div key={index} className="flex justify-center">
                        <div className="text-sm text-white w-full ">
                          <div onClick={() => handleSelect(zone)} className="flex justify-center cursor-pointer">
                            <DonutChart zone={zone} />
                          </div>
                          <div className="flex justify-center text-xs text-white mt-2">{zone.station_name}</div>
                          <div className="flex justify-center text-xs text-white">
                            <span className="text-[#00ff38]">PV </span>
                            <span>= {zone.meter_status == "0" ? "X.XXX" : zone.inverter_power}</span>
                          </div>
                        </div>
                      </div>
                    );
                  });
                })}
              </div>
            </Card>
          </div>
          <div className="col-span-4 col-start-1 row-start-2 max-sm:col-span-8 max-lg:col-span-5">
            <Card className="opacity-90 rounded-2xl shadow-2xl bg-black lg:h-full max-lg:h-full">
              <div className="text-[0.65rem] text-white -mt-5">จำนวนการใช้ไฟฟ้า</div>
              <div className="-m-4">
                <BarChart val={state.report} />
              </div>
            </Card>
          </div>
          <div className="col-span-2 lg:col-start-5 lg:row-start-2 max-sm:col-span-8 max-lg:col-span-3">
            <Card className="flex flex-col justify-center opacity-90 rounded-2xl shadow-2xl bg-black h-full max-sm:h-full">
              <div className="text-xs max-sm:text-[0.55rem] text-white mb-2">
                ปริมาณการใช้ไฟฟ้าจากแผงโซล่าเซลล์เฉลี่ยของโซน
              </div>
              <div className="flex justify-center text-xl max-sm:text-sm text-[#00ff38] mb-4">
                {state.avg_zone?.avg_inverter_power || "0"} kWh
              </div>
              <div className="text-xs max-sm:text-[0.55rem] text-white mb-2">
                ปริมาณการใช้ไฟฟ้าจากการไฟฟ้าเฉลี่ยของโซน
              </div>
              <div className="flex justify-center text-xl max-sm:text-sm text-[#24d7fe] mb-4">
                {state.avg_zone?.avg_meter_power || "0"} kWh
              </div>
              <div className="text-xs max-sm:text-[0.55rem] text-white mb-2">
                ปริมาณการใช้ไฟฟ้าเฉลี่ยของโซน
              </div>
              <div className="flex justify-center text-xl max-sm:text-sm text-[#faff00]">
                {state.avg_zone?.total_avg_power || "0"} kWh
              </div>
            </Card>
          </div>
          <div className="row-span-2 col-start-7 col-end-10 row-start-1 max-lg:row-span-2 max-lg:col-span-8 h-full max-lg:pb-10">
            <Card
              header={headerStatus}
              pt={{
                // root: { className: "opacity-90 rounded-2xl shadow-2xl bg-black h-full" },
                body: { className: "max-sm:h-full lg:h-[95%] p-2" },
                content: { className: "lg:h-full p-0" },
              }}
              className="opacity-90 rounded-2xl shadow-2xl bg-black h-full"
            >
              <div className="grid grid-flow-row auto-rows-min gap-1 lg:overflow-y-auto scrollbar w-full h-full">
                {state.result?.map((item, index) => {
                  const count_meter = item.zones.reduce((count, zone) => (zone.meter_status === "0" ? count + 1 : count), 0);
                  return (
                    <div key={index} className="flex justify-center pb-1 px-2">
                      <div className="box-border w-full h-min p-2 border-2 border-[#24d7fe] rounded-lg">
                        <div className="flex justify-center items-center">
                          <div className="basis-10/12 text-white text-base">{item.district}</div>
                          {count_meter > 0 && (
                            <div className="flex justify-end basis-1/12">
                              <span className="text-white pr-2">!</span>
                              <span className="flex justify-center border-2 border-white rounded-full text-sm text-white w-6">
                                {count_meter}
                              </span>
                            </div>
                          )}
                          <Button
                            icon={showStatus[index] ? "pi pi-angle-up" : "pi pi-angle-down"}
                            size="small"
                            rounded
                            text
                            unstyled
                            onClick={() => handleStatus(index)}
                            className="flex justify-end basis-1/12 text-[#24d7fe] ml-2"
                          />
                        </div>
                        <div className="flex flex-row text-xs mt-2">
                          <span className="flex justify-center basis-[40vw] text-white text-[0.65rem]">ไฟจากแผงโซล่าเซลล์</span>
                          <span className="flex justify-center basis-[30vw] text-white text-[0.65rem]">ไฟจากการไฟฟ้า</span>
                          <span className="flex justify-center basis-[30vw] text-white text-[0.65rem]">รวม</span>
                        </div>
                        <div className="flex flex-row text-xs mt-2">
                          <span className="flex justify-center basis-[40vw] text-[#00ff38]">{item.total_power.total_inverter_power}</span>
                          <span className="flex justify-center basis-[30vw] text-[#24d7fe]">{item.total_power.total_meter_power}</span>
                          <span className="flex justify-center basis-[30vw] text-[#faff00]">{item.total_power.total_power}</span>
                        </div>

                        {showStatus[index] && (
                          <>
                            <div className="flex justify-center">
                              <span className="border-t border-white mt-2 w-3/4"></span>
                            </div>
                            <div className="flex flex-col text-xs">
                              {item.zones.map((zone, zoneIndex) => (
                                <div key={zoneIndex}>
                                  <div className="flex flex-row justify-center text-xs mt-2">
                                    <span className="flex justify-center basis-2/5 text-white text-[0.5rem]"></span>
                                    <span className="flex justify-center basis-1/5 text-white text-[0.5rem]">แผงโซล่าเซลล์</span>
                                    <span className="flex justify-center basis-1/5 text-white text-[0.5rem]">ไฟจากการไฟฟ้า</span>
                                    <span className="flex justify-center basis-1/5 text-white text-[0.5rem]">รวม</span>
                                  </div>

                                  <div className="flex flex-row justify-center text-[0.7rem]">
                                    <span onClick={() => handleSelect(zone)} className="basis-2/5 text-white cursor-pointer">{zone.station_name}</span>
                                    <span
                                      className={`flex justify-center items-center basis-1/5 ${zone.meter_status == "1" ? "text-[#00ff38]" : "text-white"
                                        }`}
                                    >
                                      {zone.meter_status == "1" ? zone.inverter_power : "X.XXX"}
                                    </span>
                                    <span
                                      className={`flex justify-center items-center basis-1/5 ${zone.meter_status == "1" ? "text-[#24d7fe]" : "text-white"
                                        }`}
                                    >
                                      {zone.meter_status == "1" ? zone.meter_power : "X.XXX"}
                                    </span>
                                    <span
                                      className={`flex justify-center items-center basis-1/5 ${zone.meter_status == "1" ? "text-[#faff00]" : "text-white"
                                        }`}
                                    >
                                      {zone.meter_status == "1" ? zone.total_power : "X.XXX"}
                                    </span>
                                  </div>
                                  <div className="flex justify-center">
                                    <span className="border-t border-[#24d7fe] mt-2 w-3/4"></span>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </Card>
          </div>
        </div>
      </div>
    </>
  );
};

export default View;
