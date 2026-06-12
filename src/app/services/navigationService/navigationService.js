import FuseUtils from '@fuse/utils/FuseUtils';
import axios from 'axios';
import storageService from '../storageService';

const DAY_CACHE_PREFIX = 'day_';
const API_CACHE_VERSION_KEY = 'hporvenir_webapi_cache_version';

function clearDayCacheIfApiChanged() {
	const currentApi = process.env.REACT_APP_WEBAPI || '';
	const cachedApi = localStorage.getItem(API_CACHE_VERSION_KEY);

	if (cachedApi === currentApi) {
		return;
	}

	Object.keys(localStorage)
		.filter(key => key.startsWith(DAY_CACHE_PREFIX))
		.forEach(key => localStorage.removeItem(key));

	localStorage.setItem(API_CACHE_VERSION_KEY, currentApi);
}

clearDayCacheIfApiChanged();

class NavigationService extends FuseUtils.EventEmitter {
	monthsMap = {
		0: 'Enero',
		1: 'Febrero',
		2: 'Marzo',
		3: 'Abril',
		4: 'Mayo',
		5: 'Junio',
		6: 'Julio',
		7: 'Agosto',
		8: 'Septiembre',
		9: 'Octubre',
		10: 'Noviembre',
		11: 'Diciembre'
	};

	daysMap = {
		0: 'Domingo',
		1: 'Lunes',
		2: 'Martes',
		3: 'Miercoles',
		4: 'Jueves',
		5: 'Viernes',
		6: 'Sabado'
	};

	daysStringMap = ['Domingo', 'Lunes', 'Martes', 'Miercoles', 'Jueves', 'Viernes', 'Sabado'];

	getMonthString = monthNumber => {
		return this.monthsMap[monthNumber];
	};

	getDayString = dayNumber => {
		return this.daysMap[dayNumber];
	};

	getDayNumber = day => {
		return this.daysStringMap.indexOf(day);
	};

	getWeekDays = () => this.daysStringMap;

	getStringDate = stringdate => {
		const year = stringdate.substring(0, 4);
		const month = stringdate.substring(4, 6);
		const day = stringdate.substring(6, 8);
		const currentDate = new Date(year, month - 1, day);

		const stringDateResult = `${this.getDayString(
			currentDate.getDay()
		)}, ${currentDate.getDate()} De ${this.getMonthString(currentDate.getMonth())} De ${currentDate.getFullYear()}`;

		return stringDateResult;
	};

	loadNavigationInfo = () => {
		if (storageService.getItem('navigationExclusionv2') === null) {
			return new Promise((resolve, reject) => {
				axios.get(`${process.env.REACT_APP_WEBAPI}navigation`).then(response => {
					storageService.setItem('navigationExclusionv2', response.data);
					resolve(response.data);
				});
			});
		}

		return new Promise((resolve, reject) => {
			resolve(JSON.parse(storageService.getItem('navigationExclusionv2')));
		});
	};

	buildNavigationYears = () => {
		return this.loadNavigationInfo().then(info => {
			const years = [];

			const startDate = new Date(
				`${info.startDate.substring(0, 4)}/${info.startDate.substring(4, 6)}/${info.startDate.substring(6, 8)}`
			);
			const endDate = new Date(
				`${info.endDate.substring(0, 4)}/${info.endDate.substring(4, 6)}/${info.endDate.substring(6, 8)}`
			);

			for (let i = startDate.getFullYear(); i <= endDate.getFullYear(); i += 1) {
				const year = { value: i };
				year.enable = info.missingDate[i] === undefined || Object.keys(info.missingDate[i]).length === 0;
				years.push(year);
			}

			return years;
		});
	};

	buildNavigationMonths = year => {
		return this.loadNavigationInfo().then(info => {
			const endDate = new Date(
				`${info.endDate.substring(0, 4)}/${info.endDate.substring(4, 6)}/${info.endDate.substring(6, 8)}`
			);

			let maxMonths = 12;
			if (endDate.getFullYear() === year) {
				maxMonths = endDate.getMonth() + 1;
			}

			const yearSelected = info.missingDate[year];
			const months = [];

			for (let i = 1; i <= maxMonths; i += 1) {
				const month = { value: i };
				month.enable =
					yearSelected === undefined ||
					yearSelected[i] === undefined ||
					Object.keys(yearSelected[i]).length > 0;
				month.name = this.monthsMap[i - 1];
				months.push(month);
			}

			return months;
		});
	};

	buildNavigationDays = (year, month) => {
		return this.loadNavigationInfo().then(info => {
			const yearSelected = info.missingDate[year];
			const monthSelected = yearSelected ? yearSelected[month] : undefined;
			const days = [];

			const currentDate = new Date(year, month - 1, 1);
			const nextMonth = new Date(new Date(year, month - 1, 1).setMonth(currentDate.getMonth() + 1));
			const lastDayCurrent = new Date(nextMonth.getFullYear(), nextMonth.getMonth(), 1);
			lastDayCurrent.setDate(lastDayCurrent.getDate() - 1);

			for (let i = 1; i <= lastDayCurrent.getDate(); i += 1) {
				const day = { value: i };

				day.enable = monthSelected === undefined || !monthSelected.find(element => element === i);
				day.name = this.daysMap[new Date(year, month - 1, i).getDay()];
				days.push(day);
			}

			return days;
		});
	};

	isShareKeyExpired = shareKey => {
		if (!shareKey) {
			return true;
		}

		const match = shareKey.match(/(?:\?|&)se=([^&]+)/i);
		if (!match) {
			return false;
		}

		const expiry = new Date(decodeURIComponent(match[1]));
		return !Number.isNaN(expiry.getTime()) && expiry <= new Date();
	};

	getShareKeyExpiry = shareKey => {
		if (!shareKey) {
			return null;
		}

		const match = shareKey.match(/(?:\?|&)se=([^&]+)/i);
		if (!match) {
			return null;
		}

		const expiry = new Date(decodeURIComponent(match[1]));
		return Number.isNaN(expiry.getTime()) ? null : expiry;
	};

	loadDay = (year, month, day, forceRefresh = false) => {
		const cacheKey = `day_${year}_${month}_${day}`;

		if (!forceRefresh) {
			const cached = localStorage.getItem(cacheKey);
			if (cached) {
				try {
					const data = JSON.parse(cached);
					if (!this.isShareKeyExpired(data.shareKey)) {
						return Promise.resolve(data);
					}
				} catch (error) {
					localStorage.removeItem(cacheKey);
				}
			}
		}

		return axios
			.get(`${process.env.REACT_APP_WEBAPI}navigation/day/${year}/${month}/${day}`)
			.then(response => {
				localStorage.setItem(cacheKey, JSON.stringify(response.data));
				return response.data;
			});
	};

	clearDayCache = (year, month, day) => {
		localStorage.removeItem(`day_${year}_${month}_${day}`);
	};

	loadPage = page => {
		return new Promise((resolve, reject) => {
			axios
				.get(`${process.env.REACT_APP_WEBAPI}navigation/file/${this.encodeFileName(page)}`, {
					headers: {
						'Content-Type': 'application/json'
					},
					responseType: 'arraybuffer'
				})
				.then(response => {
					resolve(response);
				});
		});
	};

	downloadPage = page => {
		return new Promise((resolve, reject) => {
			axios
				.get(`${process.env.REACT_APP_WEBAPI}navigation/file/${this.encodeFileName(page)}`, {
					responseType: 'blob',
					headers: {
						'Content-Type': 'application/pdf'
					}
				})
				.then(({ data }) => {
					const downloadUrl = window.URL.createObjectURL(new Blob([data]));
					const link = document.createElement('a');
					link.href = downloadUrl;
					link.setAttribute('download', page.replace('.tif', '.pdf')); // any other extension
					document.body.appendChild(link);
					link.click();
					link.remove();
				});
		});
	};

	contactRequest = contact => {
		return new Promise((resolve, reject) => {
			axios.post(`${process.env.REACT_APP_WEBAPI}mail`, contact).then(response => {
				resolve(response);
			});
		});
	};

	encodeFileName = page => {
		return page.split('/').join('@@');
	};
}

const instance = new NavigationService();

export default instance;
