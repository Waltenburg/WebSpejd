import * as elements from 'typed-html';

/**
 * Create a 24-hour time string.
 *
 * Example: 13:37
 *
 * @param date the date to create the string from.
 * @returns the 24-hour time string.
 */
function twentyFourHourTimeString(date: Date): string {
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    const seconds = String(date.getSeconds()).padStart(2, '0');
    return `${hours}:${minutes}:${seconds}`;
}

function fullDateString(date: Date): string {
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const twentyFourHour = twentyFourHourTimeString(date);
    return `${day}/${month} ${twentyFourHour}`;
}

/**
 * Display time.
 *
 * @param date the time to display.
 * @returns the time as an html string.
 */
export function time(date?: Date): string {
    if(date === undefined) {
        return <time datetime="">-</time>;
    }

    const now = new Date();
    const isToday =
        date.getDate() === now.getDate()
        && date.getMonth() === now.getMonth()
        && date.getFullYear() === now.getFullYear();

    const timeString = isToday ? twentyFourHourTimeString(date) : fullDateString(date);
    const datetime = date.toISOString();

    return <time datetime={datetime}>{timeString}</time>;
}
