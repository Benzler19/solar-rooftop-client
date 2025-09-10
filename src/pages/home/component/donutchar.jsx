import React, { useEffect, useState } from "react";
import Chart from "react-apexcharts";

const Chart2 = (props) => {
  const { data, selectelectricity } = props;
  const [series, setSeries] = useState([]);
  const [colors, setColors] = useState([]);


  useEffect(() => {
    fetchData();
  }, [data, selectelectricity]);

  const fetchData = async () => {
    try {
      const meter_format = parseFloat(data.meter_power) || 0;
      const inverter_format = parseFloat(data.inverter_power) || 0;

      if (selectelectricity === "ปริมาณการใช้ไฟฟ้าทั้งหมด") {
        setSeries([inverter_format, meter_format]);
      } 
      else {
        const meter_power = data.meter_power == 0 ? 100 : meter_format;
        const inverter_power = data.inverter_power == 0 ? 100 : inverter_format;

        setSeries([inverter_power, meter_power]);
      }

      setColors([
        inverter_format < 100 ? "#05ff38" : "#05ff38",
        meter_format < 100 ? "#24d7fe" : "#24d7fe",
      ]);
    } catch (error) {
      console.error("Error fetching data:", error);
    }
  };


  const options = {
    labels: ['ไฟฟ้าจากแผงโซล่าเซลล์', 'ไฟฟ้าจากการไฟฟ้า'],
    chart: {
      type: "donut",
    },
    legend: {
      show: false,
    },
    dataLabels: {
      enabled: false,
      style: {
        fontSize: "16px",
        fontFamily: "Arial, sans-serif",
        colors: ["#000"],
      },
      formatter: function (val) {
        return `${val.toFixed(3)} kWh`;
      },
    },
    plotOptions: {
      pie: {
        customScale: 1,
        donut: {
          size: "75%",
          labels: {
            show: true,
            total: {
              label: "",
              show: true,
              showAlways: true,
              formatter: function (w) {
                const totals = w.globals.seriesTotals;
                const sum = totals.reduce((a, b) => a + b, 0);
                const result = sum === 100 ? "0.000" : sum.toFixed(3);
                return [result, "kW"];
              }
              
            },
            value: {
              show: true,
              fontSize: "18px",
              fontFamily: "Arial, sans-serif",
              color: "#fff",
              offsetY: -18,
              formatter: (val) => val.toFixed(3),
            },
          },
        },
      },
    },
    stroke: {
      show: true,
      width: 0,
      colors: ["#fff"],
    },
    colors: colors,
    responsive: [
      {
        breakpoint: 640,
        options: {
          chart: {
            width: 140,
          },
        },
      },
    ],
  };

  return (
    <div className="">
      <Chart
        series={series}
        options={options}
        className="h-1"
        type="donut"
        height={260}
        width={160}
      />
      <div className="text-center mt-3">
        {/* <p className="text-white">{dis}</p> */}
      </div>
    </div>
  );
};

export default Chart2;