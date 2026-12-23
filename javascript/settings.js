const Settings = {
  values: { sound: true, haptics: true, theme: "chiller", motion: "auto", hints: true },
  get(key) {
    return this.values[key];
  },
  set(key, value) {
    this.values[key] = value;
    document.dispatchEvent(new CustomEvent("settingschange", { detail: { key, value } }));
  }
};
