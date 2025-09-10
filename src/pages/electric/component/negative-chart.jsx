import React, { useState, useEffect } from 'react';
import ReactApexChart from 'react-apexcharts';
import { HuaweiModel } from '../../../models';

const huawei_model = new HuaweiModel();

const processHistoryData = (history) => {
  const now = new Date();
  const inverterData = [];
  const meterData = [];

  for (let i = 7; i >= 0; i--) {
    const time = new Date(now.getTime() - (i * 2 * 60 * 60 * 1000));
    time.setMinutes(0, 0, 0);

    const closestEntry = history.find(entry => {
      const entryTime = new Date(entry.create_date);
      return Math.abs(entryTime - time) < 2 * 60 * 60 * 1000;
    });

    inverterData.push({
      x: time.getTime(),
      y: closestEntry ? parseFloat(closestEntry.active_power_inverter) : 0,
    });
    meterData.push({
      x: time.getTime(),
      y: closestEntry ? parseFloat(closestEntry.active_power_meter) : 0,
    });
  }

  return { inverterData, meterData };
};

const ApexChart = ({ ivt, mt }) => {
  const [state, setState] = useState({
    history: [],
  });

  useEffect(() => {
    const fetchData = async () => {
      const history = await huawei_model.getHuaweiHistoryById({
        dev_id_inverter: ivt,
        dev_id_meter: mt,
      });
      setState({
        history: history.data,
      });
    };
    fetchData();
  }, [ivt, mt]);

  useEffect(() => {
    if (state.history.length > 0) {
      const { inverterData, meterData } = processHistoryData(state.history);
      setSeries([
        {
          name: 'การใช้ไฟฟ้าทั้งหมด',
          data: meterData,
        },
        {
          name: 'การใช้ไฟฟ้าจากแผงโซล่าเซลล์',
          data: inverterData,
        },
      ]);
    }
  }, [state.history]);

  const [options] = useState({
    legend: {
      position: 'top',
      labels: {
        colors: 'white'
      },
      markers: {
        shape: 'square',
      }
    },
    chart: {
      type: 'area',
      height: 350,
      toolbar: { show: false },
    },
    colors: ['#00FF00', '#0000FF'],
    dataLabels: {
      enabled: false,
    },
    stroke: {
      curve: 'smooth',
    },
    title: {
      text: 'จำนวนการใช้ไฟฟ้า',
      align: 'left',
      style: {
        fontSize: '14px',
        color: '#FFFFFF',
      },
    },
    xaxis: {
      type: 'datetime',
      axisBorder: {
        show: false,
      },
      axisTicks: {
        show: false,
      },
      labels: {
        style: {
          colors: '#FFFFFF',
        },
        formatter: function (value) {
          const date = new Date(value);
          return date.toLocaleTimeString('th-TH', {
            hour: '2-digit',
            minute: '2-digit',
            hour12: false,
          }).replace(/:\d{2}/, ':00');
        },
      },
    },
    yaxis: {
      tickAmount: 4,
      floating: false,
      labels: {
        style: {
          colors: '#FFFFFF',
        },
        offsetY: -7,
        offsetX: 0,
        formatter: function (value) {
          return `${value.toFixed(2)} kWh`;
        }
      },
      axisBorder: {
        show: false,
      },
      axisTicks: {
        show: false,
      },
    },
    fill: {
      opacity: 0.5,
    },
    tooltip: {
      x: {
        format: 'HH:mm',
      },
      fixed: {
        enabled: false,
        position: 'topRight',
      },
      style: {
        fontSize: '12px',
        color: '#FFFFFF',
      },
    },
    grid: {
      yaxis: {
        lines: {
          offsetX: -30,
        },
      },
      padding: {
        left: 20,
      },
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
  });

  const [series, setSeries] = useState([]);

  return (
    <div>
      <div className='h-full' id="chart">
        <ReactApexChart options={options} series={series} type="area" height={240} />
      </div>
      <div id="html-dist"></div>
    </div>
  );
};

export default ApexChart;
