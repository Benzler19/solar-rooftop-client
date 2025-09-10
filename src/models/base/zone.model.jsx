import { BaseFetch } from "../main-model";
export default class ZoneModel extends BaseFetch {
  getZoneBy = (data) =>
    this.authFetch({
      url: "zone/getZoneBy",
      method: "POST",
      body: JSON.stringify(data),
    });
    getZoneById = (data) =>
    this.authFetch({
      url: "zone/getZoneById",
      method: "POST",
      body: JSON.stringify(data),
    });
    getZoneByDropdown = (data) =>
    this.authFetch({
      url: "zone/getZoneByDropdown",
      method: "POST",
      body: JSON.stringify(data),
    });
}
