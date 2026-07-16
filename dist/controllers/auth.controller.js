import { AuthService } from '../services/auth.service';
import { z } from 'zod';
import { env } from '../config/env';
const steamCallbackSchema = z.object({
    steamid: z.string(),
    name: z.string().optional(),
});
const pendingSteamStates = new Map();
export class AuthController {
    authService;
    constructor(authService = new AuthService()) {
        this.authService = authService;
    }
    async steamStart(request, reply) {
        const state = Buffer.from(`${Date.now()}-${Math.random().toString(16).slice(2)}`).toString('base64url');
        pendingSteamStates.set(state, Date.now());
        const returnUrl = new URL(env.STEAM_RETURN_URL ?? `${env.PUBLIC_BASE_URL ?? 'http://localhost:3001'}/api/auth/steam/callback`);
        returnUrl.searchParams.set('state', state);
        const params = new URLSearchParams({
            'openid.ns': 'http://specs.openid.net/auth/2.0',
            'openid.mode': 'checkid_setup',
            'openid.return_to': returnUrl.toString(),
            'openid.realm': env.STEAM_REALM ?? env.PUBLIC_BASE_URL ?? 'http://localhost:3001',
            'openid.identity': 'http://specs.openid.net/auth/2.0/identifier_select',
            'openid.claimed_id': 'http://specs.openid.net/auth/2.0/identifier_select',
        });
        reply.redirect(String(`https://steamcommunity.com/openid/login?${params.toString()}`));
    }
    async steamCallback(request, reply) {
        const query = request.query;
        const state = query.state;
        if (state && pendingSteamStates.has(state)) {
            pendingSteamStates.delete(state);
        }
        const parsed = steamCallbackSchema.safeParse(query);
        if (!parsed.success && !query['openid.mode']) {
            reply.redirect(String(`${env.FRONTEND_URL}/?auth=error&message=${encodeURIComponent('Invalid Steam callback')}`));
            return;
        }
        const params = new URLSearchParams();
        Object.entries(query).forEach(([key, value]) => {
            if (value && key !== 'state') {
                params.append(key, value);
            }
        });
        params.set('openid.mode', 'check_authentication');
        const validationResponse = await fetch('https://steamcommunity.com/openid/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            body: params.toString(),
        });
        const validationBody = await validationResponse.text();
        const isValid = validationBody
            .split(/\r?\n/)
            .some((line) => line.trim().toLowerCase() === 'is_valid:true');
        if (!isValid) {
            reply.redirect(String(`${env.FRONTEND_URL}/?auth=error&message=${encodeURIComponent('Steam authentication failed')}`));
            return;
        }
        const identity = query['openid.identity'] ?? query['openid.claimed_id'];
        const steamId = identity?.match(/\/id\/(\d+)$|\/(\d+)$/)?.slice(1).find(Boolean) ?? query.steamid;
        if (!steamId) {
            reply.redirect(String(`${env.FRONTEND_URL}/?auth=error&message=${encodeURIComponent('Steam ID not found')}`));
            return;
        }
        const result = await this.authService.loginSteam({
            steamId,
            username: steamId,
            avatarUrl: null,
        });
        const redirectTarget = `${env.FRONTEND_URL}/?auth=success&token=${encodeURIComponent(result.token)}`;
        reply.redirect(String(redirectTarget));
    }
    async logout(request, reply) {
        const authHeader = request.headers.authorization;
        if (authHeader?.startsWith('Bearer ')) {
            await this.authService.logout(authHeader.slice(7));
        }
        reply.send({ ok: true });
    }
    async profile(request, reply) {
        const user = request.user;
        reply.send({ user });
    }
}
