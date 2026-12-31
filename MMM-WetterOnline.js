/* MagicMirror²
 * Module: MMM-WetterOnline
 *
 * By bog
 *
 */
Module.register("MMM-WetterOnline", {

	defaults: {
		useHeader: true,
		header: "",
		locale: null,
		city: "new-york",
		width: "400px",
		daysTrend: 4,
		updateIntervalMins: 5,
		userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/114.0.0.0 Safari/537.36",
		showSunHours: false,
		showUVIndex: false,
		showAirPressure: null,
		hideCurrentConditions: false
	},

	weatherData: {},

	getStyles() {
		return ["MMM-WetterOnline.css"];
	},

	getScripts() {
		return [];
	},

	requiresVersion: "2.2.0",

	start() {
		var self = this;
		var payload = { city: this.config.city, userAgent: this.config.userAgent };
		setInterval(function () {
			self.sendSocketNotification("WETTERONLINE_REFRESH", payload);
		}, this.config.updateIntervalMins * 60 * 1000);
		self.sendSocketNotification("WETTERONLINE_REFRESH", payload);
		self.sendSocketNotification("WETTERONLINE_CONFIG", this.config);
	},

	getDom() {
		var wrapper = document.createElement("div");
		wrapper.classList.add("small");

		if (Object.keys(this.weatherData).length > 0) {
			if (!this.isHideCurrentConditions()) {
				var currentWrapper = document.createElement("div");
				currentWrapper.classList.add("weather");
				currentWrapper.insertAdjacentHTML(
					"beforeend",
					`<span class="logo-container"><img src="${this.weatherData.symbolUrls.hourlies}${this.weatherData.hourlies[0].symbol}.svg" class="blacknwhite" width="64" /> <span class="current-temp">${this.weatherData.currentTemp}&deg;C</span></span>`
				);
				currentWrapper.insertAdjacentHTML("beforeend", "<br />");
				currentWrapper.insertAdjacentHTML("beforeend", this.weatherData.currConditions.symbol_text);
				currentWrapper.insertAdjacentHTML("beforeend", "<br />");
				currentWrapper.insertAdjacentHTML(
					"beforeend",
					`${this.weatherData.currConditions.wind_speed_text}, ${this.weatherData.currConditions.wind_speed_kmh}km/h`
				);

				wrapper.appendChild(currentWrapper);
			}

			if (parseInt(this.config.daysTrend) > 0) {
				if (!this.isHideCurrentConditions()) {
					wrapper.insertAdjacentHTML("beforeend", "<br />");
				}

				var ft = document.createElement("table");

				var headerHtml = "<tr>";
				for (let i = 0; i < this.weatherData.dailies.length && i < this.config.daysTrend; i++) {
					headerHtml += `<th class="trendcell">${this.weatherData.dailies[i].day_time_label.replace(/ - .*/, "").substring(0, 2)}</th>`;
				}
				ft.insertAdjacentHTML("beforeend", `${headerHtml}</tr>`);

				var dailyEntriesHtml = "<tr>";
				for (let i = 0; i < this.weatherData.dailies.length && i < this.config.daysTrend; i++) {
					dailyEntriesHtml += "<td class='trendcell'>";
					dailyEntriesHtml += `<img src="${this.weatherData.symbolUrls.dailies}${this.weatherData.dailies[i].symbol}.svg" class="blacknwhite" width="32" />`;
					dailyEntriesHtml += "<br />";
					if (this.config.showSunHours === true) {
						dailyEntriesHtml += `<span class="logo-container"><img class="legend-logo" src="${this.file("assets/sun-svgrepo-com.svg")}" /> ${this.weatherData.dailies[i].sunhours}</span>`;
						dailyEntriesHtml += "<br />";
					}
					// UV-Index anzeigen
					if (
						this.config.showUVIndex === true &&
						this.weatherData.dailies[i].uvIndex !== null &&
						this.weatherData.dailies[i].uvIndex !== undefined
					) {
						const uv = Number(this.weatherData.dailies[i].uvIndex);

						if (Number.isFinite(uv)) {
							let uvLevel = "low";

							if (uv >= 11) {
								uvLevel = "extreme";
							} else if (uv >= 8) {
								uvLevel = "very-high";
							} else if (uv >= 6) {
								uvLevel = "high";
							} else if (uv >= 3) {
								uvLevel = "moderate";
							}

							dailyEntriesHtml +=
								`<span class="logo-container"><img class="legend-logo" src="${this.file("assets/uv-index-alt-svgrepo-com.svg")}" /> <span class="uv-${uvLevel}">${uv}</span></span>`;
							dailyEntriesHtml += "<br />";
						}
					}
					dailyEntriesHtml += `<span class="temp-${this.weatherData.dailies[i].high} logo-container"><img class="legend-logo inverted" src="${this.file("assets/high-temperature.svg")}" /> ${this.weatherData.dailies[i].high}</span>`;
					dailyEntriesHtml += "<br />";
					dailyEntriesHtml += `<span class="temp-${this.weatherData.dailies[i].low} logo-container"><img class="legend-logo inverted" src="${this.file("assets/low-temperature.svg")}" />${this.weatherData.dailies[i].low}</span>`;
					dailyEntriesHtml += "<br />";
					if (
						this.config.showAirPressure === 'hpa' ||
						this.config.showAirPressure === 'inhg' ||
						this.config.showAirPressure === 'mmhg'
					) {
						dailyEntriesHtml += `<span class="logo-container">${this.weatherData.dailies[i].air_pressure[this.config.showAirPressure]}<span class="mmm-wetteronline-tiny-font">${this.config.showAirPressure}</span></span>`;
						dailyEntriesHtml += "<br />";
					}
					dailyEntriesHtml += `<span class="precipitation logo-container"><img class="legend-logo" src="${this.file("assets/umbrella.svg")}" /> ${this.weatherData.dailies[i].pop}%</span>`;
					dailyEntriesHtml += "</td>";
				}
				ft.insertAdjacentHTML("beforeend", `${dailyEntriesHtml}</tr>`);

				wrapper.appendChild(ft);
			}
		}
		return wrapper;
	},

	socketNotificationReceived(notification, payload) {
		if (notification === "WETTERONLINE_RESULTS") {
			this.weatherData = payload;
			this.updateDom();
		}
	},

	isHideCurrentConditions() {
		return this.config.hideCurrentConditions === true;
	}
});