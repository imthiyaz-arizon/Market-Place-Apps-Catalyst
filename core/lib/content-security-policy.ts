import builder from 'content-security-policy-builder';

const makeswiftEnabled = !!process.env.MAKESWIFT_SITE_API_KEY;

const makeswiftBaseUrl = process.env.MAKESWIFT_BASE_URL || 'https://app.makeswift.com';

// Explicit HTTPS origins only; preserve Makeswift access without a wildcard.
const additionalFrameAncestors = (process.env.ALLOWED_FRAME_ANCESTORS ?? '')
  .split(/[\s,]+/)
  .flatMap((value) => {
    try {
      const url = new URL(value);

      if (
        url.protocol !== 'https:' ||
        url.username ||
        url.password ||
        url.pathname !== '/' ||
        url.search ||
        url.hash
      ) {
        return [];
      }

      return [url.origin];
    } catch {
      return [];
    }
  });
const frameAncestors = [
  ...(makeswiftEnabled ? [makeswiftBaseUrl] : []),
  ...additionalFrameAncestors,
];

// customize the directives as needed
export const cspHeader = builder({
  directives: {
    baseUri: ['self'],
    frameAncestors: frameAncestors.length ? [...new Set(frameAncestors)] : ['none'],
    // formAction: ['self'],
    // defaultSrc: ['self'],
    // scriptSrc: ['self'],
    // styleSrc: ['self'],
    // imgSrc: ['self'],
    // connectSrc: ['self'],
    // fontSrc: ['self'],
    // objectSrc: ['none'],
    // mediaSrc: ['self'],
    // frameSrc: ['self'],
    // childSrc: ['self'],
    // manifestSrc: ['self'],
    // workerSrc: ['self'],
    // prefetchSrc: ['self'],
    // navigateTo: ['self'],
    // reportUri: ['none'],
  },
});
