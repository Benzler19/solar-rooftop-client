import { BaseFetch } from "../main-model";
export default class HuaweiModel extends BaseFetch {
  getHuaweiInverterBy = (data) =>
    this.authFetch({
      url: "huawei/getHuaweiInverterBy",
      method: "POST",
      body: JSON.stringify(data),
    });
  getHuaweiById = (data) =>
    this.authFetch({
      url: "huawei/getHuaweiById",
      method: "POST",
      body: JSON.stringify(data),
    });
  getHuaweiDetailTodayBy = (data) =>
    this.authFetch({
      url: "huawei/getHuaweiDetailTodayBy",
      method: "POST",
      body: JSON.stringify(data),
    });
  getHuaweiMeterBy = (data) =>
    this.authFetch({
      url: "huawei/getHuaweiMeterBy",
      method: "POST",
      body: JSON.stringify(data),
    });
  getHuaweiTodayBy = (data) =>
    this.authFetch({
      url: "huawei/getHuaweiTodayBy",
      method: "POST",
      body: JSON.stringify(data),
    });
  getHuaweiMapBy = (data) =>
    this.authFetch({
      url: "huawei/getHuaweiMapBy",
      method: "POST",
      body: JSON.stringify(data),
    });
  getHuaweiElecBy = (data) =>
    this.authFetch({
      url: "huawei/getHuaweiElecBy",
      method: "POST",
      body: JSON.stringify(data),
    });
  getHuaweiMonthBy = (data) =>
    this.authFetch({
      url: "huawei/getHuaweiMonthBy",
      method: "POST",
      body: JSON.stringify(data),
    });
  getHuaweiStationBy = (data) =>
    this.authFetch({
      url: "huawei/getHuaweiStationBy",
      method: "POST",
      body: JSON.stringify(data),
    });
  getHuaweiByZone = (data) =>
    this.authFetch({
      url: "huawei/getHuaweiByZone",
      method: "POST",
      body: JSON.stringify(data),
    });
  getHuaweiInverterById = (data) =>
    this.authFetch({
      url: "huawei/getHuaweiInverterById",
      method: "POST",
      body: JSON.stringify(data),
    });
  getHuaweiMeterById = (data) =>
    this.authFetch({
      url: "huawei/getHuaweiMeterById",
      method: "POST",
      body: JSON.stringify(data),
    });
  getHuaweiMonthById = (data) =>
    this.authFetch({
      url: "huawei/getHuaweiMonthById",
      method: "POST",
      body: JSON.stringify(data),
    });
  getHuaweiTodayById = (data) =>
    this.authFetch({
      url: "huawei/getHuaweiTodayById",
      method: "POST",
      body: JSON.stringify(data),
    });
  getHuaweiDetailTodayById = (data) =>
    this.authFetch({
      url: "huawei/getHuaweiDetailTodayById",
      method: "POST",
      body: JSON.stringify(data),
    });
  getHuaweiHistoryById = (data) =>
    this.authFetch({
      url: "huawei/getHuaweiHistoryById",
      method: "POST",
      body: JSON.stringify(data),
    });
   
  getHuaweiStationById = (data) =>
    this.authFetch({
      url: "huawei/getHuaweiStationById",
      method: "POST",
      body: JSON.stringify(data),
    });
    getHuaweiPowerById = (data) =>
    this.authFetch({
      url: "huawei/getHuaweiPowerById",
      method: "POST",
      body: JSON.stringify(data),
    });
  getHuaweiHistoryMonthly = (data) =>
    this.authFetch({
      url: "huawei/getHuaweiHistoryMonthly",
      method: "POST",
      body: JSON.stringify(data),
    });

  getHuaweiReportZoneById = (data) =>
    this.authFetch({
      url: "huawei/getHuaweiReportZoneById",
      method: "POST",
      body: JSON.stringify(data),
    })
}
