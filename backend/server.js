// LogixPay-API - API REST de liquidaciones (FinLogix Austral)
// Todas las credenciales llegan por variables de entorno (nunca en el codigo).
const express = require('express');
const {
  CognitoIdentityProviderClient,
  InitiateAuthCommand,
} = require('@aws-sdk/client-cognito-identity-provider');
const { CognitoJwtVerifier } = require('aws-jwt-verify');

const { COGNITO_USER_POOL_ID, COGNITO_CLIENT_ID, COGNITO_REGION } = process.env;
const PORT = 3000;

const app = express();
app.use(express.json());

const cognito = new CognitoIdentityProviderClient({ region: COGNITO_REGION });
const verifier =
  COGNITO_USER_POOL_ID && COGNITO_CLIENT_ID
    ? CognitoJwtVerifier.create({
        userPoolId: COGNITO_USER_POOL_ID,
        tokenUse: 'access',
        clientId: COGNITO_CLIENT_ID,
      })
    : null;

// Chequeo de salud para el balanceador
app.get('/health', (req, res) => res.status(200).json({ status: 'ok' }));

// Autenticacion contra Cognito
app.post('/api/v1/auth/login', async (req, res) => {
  const { username, password } = req.body || {};
  if (!username || !password) {
    return res.status(400).json({ error: 'Faltan usuario o contrasena' });
  }
  try {
    const out = await cognito.send(
      new InitiateAuthCommand({
        AuthFlow: 'USER_PASSWORD_AUTH',
        ClientId: COGNITO_CLIENT_ID,
        AuthParameters: { USERNAME: username, PASSWORD: password },
      })
    );
    if (!out.AuthenticationResult) {
      return res
        .status(403)
        .json({ error: 'Se requiere un paso adicional', challenge: out.ChallengeName });
    }
    return res.json({
      accessToken: out.AuthenticationResult.AccessToken,
      idToken: out.AuthenticationResult.IdToken,
      expiresIn: out.AuthenticationResult.ExpiresIn,
    });
  } catch (err) {
    return res.status(401).json({ error: 'Credenciales invalidas' });
  }
});

// Middleware: exige token valido de Cognito
async function requireAuth(req, res, next) {
  if (!verifier) return res.status(503).json({ error: 'Autenticacion no configurada' });
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return res.status(401).json({ error: 'Token requerido' });
  try {
    req.user = await verifier.verify(token);
    return next();
  } catch (err) {
    return res.status(401).json({ error: 'Token invalido o expirado' });
  }
}

// Consulta protegida (datos ficticios)
app.get('/api/v1/liquidaciones', requireAuth, (req, res) => {
  res.json([
    { id: 'LQ-1001', guia: 'GD-48213', transportista: 'Transportes Austral Ltda.', monto: 1250000, estado: 'PAGADA' },
    { id: 'LQ-1002', guia: 'GD-48377', transportista: 'Fletes del Sur SpA', monto: 830500, estado: 'PENDIENTE' },
    { id: 'LQ-1003', guia: 'GD-48410', transportista: 'Carga Lago Ranco', monto: 2104000, estado: 'EN REVISION' },
  ]);
});

app.listen(PORT, () => console.log('LogixPay-API escuchando en el puerto ' + PORT));
