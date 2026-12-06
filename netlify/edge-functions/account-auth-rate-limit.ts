export default function accountAuthRateLimit() {}

export const config = {
 method: 'POST',
 path: '/api/auth/*',
 rateLimit: {windowLimit: 12, windowSize: 60, aggregateBy: ['ip', 'domain']},
};
