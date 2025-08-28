
const WIB_OFFSET = 7 * 60 * 60 * 1000;

export const convertToWIB = (date: Date): Date => {
  const utc = date.getTime() + date.getTimezoneOffset() * 60000;
  return new Date(utc + WIB_OFFSET);
};

export const getCurrentWIBDate = (): Date => {
  return convertToWIB(new Date());
};

export const formatDateToYYYYMMDD = (date: Date): string => {
  const wibDate = convertToWIB(date);
  const year = wibDate.getFullYear();
  const month = (wibDate.getMonth() + 1).toString().padStart(2, '0');
  const day = wibDate.getDate().toString().padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export const formatToDDMMYYYY = (date: Date): string => {
    const d = convertToWIB(date);
    const day = d.getDate().toString().padStart(2, '0');
    const month = (d.getMonth() + 1).toString().padStart(2, '0');
    const year = d.getFullYear();
    return `${day}/${month}/${year}`;
};
