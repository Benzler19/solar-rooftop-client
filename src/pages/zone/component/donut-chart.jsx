import React, { useEffect, useState } from "react";
import Chart from "react-apexcharts";

const DonutChart = (props) => {
  const data = props.zone
  const [series, setSeries] = useState([]);
  const [colors, setColors] = useState([]);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const meter_format = parseFloat(data.meter_power) || 0;
      const inverter_format = parseFloat(data.inverter_power) || 0;
      const meter_power = data.meter_status == "0" ? 100 : meter_format;
      const inverter_power = data.meter_status == "0" ? 0 : inverter_format;
      setSeries([inverter_power, meter_power]);
  
      // Set the colors
      setColors([
        inverter_power < 100 ? "#05ff38" : "#ffffff",
        meter_power < 100 ? "#24d7fe" : "#ffffff", 
      ]);
    } catch (error) {
      console.error("Error fetching data:", error);
    }
  };

  const series2 = [3.280, 1.354];

  const options = {
    labels: ['ไฟฟ้าจากแผงโซล่าเซลล์', 'ไฟฟ้าจากการไฟฟ้า'],
    chart: {
      width: '100%',
      sparkline: {
         enabled: true
      }
   },
    plotOptions: {
      pie: {
        expandOnClick: false,
        donut: {
          size: "75%",
          labels: {
            show: true,
            value: {
              fontSize: "16px",
              color: "#ffffff",
              offsetY: -17,
              formatter: (val) => val.toFixed(3),
            },
            total: {
              show: true,
              showAlways: true,
              label: "",

              formatter: function (w) {
                const totals = w.globals.seriesTotals;
                const sum = totals.reduce((a, b) => a + b, 0);
                const result = sum === 100 ? "X.XXX" : sum.toFixed(3);
                // return `${result}\nkW`;
                return [result, "kW"]
              },
             
            },
          },
        },
       
      },
    },
    stroke: {
      show: false,
    },
    legend: {
      show: false,
    },

    dataLabels: {
      enabled: false,
    },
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
    // colors: ["#24d7fe", "#05ff38"],
    colors: colors,
  };

  return (
    // <div className="max-sm:w-[10vh] lg:w-48">
  
    <Chart series={series} options={options} type="donut" />
 
    // </div>
  );
};

export default DonutChart;
