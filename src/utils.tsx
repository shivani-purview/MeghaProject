
export const formatQueryParam = (queryString: string[] | string | undefined) => {
    return Array.isArray(queryString) ? queryString[0] : queryString || '';
};