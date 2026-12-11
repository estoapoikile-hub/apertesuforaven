This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Registro gremial

La ruta `/registro` recibe recensos y solicitudes de nuevo ingreso. Cada envío devuelve una referencia `APF-` que permite retomar el pago. La asociación puede buscar esa referencia en la tabla privada `public.solicitudes_registro` de Supabase. Allí se guardan el perfil, la copia del título y el estado del pago. Tesorería puede registrar `aprobado` o `rechazado` en `estado_pago` tras revisar el comprobante recibido por WhatsApp.

Al retomar la solicitud, la persona ve el resultado de esa revisión. Los datos para transferir se muestran únicamente mientras el pago está pendiente.

| Configuración del servidor | Uso |
| --- | --- |
| `SUPABASE_URL` y `SUPABASE_SECRET_KEY` | Acceso a la base dedicada. La integración de Vercel suministra estas variables. El esquema está en `supabase/migrations/`. |
| `PAGO_MOVIL_BANCO` | Código y nombre del banco receptor. |
| `PAGO_MOVIL_IDENTIFICACION` | Cédula o RIF del titular con su prefijo. |
| `PAGO_MOVIL_TELEFONO` | Teléfono venezolano afiliado a Pago Móvil. |
| `PAGO_WHATSAPP` | Número de revisión con código de país. Puede ser distinto al de Pago Móvil. |

El importe de USD 5 se convierte a bolívares según la fecha de Caracas. La consulta usa la fecha valor del BCV difundida por [BCV Today](https://bcv.today/api/). Si falta la cuenta receptora o no se puede verificar la cotización del día, la solicitud queda guardada con su referencia y el pago pendiente.

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

The site serves the variable Montserrat font locally through `next/font/local`.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
