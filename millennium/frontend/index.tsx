import { ChromeDevToolsProtocol, definePlugin, Field, IconsModule } from 'millennium';

/**
 * Steam's login cookie holds the access token, and web pages can't read it. This part of
 * the plugin runs inside Steam itself, so it asks Steam's debugger for the cookie and hands
 * it to the store page script. Only the store page script is allowed to ask for it.
 * @ffi
 */
export async function getLoginCookie(): Promise<string> {
	const { cookies } = await ChromeDevToolsProtocol.send('Network.getCookies', {
		urls: ['https://store.steampowered.com/'],
	});
	return cookies.find((cookie: { name: string }) => cookie.name === 'steamLoginSecure')?.value ?? '';
}

function SettingsContent() {
	return (
		<Field
			label="How to use"
			description="Open your wishlist in the Store tab, then click Wishlist Cleaner at the bottom right."
		/>
	);
}

export default definePlugin(() => ({
	title: 'Steam Wishlist Cleaner',
	icon: <IconsModule.Settings />,
	content: <SettingsContent />,
}));
