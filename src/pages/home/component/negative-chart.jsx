import React, { useState } from 'react';
import ReactApexChart from 'react-apexcharts';

const ApexChart = () => {
    const [options, setOptions] = useState({
        chart: {
          type: 'area',
          height: 350,
        },
        colors: ['#0000FF', '#FF0000'], 
        dataLabels: {
          enabled: false,
        },
        stroke: {
          curve: 'straight',
        },
        title: {
          text: 'Energy Yield',
          align: 'left',
          style: {
            fontSize: '14px',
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
            formatter: function(value) {
              return new Intl.DateTimeFormat('th-TH', {
                year: 'numeric',
                month: '2-digit',
                day: '2-digit'
              }).format(new Date(value));
            }
          }
        },
        yaxis: {
          tickAmount: 4,
          floating: false,
          labels: {
            style: {
              colors: '#000000',
            },
            offsetY: -7,
            offsetX: 0,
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
            format: 'yyyy',
          },
          fixed: {
            enabled: false,
            position: 'topRight',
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
      });

    const [series, setSeries] = useState([
        {
            name: 'Total consumption',
            data: [
                { x: new Date(1996, 0, 1).getTime(), y: 322 },
                { x: new Date(1997, 0, 1).getTime(), y: 324 },
                { x: new Date(1998, 0, 1).getTime(), y: 329 },
                { x: new Date(1999, 0, 1).getTime(), y: 342 },
                { x: new Date(2000, 0, 1).getTime(), y: 348 },
                { x: new Date(2001, 0, 1).getTime(), y: 334 },
                { x: new Date(2002, 0, 1).getTime(), y: 325 },
                { x: new Date(2003, 0, 1).getTime(), y: 316 },
                { x: new Date(2004, 0, 1).getTime(), y: 318 },
                { x: new Date(2005, 0, 1).getTime(), y: 330 },
                { x: new Date(2006, 0, 1).getTime(), y: 355 },
                { x: new Date(2007, 0, 1).getTime(), y: 366 },
                { x: new Date(2008, 0, 1).getTime(), y: 337 },
                { x: new Date(2009, 0, 1).getTime(), y: 352 },
                { x: new Date(2010, 0, 1).getTime(), y: 377 },
                { x: new Date(2011, 0, 1).getTime(), y: 383 },
                { x: new Date(2012, 0, 1).getTime(), y: 344 },
            ],
        },
        {
            name: 'PV Output',
            data: [
                { x: new Date(1996, 0, 1).getTime(), y: 162 },
                { x: new Date(1997, 0, 1).getTime(), y: 90 },
                { x: new Date(1998, 0, 1).getTime(), y: 50 },
                { x: new Date(1999, 0, 1).getTime(), y: 77 },
                { x: new Date(2000, 0, 1).getTime(), y: 35 },
                { x: new Date(2001, 0, 1).getTime(), y: -45 },
                { x: new Date(2002, 0, 1).getTime(), y: -88 },
                { x: new Date(2003, 0, 1).getTime(), y: -120 },
                { x: new Date(2004, 0, 1).getTime(), y: -156 },
                { x: new Date(2005, 0, 1).getTime(), y: -123 },
                { x: new Date(2006, 0, 1).getTime(), y: -88 },
                { x: new Date(2007, 0, 1).getTime(), y: -66 },
                { x: new Date(2008, 0, 1).getTime(), y: -45 },
                { x: new Date(2009, 0, 1).getTime(), y: -29 },
                { x: new Date(2010, 0, 1).getTime(), y: -45 },
                { x: new Date(2011, 0, 1).getTime(), y: -88 },
                { x: new Date(2012, 0, 1).getTime(), y: -132 },
            ],
        },
    ]);

    return (
        <div>
            <div id="chart">
                <ReactApexChart options={options} series={series} type="area" height={350} />
            </div>
            <div id="html-dist"></div>
        </div>
    );
};

export default ApexChart;
