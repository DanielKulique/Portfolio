import type { APIRoute } from 'astro';
import { shareTargets } from '../../data/share';
import { createQrSvg } from '../../lib/qr';

export function getStaticPaths() {
  return [...shareTargets('pt-BR'), ...shareTargets('en')].map(
    ({ id, href }) => ({
      params: { target: id },
      props: { href },
    }),
  );
}

export const GET: APIRoute = ({ props }) =>
  new Response(createQrSvg(props.href), {
    headers: { 'Content-Type': 'image/svg+xml' },
  });
