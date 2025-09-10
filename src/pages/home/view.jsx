import React, { useEffect, useState, useRef } from "react";
import { Card, Tooltip } from "primereact";
import {
  GoogleMap,
  useJsApiLoader,
  Marker,
} from "@react-google-maps/api";
import solarred from "../../assets/image/solarred.png";
import solarblue from "../../assets/image/solar-panel2.png";
import solarStreet from "../../assets/image/streetlight.png";
import ElecChart from "./component/donutchar";
import { Dropdown } from "primereact/dropdown";
import { HuaweiModel } from "../../models";
import { Link } from "react-router-dom";
import { Loading } from "../../component/custom-component";
import GLOBAL from "../../../GLOBAL";
import axios from "axios";

let user_data = localStorage.getItem("session-user");
const { role_id, station_code, dev_id_inverter, dev_id_meter } =
  JSON.parse(user_data);

const huawei_model = new HuaweiModel();

const View = (props) => {
  const history = useHistory();
  const [data, setData] = useState({
    selectshortby: [],
    selectzone: [],
    selectelectricity: [],
    pow: [],
    filteredPow: [],
  });
  const [state, setState] = useState({
    expandedRows: [],
    iframeContent: "",
    showQuantityColumn: false,
    location: null,
    deviceData: [],
    elec: [],
    data: [],
    filteredLocationData: [],
    locationData: [],
    defaultCenter: { lat: 14.9788739, lng: 102.0846441 },
    markerPosition: { lat: 14.9788739, lng: 102.0846441 },
    showAlert: false,
    online: 0,
    offline: 0,
    solar: "",
    zone: "",
    loading: true,
  });

  useEffect(() => {
    const _fetchData = async () => {
      if (role_id != "1") {
        history.push("/electric", {
          station_code: station_code,
          dev_id_inverter: dev_id_inverter,
          dev_id_meter: dev_id_meter,
        });
      }
      let location = await huawei_model.getHuaweiMapBy();
      let elec = await huawei_model.getHuaweiElecBy();
      let pow = await huawei_model.getHuaweiPowerById();
      const response = await axios.get(
        "http://43.229.134.24:3001/lamp_data_left"
      );
      const lampData = response.data;
      let online = location.data.filter((item) => item.meter_status == 1);
      let offline = location.data.filter((item) => item.meter_status != 1);
      let solar = location.data.map((item) => item.active_power_inverter);
      let zone = location.data.map((item) => item.zone);

      let formattedElecData = elec.data.map((item) => ({
        id: item.zone,
        solar: item.total_power_inverter,
        elec: item.total_power_meter,
        total: item.total_combined_power,
      }));

      let formattedPowData = pow.data.map((item) => ({
        power: {
          zone: item.zone,
          inverter_power: item.inverter_power,
          meter_power: item.meter_power,
        },
        total: item.total_power,
        station: item.station_name,
        inverter_power: item.inverter_power,
        meter_power: item.meter_power,
        meter_status: item.meter_status,
      }));

      let filteredPowData = formattedPowData.filter(
        (item) => item.meter_status > 0
      );

      const updatedData = updateDataStatus(formattedElecData);

      filteredPowData = sortData(filteredPowData, "มากไปน้อย", null);

      setData((prevState) => ({
        ...prevState,
        pow: filteredPowData,
        filteredPow: filteredPowData.slice(0, 5),
        selectshortby: { name: "มากไปน้อย" },
        selectzone: { name: "ทั้งหมด" },
        selectelectricity: { name: "ปริมาณการใช้ไฟฟ้าทั้งหมด" },
      }));

      setState({
        ...state,
        locationData: location.data,
        online: online.length,
        offline: offline.length,
        solar: solar,
        zone: zone,
        elec: updatedData,
        loading: false,
        pow: filteredPowData,
        lampData: lampData,
      });
    };
    const fetchDataAndLoadScript = async () => {
      const loadScript = () => {
        const existingScript = document.getElementById("tomorrow-sdk");
        if (existingScript) {
          if (window.__TOMORROW__) {
            window.__TOMORROW__.renderWidget();
          }
          return;
        }

        const script = document.createElement("script");
        script.id = "tomorrow-sdk";
        script.src = "https://www.tomorrow.io/v1/widget/sdk/sdk.bundle.min.js";
        script.async = true;

        document.body.appendChild(script);

        script.onload = () => {
          if (window.__TOMORROW__) {
            window.__TOMORROW__.renderWidget();
          }
        };
      };

      loadScript();
    };
    fetchDataAndLoadScript();
    _fetchData();
  }, []);

  const handleSelect = (e, name) => {
    const val = e.target.value || "";

    let _state = { ...data, [name]: val };
    let filteredData = [...data.pow];

    if (_state.selectzone && _state.selectzone.name !== "ทั้งหมด") {
      filteredData = filteredData.filter(
        (item) => item.power.zone === _state.selectzone.name
      );
    }

    if (_state.selectelectricity) {
      if (_state.selectelectricity.name === "ปริมาณการใช้ไฟจากแผงโซล่าเซลล์") {
        filteredData = filteredData.filter(
          (item) => item.power.inverter_power >= 0
        );
      } else if (
        _state.selectelectricity.name === "ปริมาณการใช้ไฟจากการไฟฟ้า"
      ) {
        filteredData = filteredData.filter(
          (item) => item.power.meter_power >= 0
        );
      }
    }

    if (_state.selectshortby) {
      filteredData = sortData(
        filteredData,
        _state.selectshortby.name,
        _state.selectelectricity
      );
    }

    _state.filteredPow = filteredData.slice(0, 5);

    setData(_state);
  };
  const sortData = (data, sortOrder, selectelectricity) => {
    return data.sort((a, b) => {
      let compareValue;

      if (
        selectelectricity &&
        selectelectricity.name === "ปริมาณการใช้ไฟจากแผงโซล่าเซลล์"
      ) {
        compareValue = a.power.inverter_power - b.power.inverter_power;
      } else if (
        selectelectricity &&
        selectelectricity.name === "ปริมาณการใช้ไฟจากการไฟฟ้า"
      ) {
        compareValue = a.power.meter_power - b.power.meter_power;
      } else {
        compareValue = a.total - b.total;
      }

      return sortOrder === "น้อยไปมาก" ? compareValue : -compareValue;
    });
  };

  const getChartData = (power) => {
    if (
      data.selectelectricity &&
      data.selectelectricity.name === "ปริมาณการใช้ไฟจากแผงโซล่าเซลล์"
    ) {
      return { inverter_power: power.power.inverter_power || 0 }; // กำหนดค่า 0 ถ้าข้อมูลเป็น undefined หรือ null
    } else if (
      data.selectelectricity &&
      data.selectelectricity.name === "ปริมาณการใช้ไฟจากการไฟฟ้า"
    ) {
      return { meter_power: power.power.meter_power || 0 }; // กำหนดค่า 0 ถ้าข้อมูลเป็น undefined หรือ null
    } else {
      return {
        inverter_power: power.power.inverter_power || 0,
        meter_power: power.power.meter_power || 0,
      };
    }
  };

  const electric = [
    { name: "ปริมาณการใช้ไฟฟ้าทั้งหมด" },
    { name: "ปริมาณการใช้ไฟจากแผงโซล่าเซลล์" },
    { name: "ปริมาณการใช้ไฟจากการไฟฟ้า" },
  ];


  const shortby = [{ name: "น้อยไปมาก" }, { name: "มากไปน้อย" }];

  const zone = [
    { name: "ทั้งหมด" },
    { name: "1" },
    { name: "2" },
    { name: "3" },
    { name: "4" },
    { name: "5" },
    { name: "6" },
  ];

  const updateDataStatus = (items) => {
    return items.map((item) => {
      if (item.datata) {
        const hasStatusOne = item.datata.sub_status.includes("1");
        const count = item.datata.sub_status.filter(
          (status) => status === "1"
        ).length;
        return {
          ...item,
          status: hasStatusOne ? "1" : "0",
          quantity: count.toString(),
        };
      }
      return item;
    });
  };

  const dropdownPt = {
    root: { className: "rounded-lg h-7 w-[8rem] bg-black opacity-90" },
    input: { className: "flex items-center text-sm text-white" },
    panel: { className: "bg-black" },
    item: {
      className:
        "bg-transparent text-sm text-white hover:text-black hover:bg-white aria-selected:bg-[#24d7fe] aria-selected:text-black",
    },
    trigger: { className: "text-white w-3 mr-2" },
    wrapper: { className: "scrollbar mr-1" },
    header: { className: "bg-black" },
    filterInput: { className: "text-sm text-white bg-black h-8 " },
    filterIcon: { className: "text-white" },
  };

  const cardpt = {
    body: {
      style: { padding: "0.5rem", paddingTop: "0rem", paddingBottom: "0rem" },
    },
  };
  // googleMapsApiKey: GLOBAL.API.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY,
  const oneHourAgo = Date.now() - 3600000;
  const filterSolar = (state.lampData || []).filter((row) => {
    if (!row?.datetime) return false;
    const datetime = new Date(row.datetime).getTime();
    if (isNaN(datetime)) return false;
    return datetime >= oneHourAgo;
  });
  const MapComponent = ({ filteredLocationData }) => {
    const { isLoaded } = useJsApiLoader({
      id: "google-map-script",
      googleMapsApiKey: GLOBAL.API.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY,
    });
    const containerStyle = {
      height: "100%",
      weight: "100%",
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
        {/* Marker ชุดที่ 1 */}
        {filteredLocationData &&
          Array.isArray(filteredLocationData) &&
          filteredLocationData.length > 0 &&
          filteredLocationData.map((location) => {
            const latitude = parseFloat(location.latitude);
            const longitude = parseFloat(location.longitude);

            return (
              <Marker
                key={`location-${location.station_code}`}
                position={{ lat: latitude, lng: longitude }}
                title={location.station_name}
                icon={{
                  url:
                    parseInt(location.meter_status) === 1
                      ? solarblue
                      : solarred,
                  scaledSize: new window.google.maps.Size(40, 40),
                }}
              />
            );
          })}

        {/* Marker ชุดที่ 2 สำหรับ street light */}
        {filterSolar &&
          filterSolar.length > 0 &&
          filterSolar.map((lamp) => {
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

  const filteredLocationData = state.locationData;

  return (
    <>
      <Loading shows={state.loading} />
      <div className="xl:fixed h-screen top-0 py-5 pr-3">
        <div className="grid sm:grid-cols-10 grid-cols-10 max-lg:grid-cols-10 gap-1 h-full grid-rows-[70%_30%]">
          <div className="col-span-10 md:col-span-10 lg:col-span-7 xl:col-span-8">
            <Card
              pt={{
                body: {
                  className: "p-2 pt-0 pb-0 justify-center h-full",
                },
              }}
              className="rounded-2xl relative opacity-90 bg-black h-full"
            >
              <div className="h-[60vh] xl-h-[63vh] justify-center">
                <MapComponent filteredLocationData={filteredLocationData} />
              </div>
            </Card>
          </div>
          <div className="col-span-10 md:col-span-10 lg:col-span-3 xl:col-span-2">
            <Card
              pt={cardpt}
              className="opacity-90 rounded-2xl h-full bg-black cursor-pointer"
            >
              <label className="text-white font-bold text-[clamp(1rem,1.2vw,1.2rem)] ">
                สถานะการใช้ไฟฟ้า
              </label>

              {state.elec.map((zone, index) => (
                <Link to={`/zone/${zone.id}`} key={index}>
                  <Card
                    pt={cardpt}
                    key={index}
                    className="h-[4.7rem] border-cyan-400 border-2 mt-1 bg-black "
                  >
                    <div className="grid sm:grid-cols-5 grid-cols-5 gap-y-1 -mt-4">
                      <div className="sm:col-span-5 col-span-5">
                        <label className="text-[clamp(1rem,1vw,1.5rem)] text-white font-semibold text-center items-start">
                          โซน {zone.id}
                        </label>
                      </div>
                      <div className="sm:col-span-2 col-span-2 -mt-[0.6rem] text-center">
                        <label className="text-[clamp(0.6rem,0.4vw,1rem)] text-white font-semibold">
                          ไฟจากแผงโซล่าเซลล์
                        </label>
                      </div>
                      <div className="sm:col-span-2 col-span-2 -mt-[0.6rem] text-center">
                        <label className="text-[clamp(0.6rem,0.5vw,1.5rem)] text-white font-semibold">
                          ไฟจากการไฟฟ้า
                        </label>
                      </div>
                      <div className="sm:col-span-1 col-span-1 -mt-[0.6rem] text-center">
                        <label className="text-[clamp(0.6rem,0.5vw,1.5rem)] text-white font-semibold">
                          รวม
                        </label>
                      </div>
                      <div className="sm:col-span-2 col-span-2 -mt-[0.6rem] text-center">
                        <label className="text-[clamp(0.8rem,0.5vw,1.5rem)] text-[#00FF38] font-semibold">
                          {zone.solar}
                        </label>
                      </div>
                      <div className="sm:col-span-2 col-span-2 -mt-[0.6rem] text-center">
                        <label className="text-[clamp(0.8rem,0.5vw,1.5rem)] text-cyan-400 font-semibold">
                          {zone.elec}
                        </label>
                      </div>
                      <div className="sm:col-span-1 col-span-1 -mt-[0.6rem] text-center">
                        <label className="text-[clamp(0.8rem,0.5vw,1.5rem)] text-[#FAFF00] font-semibold">
                          {zone.total}
                        </label>
                      </div>
                    </div>
                  </Card>
                </Link>
              ))}
            </Card>
          </div>

          <div className="col-span-10 md:col-span-5 xl:col-span-2">
            <Card
              pt={cardpt}
              className="bg-black opacity-90 rounded-2xl flex justify-center flex-col h-full "
            >
              <div className="grid sm:grid-cols-5 md:grid-cols-5 grid-cols-5 gap-y-1 ">
                <div className="sm:col-span-5 col-span-5 justify-self-center">
                  <label className="text-[1rem] text-white font-bold text-center">
                    สถานะการเชื่อมต่อ
                  </label>
                </div>
                <div className="sm:col-span-2 col-span-2 justify-self-center">
                  <img className="h-12 ml-2" src={solarblue} alt="solar" />
                  <label className="text-[0.6rem] text-white text-center">
                    สถานะการเชื่อมต่อ
                  </label>
                </div>
                <div className="sm:col-span-2 col-span-2 justify-self-center mt-3">
                  <label className="text-2xl text-cyan-400 text-center">
                    {state.online}
                  </label>
                </div>
                <div className="sm:col-span-1 col-span-1 justify-self-center mt-3">
                  <label className="text-2xl text-white text-center">จุด</label>
                </div>
                <div className="sm:col-span-2 col-span-2 justify-self-center ">
                  <img className="h-12 ml-1" src={solarred} alt="solar" />
                  <label className="text-[0.6rem] text-white text-center">
                    ขาดการเชื่อมต่อ
                  </label>
                </div>
                <div className="sm:col-span-2 col-span-2  justify-self-center mt-3">
                  <label className="text-2xl text-[#00FF38] text-center">
                    {state.offline}
                  </label>
                </div>
                <div className="sm:col-span-1 col-span-1  justify-self-center mt-3">
                  <label className="text-2xl text-white text-center">จุด</label>
                </div>
              </div>
            </Card>
          </div>

          <div className="col-span-10 md:col-span-10 xl:col-span-5 order-2 xl:order-1 max-xl:pb-10">
            <Card
              pt={cardpt}
              className="rounded-2xl relative opacity-90 bg-black h-full "
            >
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center justify-center mb-2">
                <div className="flex items-center justify-start">
                  <label className="text-[1rem] font-bold text-white mr-2">
                    ข้อมูล
                  </label>
                  <Dropdown
                    value={data.selectelectricity}
                    onChange={(e) => handleSelect(e, "selectelectricity")}
                    options={electric}
                    optionLabel="name"
                    placeholder="เลือกข้อมูล"
                    className="md:w-[80%] w-full"
                    pt={dropdownPt}
                  />
                </div>
                <div className="flex items-center justify-start">
                  <label className="text-[1rem] font-bold text-white mr-2">
                    ลำดับ
                  </label>
                  <Dropdown
                    value={data.selectshortby}
                    onChange={(e) => handleSelect(e, "selectshortby")}
                    options={shortby}
                    optionLabel="name"
                    placeholder="ลำดับ"
                    className="w-full"
                    pt={dropdownPt}
                  />
                </div>
                <div className="flex items-center justify-start">
                  <label className="text-[1rem] font-bold text-white mr-2">
                    โซน
                  </label>
                  <Dropdown
                    value={data.selectzone}
                    onChange={(e) => handleSelect(e, "selectzone")}
                    options={zone}
                    optionLabel="name"
                    placeholder="เลือกโซน"
                    className="w-full"
                    pt={dropdownPt}
                  />
                </div>
              </div>
              <div className="grid grid-cols-2  lg:grid-cols-3 xl:grid-cols-5 gap-1">
                {data.filteredPow.map((power, index) => (
                  <div
                    key={index}
                    className="  flex flex-col items-center justify-center"
                  >
                    <div className="-mb-5 -mt-1">
                      <ElecChart
                        data={getChartData(power)}
                        selectelectricity={data.selectelectricity.name}
                        className="w-20 h-20"
                      />
                    </div>
                    <div className="text-xs text-white ">{power.station}</div>
                    <div className="text-xs text-white -mb-1">
                      <span className="text-[#00ff38]">PV </span>
                      <span>
                        ={" "}
                        {power.meter_status === "0"
                          ? "X.XXX"
                          : power.inverter_power}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </div>

          <div className="col-span-10 md:col-span-5 xl:col-span-3 order-1 xl:order-2">
            <Card
              pt={{
                body: { className: "px-2 py-0 xl:px-3 xl:py-5" },
              }}
              className="rounded-2xl relative opacity-90 bg-black h-full flex flex-col justify-center "
            >
              <div
                className="tomorrow pb-5 relative bg-none flex items-center justify-center"
                data-location-id="106583"
                data-language="EN"
                data-unit-system="METRIC"
                data-skin="dark"
                data-widget-type="aqiMini"
              >
                <a
                  href="https://www.tomorrow.io/weather-api/"
                  rel="nofollow noopener noreferrer"
                  target="_blank"
                  className="absolute bottom-0 left-1/2 transform -translate-x-1/2"
                >
                  <img
                    alt="Powered by the Tomorrow.io Weather API"
                    src="https://weather-website-client.tomorrow.io/img/powered-by.svg"
                    width="250"
                    height="16"
                  />
                </a>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </>
  );
};
export default View2;
