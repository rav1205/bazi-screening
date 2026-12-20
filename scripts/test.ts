import { SolarTime } from 'tyme4ts';

const time = SolarTime.fromYmdHms(1986, 5, 29, 10, 30, 0);
console.log(time.getLunarHour().getEightChar().toString());