import React, { useEffect, useState } from "react";
import Chart from "react-apexcharts";

const BarChart = ({ val }) => { 
  const [series, setSeries] = useState([
    { name: "ปริมาณการใช้ไฟฟ้าจากการไฟฟ้า", data: [] },
    { name: "ปริมาณการใช้ไฟฟ้าจากแผงโซลาร์เซลล์", data: [] },
  ]);
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    const fetchData = () => {

      try {
        if (!val || val.length === 0) return;
        const now = new Date();
        const eightHoursAgo = new Date(now.getTime() - 8 * 60 * 60 * 1000);
        // Filter data for the past 8 hours
        const filteredData = val.filter(item => {
          const itemDate = new Date(item.create_date);
          return itemDate >= eightHoursAgo && itemDate <= now;
        });
    
        if (filteredData.length === 0) return;
    
        // Create a list of even-hour intervals (00:00, 02:00, etc.)
        const intervals = [];
        for (let i = 0; i < 24; i += 2) {
          const intervalTime = new Date(eightHoursAgo);
          intervalTime.setHours(i, 0, 0, 0);  // Set hours to even number and minutes/seconds/milliseconds to 0
    
          if (intervalTime > now) break;
    
          intervals.push({
            label: `${String(intervalTime.getHours()).padStart(2, '0')}:00`,
            start: new Date(intervalTime),
            end: new Date(intervalTime.getTime() + 2 * 60 * 60 * 1000 - 1),  // End of 2-hour interval
          });
        }
    
        // Initialize data map for storing latest data
        const dataMap = new Map();
        intervals.forEach(interval => dataMap.set(interval.label, { sum_inverter: 0, sum_meter: 0, latestDate: new Date(0) }));
    
        // Process filtered data to assign latest data to intervals
        filteredData.forEach(item => {
          const itemDate = new Date(item.create_date);
          const hourLabel = `${String(itemDate.getHours()).padStart(2, '0')}:00`;
          if (dataMap.has(hourLabel)) {
            const existing = dataMap.get(hourLabel);
            if (itemDate > existing.latestDate) {
              dataMap.set(hourLabel, {
                sum_inverter: parseFloat(item.sum_inverter),
                sum_meter: parseFloat(item.sum_meter),
                latestDate: itemDate,
              });
            }
          }
        });
    
        // Convert the map to arrays for series and categories
        const inverterData = [];
        const meterData = [];
        const dates = [];
    
        intervals.forEach(interval => {
          const data = dataMap.get(interval.label);
          dates.push(interval.label);
          inverterData.push(data.sum_inverter || 0);
          meterData.push(data.sum_meter || 0);
        });
    
        setSeries([
          { name: "ปริมาณการใช้ไฟฟ้าจากการไฟฟ้า", data: inverterData },
          { name: "ปริมาณการใช้ไฟฟ้าจากแผงโซลาร์เซลล์", data: meterData },
        ]);
    
        setCategories(dates);
      } catch (error) {
        console.error("Error processing data:", error);
      }
    };
    fetchData();
  }, [val]);


  
  const options = {
    chart: {
      toolbar: { show: false },
    },
    legend: {
      show: false,
    },
    plotOptions: {
      bar: {
        horizontal: false,
        columnWidth: "30%",
        endingShape: "rounded",
      },
    },
    dataLabels: {
      enabled: false,
    },
    stroke: {
      show: true,
      width: 4,
      colors: ['transparent']
    },
    xaxis: {
      axisBorder: {
        show: true,
        color: "#ffffff",
      },
      axisTicks: {
        show: false,
        color: "#ffffff",
      },
      labels: {
        style: {
          colors: "#ffffff",
        },
      },
      categories: categories,
    },
    yaxis: {
      min: 0,
      tickAmount: 6,
      labels: {
        formatter: function (value) {
          // Format the value to 3 decimal places
          return value.toFixed(3);
        },
        style: {
          colors: "#ffffff",
        },
      },
      axisBorder: {
        show: true,
        color: "#ffffff",
      },
      axisTicks: {
        show: false,
        color: "#ffffff",
      },
    },
    fill: {
      opacity: 1,
    },
    grid: {
      show: false,
    },
    responsive: [
      {
        breakpoint: 1024,
        options: {
          chart: {
            height: "140%",
          },
        },
      },
    ],
    colors: ["#24d7fe", "#05ff38"],
  };
  

  return (
    <div className="lg:h-[50vh] lg:w-[42vw]">
      <Chart series={series} options={options} height="50%" type="bar" />
    </div>
  );
};

export default BarChart;
