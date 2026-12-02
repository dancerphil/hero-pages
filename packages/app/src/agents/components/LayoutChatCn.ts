export function cn(...classes: unknown[]): string {
    return classes
        .flat()
        .filter(Boolean)
        .join(' ')
        .trim();
}
