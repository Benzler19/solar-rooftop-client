import React, { useState, useEffect } from "react";
import { Card, Dropdown, Button } from "primereact";
import { Calendar } from "primereact/calendar";
import { ZoneModel, HuaweiModel } from "../../models";
import { addLocale, locale } from "primereact/api";
import { Loading } from "../../component/custom-component";
import ExportExcel from "./component/export-excel";

const zone_model = new ZoneModel();
const huawei_model = new HuaweiModel();

let user_data = localStorage.getItem("session-user");
const { zone, district, station_code} = JSON.parse(user_data);

addLocale("th", {
  firstDayOfWeek: 0,
  dayNames: ["อาทิตย์", "จันทร์", "อังคาร", "พุธ", "พฤหัสบดี", "ศุกร์", "เสาร์"],
  dayNamesShort: ["อา", "จ", "อ", "พ", "พฤ", "ศ", "ส"],
  dayNamesMin: ["อ", "จ", "อ", "พ", "พฤ", "ศ", "ส"],
  monthNames: ["มกราคม", "กุมภาพันธ์", "มีนาคม", "เมษายน", "พฤษภาคม", "มิถุนายน", "กรกฎาคม", "สิงหาคม", "กันยายน", "ตุลาคม", "พฤศจิกายน", "ธันวาคม"],
  monthNamesShort: ["ม.ค.", "ก.พ.", "มี.ค.", "เม.ย.", "พ.ค.", "มิ.ย.", "ก.ค.", "ส.ค.", "ก.ย.", "ต.ค.", "พ.ย.", "ธ.ค."],
  today: "เดือนนี้",
  clear: "ล้าง",
  dateFormat: "dd/mm/yy",
});

const View = () => {
  const [zones, setZones] = useState([]);
  const [state, setState] = useState({ start_month: new Date(), end_month: new Date(), loading: true, loading_table: false, page: 0, on_submit: false });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      let get_zone = await zone_model.getZoneByDropdown();
      setZones(get_zone.data);
     if(zone && district && station_code){
      let history = await huawei_model.getHuaweiHistoryMonthly({
        station_code: station_code,
        start_month: state.start_month,
        end_month: state.end_month,
      });
      setState({...state, zone: zone, district: district, station_code: station_code,history: history.data, on_submit: true, loading: false})
     } else if(get_zone){
      setState({...state, loading: false})
     }
     
    } catch (error) {
      console.log(error);
    }
  };

  const handleSelect = (e, name) => {
    const val = e.target.value || "";
    let _state = { ...state, [name]: val };

    if (name === "zone") {
      _state.district = "";
      _state.station_code = "";
    } else if (name === "district") {
      _state.station_code = "";
    } else if (name === "station_code") {
      let station = filteredStations.find((z) => z.station_code === val);
      _state.station_name = station.station_name;
    }
    _state.on_submit = false;
    setState(_state);
  };

  const filteredDistricts = zones.filter((z) => z.zone === state.zone);
  const filteredStations = zones.filter((z) => z.district === state.district && z.zone === state.zone && z.station_code);

  const onSubmit = async () => {
    try {     
      setState({ ...state, loading_table: true });
      let history = await huawei_model.getHuaweiHistoryMonthly({
        station_code: state.station_code,
        start_month: state.start_month,
        end_month: state.end_month,
      });
      setState({ ...state, history: history.data, on_submit: true, page: 0, loading_table: false });
    } catch (error) {
      console.log(error);
    }
  };

  const dropdownPt = {
    root: { className: "rounded-lg h-7 w-[8rem] bg-black opacity-90" },

    input: { className: "flex items-center text-xs text-white" },
    panel: { className: "bg-black" },
    item: { className: "bg-transparent text-xs text-white hover:text-black hover:bg-white aria-selected:bg-[#24d7fe] aria-selected:text-black" },
    trigger: { className: "text-white w-3 mr-2" },
    wrapper: { className: "scrollbar mr-1" },
    header: { className: "bg-black" },
    filterInput: { className: "text-sm text-white bg-black h-8 " },
    filterIcon: { className: "text-white" },
  };
  const calendarPt = {
    input: {
      root: ({}) => ({
        className: "text-white bg-black opacity-90 rounded-lg h-7 w-[8rem] text-xs",
      }),
    },
    panel: { className: "rounded-lg bg-black text-white" },
    header: { className: "bg-black text-white" },
    previousIcon: { className: "text-white hover:text-black" },
    nextIcon: { className: "text-white hover:text-black" },
    yearTitle: { className: "text-sm text-white" },
    year: { className: "text-sm hover:bg-white hover:text-black focus:bg-[#24d7fe] focus:text-black" },
    month: { className: "text-xs hover:bg-white hover:text-black focus:bg-[#24d7fe] focus:text-black" },
  };

  const header = <div className="max-sm:text-base lg:text-lg text-white pt-4 pl-8">ปริมาณการใช้ไฟฟ้าย้อนหลัง</div>;
  const subTitle = (
    <div className="grid xl:grid-cols-6 max-sm:grid-cols-1 md:grid-cols-3 max-md:grid-cols-5 gap-2 justify-items-center xl:px-14 max-lg:px-6">
      <div className="flex justify-center items-center text-base max-xl:text-sm text-white ">
        <span className="mr-3">โซน</span>{" "}
        <span className="mr-3">
          <Dropdown
            value={state.zone}
            onChange={(e) => handleSelect(e, "zone")}
            options={[...new Set(zones.map((zone) => zone.zone))]}
            optionLabel="id"
            placeholder="เลือกโซน"
            pt={dropdownPt}
          />
        </span>
      </div>
      <div className="flex items-center text-base max-xl:text-sm text-white">
        <span className="mr-3">อำเภอ</span>{" "}
        <span className="mr-3">
          <Dropdown
            value={state?.district}
            onChange={(e) => handleSelect(e, "district")}
            options={[...new Set(filteredDistricts.map((z) => z.district))]}
            optionLabel="id"
            placeholder="เลือกอำเภอ"
            pt={dropdownPt}
            disabled={!state.zone}
            className={!state.zone ? "border-[#212121]" : ""}
          />
        </span>
      </div>
      <div className="flex items-center text-base max-xl:text-sm text-white">
        <span className="mr-3">รพ.สต.</span>{" "}
        <span className="mr-3">
          <Dropdown
            value={state?.station_code}
            onChange={(e) => handleSelect(e, "station_code")}
            options={[...new Set(filteredStations.map((z) => ({ id: z.station_code, label: z.station_name })))]}
            optionLabel="label"
            optionValue="id"
            placeholder="เลือกรพ.สต."
            filter
            pt={dropdownPt}
            disabled={!state.district}
            className={!state.district ? "border-[#212121]" : ""}
            emptyMessage={<span className="text-sm text-white">ไม่มีข้อมูล</span>}
          />
        </span>
      </div>
      <div className="flex items-center text-base max-xl:text-sm text-white">
        <div className="mr-3">ตั้งแต่</div>
        <div className="mr-3">
          <Calendar
            locale="th"
            value={state.start_month || new Date()}
            view="month"
            dateFormat="MM yy"
            onChange={(e) => handleSelect(e, "start_month")}
            pt={calendarPt}
            maxDate={new Date()}
          />
        </div>
      </div>
      <div className="flex items-center text-base max-xl:text-sm text-white">
        <div className="mr-3">ถึง</div>
        <div className="mr-3">
          <Calendar
            locale="th"
            value={state.end_month || new Date()}
            view="month"
            dateFormat="MM yy"
            onChange={(e) => handleSelect(e, "end_month")}
            pt={calendarPt}
            minDate={state.start_month}
            maxDate={new Date()}
          />
        </div>
      </div>

      <div className="xl:col-span-1 lg:col-span-5 flex justify-center items-center text-white">
        <div>
          <Button
            label="ค้นหา"
            outlined
            pt={{ label: { className: "font-light" } }}
            onClick={() => onSubmit()}
            className="h-7 w-24 border-[#24d7fe] text-white text-sm shadow shadow-[#24d7fe] mr-3"
            disabled={!state.station_code}
          />
        </div>
        <div>
          <ExportExcel data={state} />
        </div>
      </div>
    </div>
  );

  const footer = (
    <div className="flex justify-center items-center gap-4">
      <button
        className="flex items-center px-4 py-3 text-xs font-bold text-center text-white align-middle transition-all rounded-full select-none hover:bg-white hover:text-black active:bg-gray-900/20 disabled:pointer-events-none disabled:opacity-50 disabled:shadow-none"
        type="button"
        onClick={() => setState({ ...state, page: state.page - 1 })}
        disabled={state.page == 0}
      >
        <i className="pi pi-arrow-left text-xs"></i>
        {/* <label className="max-sm:hidden">ย้อนกลับ</label> */}
      </button>

      <div className="flex flex-wrap items-center gap-1">
        {state.history?.map((item, index) => (
          <button
            key={index}
            className={`relative h-10 max-h-[30px] w-10 max-w-[30px] select-none rounded-full text-center align-middle text-xs ${
              index === state.page ? "bg-[#24d7fe] text-black" : "text-white transition-all hover:bg-white hover:text-black active:bg-gray-900/20"
            } disabled:pointer-events-none disabled:opacity-50 disabled:shadow-none`}
            type="button"
            onClick={() => setState({ ...state, page: index })}
          >
            <span className="absolute transform -translate-x-1/2 -translate-y-1/2 top-1/2 left-1/2">{index + 1}</span>
          </button>
        ))}
      </div>
      <button
        className="flex items-center px-4 py-3 text-xs font-bold text-center text-white align-middle transition-all rounded-full select-none hover:bg-white hover:text-black active:bg-gray-900/20 disabled:pointer-events-none disabled:opacity-50 disabled:shadow-none"
        type="button"
        onClick={() => setState({ ...state, page: state.page + 1 })}
        disabled={state.page == state.history?.length - 1}
      >
        {/* <label className="max-sm:hidden">ถัดไป</label> */}
        <i className="pi pi-arrow-right text-xs"></i>
      </button>
    </div>
  );

  const getMonthNameThai = (monthYear) => {
    const [month, year] = monthYear.split("-");
    const date = new Date(`${year}-${month}-01`);
    return date.toLocaleDateString("th-TH", { year: "numeric", month: "long" });
  };

  return (
    <>
      <Loading shows={state.loading} />
      <div className="xl:fixed h-screen top-0 xl:left-[258px] xl:right-0 xl:py-5 pr-3">
        <Card
          header={header}
          subTitle={subTitle}
          footer={state.history ? footer : ""}
          pt={{
            root: { className: "opacity-90 rounded-2xl shadow-2xl bg-black max-sm:h-full lg:h-full text-white overflow-y-hidden" },
            header: { className: "lg:h-[5%] max-sm:h-auto" },
            subTitle: { className: "lg:h-[5%] max-sm:h-auto" },
            body: { className: "lg:h-[80%] max-sm:h-auto p-2" },
            content: { className: "lg:h-full lg:w-full p-0" },
            footer: { className: "lg:h-[10%] max-sm:h-auto flex justify-center text-white" },
          }}
          // className="opacity-90 rounded-2xl shadow-2xl bg-black max-sm:h-auto lg:h-full text-white"
        >
          <Loading shows={state.loading_table} />
          <div className="lg:overflow-y-auto scrollbar h-full pt-4">
            <div className="flex justify-center lg:px-16">
              {state.history ? (
                <>
                  <table className="table-auto w-full border-collapse border-white text-xs max-sm:text-[0.55rem]">
                    <thead>
                      <tr className=" text-center">
                        <th colSpan="6" className="p-1 text-sm max-sm:text-xs font-light">
                          เดือน {getMonthNameThai(state.history[state.page]?.month)}
                        </th>
                      </tr>
                      <tr className="text-center">
                        <th className="border p-1 font-light">วันที่</th>
                        <th className="border p-1 font-light">ปริมาณการผลิตไฟฟ้าจากแผงโซล่าเซลล์ (kWh)</th>
                        <th className="border p-1 font-light">ปริมาณการผลิตไฟฟ้าจากการไฟฟ้า (kWh)</th>
                        <th className="border p-1 font-light">ปริมาณการใช้ไฟฟ้ารวม (kWh)</th>
                        <th className="border p-1 font-light">ประหยัดค่าไฟต่อวัน (บาท)</th>
                        <th className="border p-1 font-light">จำนวนค่าไฟต่อวัน (บาท)</th>
                      </tr>
                    </thead>
                    <tbody>
                      {Array.from({ length: 31 }, (_, index) => {
                        const history = state.history[state.page]?.history.find((entry) => parseInt(entry.date, 10) === index + 1);

                        return (
                          <tr key={index} className="text-center">
                            <td className="border p-1">{index + 1}</td>
                            <td className="border p-1">{history ? history.self_use_power : "-"}</td>
                            <td className="border p-1">{history ? history.buy_power : "-"}</td>
                            <td className="border p-1">{history ? history.use_power : "-"}</td>
                            <td className="border p-1">{history ? history.save_money : "-"}</td>
                            <td className="border p-1">{history ? history.electric_bill : "-"}</td>
                          </tr>
                        );
                      })}
                      <tr className="text-center font-bold">
                        <td className="border p-1">รวม</td>
                        <td className="border p-1">{state.history[state.page]?.total?.total_self_use_power || "0.000"}</td>
                        <td className="border p-1">{state.history[state.page]?.total?.total_buy_power || "0.000"}</td>
                        <td className="border p-1">{state.history[state.page]?.total?.total_use_power || "0.000"}</td>
                        <td className="border p-1">{state.history[state.page]?.total?.total_save_money || "0.00"}</td>
                        <td className="border p-1">{state.history[state.page]?.total?.total_electric_bill || "0.00"}</td>
                      </tr>
                    </tbody>
                  </table>
                </>
              ) : (
                <div className="flex justify-center items-center text-base">ไม่มีข้อมูล</div>
              )}
            </div>
          </div>
        </Card>
      </div>
    </>
  );
};

export default View;
