export function formatDate(date: Date | string): string {
    // 'YYYY-MM-DD' sin hora se interpreta como UTC y en El Salvador mostraría el día anterior:
    // se le agrega la hora para que se lea como fecha local
    const isDateOnly = typeof date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(date);
    const d = typeof date === 'string' ? new Date(isDateOnly ? `${date}T00:00:00` : date) : date;
    const day = d.getDate().toString().padStart(2, '0');
    const month = (d.getMonth() + 1).toString().padStart(2, '0');
    const year = d.getFullYear();
    return `${day}/${month}/${year}`;
}