import { BaseFetch } from "../main-model";
export default class ZoneModel extends BaseFetch {
  getSolarBy = (data) =>
    this.authFetch({
      url: "solar/getSolarBy",
      method: "POST",
      body: JSON.stringify(data),
    });
    getSolarById = (data) =>
    this.authFetch({
      url: "solar/getSolarById",
      method: "POST",
      body: JSON.stringify(data),
    });
    getSolarDeviceBy = (data) =>
    this.authFetch({
      url: "solar/getSolarDeviceBy",
      method: "POST",
      body: JSON.stringify(data),
    });
}
