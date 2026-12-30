/** Every state and union territory, with the short code used for its outline file. */
export const STATES = [
  ["ap", "Andhra Pradesh"], ["ar", "Arunachal Pradesh"], ["as", "Assam"], ["br", "Bihar"], ["cg", "Chhattisgarh"], ["ga", "Goa"], ["gj", "Gujarat"],
  ["hr", "Haryana"], ["hp", "Himachal Pradesh"], ["jh", "Jharkhand"], ["ka", "Karnataka"], ["kl", "Kerala"], ["mp", "Madhya Pradesh"], ["mh", "Maharashtra"],
  ["mn", "Manipur"], ["ml", "Meghalaya"], ["mz", "Mizoram"], ["nl", "Nagaland"], ["od", "Odisha"], ["pb", "Punjab"], ["rj", "Rajasthan"], ["sk", "Sikkim"],
  ["tn", "Tamil Nadu"], ["tg", "Telangana"], ["tr", "Tripura"], ["up", "Uttar Pradesh"], ["uk", "Uttarakhand"], ["wb", "West Bengal"],
  ["an", "Andaman and Nicobar Islands"], ["ch", "Chandigarh"], ["dn", "Dadra and Nagar Haveli and Daman and Diu"], ["dl", "Delhi"],
  ["jk", "Jammu and Kashmir"], ["la", "Ladakh"], ["ld", "Lakshadweep"], ["py", "Puducherry"],
].map(([code, name]) => ({ code, name }));
