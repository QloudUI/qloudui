var e = {
	format: "crackedui.theme",
	schemaVersion: 1,
	metadata: {
		id: "arena",
		name: "Arena",
		description: "An acid-green ring and arcs over a dark grid. Sharp and loud.",
		version: "1.0.0",
		author: "QloudUI"
	},
	compatibility: {
		minimumAppVersion: "0.1.0",
		minimumRuntimeVersion: "0.1.0",
		platforms: ["windows"]
	},
	designTokens: {
		color: {
			accent: "#b4ff39",
			background: "#05060a",
			surface: "#080a0e",
			text: "#f2f4f8"
		},
		typography: { ui: "tech" },
		radius: { md: 6 }
	},
	assets: [{
		id: "wall",
		kind: "image",
		file: "arena.jpg",
		sha256: "e97153d60298730189b2092ff4c899c5da2d70cab5702475cae9c1d70b113286",
		bytes: 81792
	}],
	displays: [{
		id: "main",
		match: "primary",
		wallpaper: {
			asset: "wall",
			fit: "cover"
		}
	}],
	components: [{
		id: "dock",
		type: "dock",
		display: "main",
		layer: "above-windows",
		frame: {
			anchor: "bottom-center",
			x: 0,
			y: -12,
			width: "auto",
			height: 72
		},
		style: {
			background: "{color.surface}",
			accent: "{color.accent}",
			radius: "{radius.md}"
		},
		props: {
			iconSize: 48,
			autoHide: !1,
			pinned: []
		}
	}, {
		id: "clock",
		type: "clock",
		display: "main",
		layer: "desktop",
		frame: {
			anchor: "top-left",
			x: 32,
			y: 32,
			width: 240,
			height: 96
		},
		style: {
			color: "{color.text}",
			font: "{typography.ui}"
		},
		props: {
			hour12: !1,
			showDate: !0
		}
	}]
}, t = {
	format: "crackedui.theme",
	schemaVersion: 3,
	metadata: {
		id: "catppuccin-mocha",
		name: "Catppuccin Mocha",
		description: "Soft pastels on a dark night sky.",
		version: "1.0.0",
		author: "QloudUI"
	},
	compatibility: {
		minimumAppVersion: "0.1.0",
		minimumRuntimeVersion: "0.1.0",
		platforms: ["windows"]
	},
	designTokens: {
		color: {
			accent: "#cba6f7",
			background: "#1e1e2e",
			surface: "#181825",
			text: "#cdd6f4",
			pink: "#f5c2e7",
			peach: "#fab387",
			blue: "#89b4fa",
			green: "#a6e3a1"
		},
		typography: { ui: "mono" },
		radius: {
			md: 14,
			pill: 12
		}
	},
	assets: [{
		id: "wall",
		kind: "image",
		file: "catppuccin-mocha.jpg",
		sha256: "6f43fc3239d085ec9dc72ab767e47d7410691993d2d2df76fb360c2576ca15a4",
		bytes: 234229
	}],
	displays: [{
		id: "main",
		match: "primary",
		wallpaper: {
			asset: "wall",
			fit: "cover"
		}
	}],
	components: [
		{
			id: "dock",
			type: "dock",
			display: "main",
			layer: "above-windows",
			frame: {
				anchor: "bottom-center",
				x: 0,
				y: -10,
				width: "auto",
				height: 64
			},
			style: {
				background: "{color.surface}",
				accent: "{color.accent}",
				radius: "{radius.md}"
			},
			props: {
				iconSize: 44,
				autoHide: !1,
				pinned: []
			}
		},
		{
			id: "clock",
			type: "clock",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-left",
				x: 32,
				y: 60,
				width: 240,
				height: 96
			},
			style: {
				color: "{color.text}",
				font: "{typography.ui}"
			},
			props: {
				hour12: !1,
				showDate: !0
			}
		},
		{
			id: "taskbar",
			type: "taskbar",
			display: "main",
			layer: "above-windows",
			frame: {
				anchor: "top-center",
				x: 0,
				y: 0,
				width: "auto",
				height: 36
			},
			style: {
				background: "{color.surface}",
				accent: "{color.accent}",
				text: "{color.text}",
				radius: "{radius.pill}"
			},
			props: {
				position: "top",
				height: 36,
				labels: !1,
				centered: !0,
				autoHide: !1,
				look: "pills"
			}
		},
		{
			id: "launcher",
			type: "launcher",
			display: "main",
			layer: "above-windows",
			frame: {
				anchor: "top-center",
				x: 0,
				y: 160,
				width: 620,
				height: "auto"
			},
			style: {
				background: "{color.surface}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				hotkey: "alt+space",
				width: 620,
				results: 7,
				webSearch: !1
			}
		},
		{
			id: "start",
			type: "start",
			display: "main",
			layer: "above-windows",
			frame: {
				anchor: "top-center",
				x: 0,
				y: 48,
				width: 600,
				height: 520
			},
			style: {
				background: "{color.surface}",
				accent: "{color.accent}",
				radius: "{radius.md}"
			},
			props: {
				columns: 5,
				showRecent: !0,
				pinned: []
			}
		},
		{
			id: "tray",
			type: "tray",
			display: "main",
			layer: "above-windows",
			frame: {
				anchor: "top-right",
				x: -12,
				y: 48,
				width: 360,
				height: "auto"
			},
			style: {
				background: "{color.surface}",
				accent: "{color.accent}",
				radius: "{radius.md}"
			},
			props: {
				toggles: [
					"wifi",
					"volume",
					"brightness",
					"night-light",
					"focus",
					"battery"
				],
				showMedia: !0
			}
		},
		{
			id: "calendar",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-left",
				x: 32,
				y: 172,
				width: 300,
				height: 200
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.blue}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "calendar",
				look: "detailed",
				weekStart: "monday"
			}
		},
		{
			id: "weather",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-left",
				x: 32,
				y: 388,
				width: 230,
				height: 86
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.peach}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "weather",
				look: "small",
				units: "c"
			}
		},
		{
			id: "music",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "bottom-right",
				x: -32,
				y: -96,
				width: 230,
				height: 86
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.pink}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "media",
				look: "small"
			}
		},
		{
			id: "battery",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "bottom-right",
				x: -32,
				y: -198,
				width: 230,
				height: 86
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.green}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "battery",
				look: "small"
			}
		}
	],
	windows: {
		border: "{color.accent}",
		corners: "round"
	},
	desktop: {
		corner: "bottom-left",
		iconSize: 44,
		spacingX: 18,
		spacingY: 14,
		label: "{color.text}",
		labelShadow: !0,
		tint: "{color.background}",
		tintStrength: 12
	},
	shortcuts: [
		{
			id: "studio",
			label: "Studio",
			target: {
				kind: "page",
				value: "studio"
			},
			col: 0,
			row: 0,
			enabled: !0
		},
		{
			id: "widgets",
			label: "Widgets",
			target: {
				kind: "page",
				value: "widgets"
			},
			col: 1,
			row: 0,
			enabled: !0
		},
		{
			id: "themes",
			label: "My themes",
			target: {
				kind: "page",
				value: "themes"
			},
			col: 2,
			row: 0,
			enabled: !0
		}
	]
}, n = {
	format: "crackedui.theme",
	schemaVersion: 1,
	metadata: {
		id: "cloud-nine",
		name: "Cloud Nine",
		description: "Pink clouds at dusk under a crescent moon. Soft and light.",
		version: "1.0.0",
		author: "QloudUI"
	},
	compatibility: {
		minimumAppVersion: "0.1.0",
		minimumRuntimeVersion: "0.1.0",
		platforms: ["windows"]
	},
	designTokens: {
		color: {
			accent: "#ec2f8a",
			background: "#f6eaf3",
			surface: "#fff7fb",
			text: "#3a2546"
		},
		typography: { ui: "rounded" },
		radius: { md: 20 }
	},
	assets: [{
		id: "wall",
		kind: "image",
		file: "cloud-nine.jpg",
		sha256: "98dd8b4a3201e5ef7eb8a75c960259292acea0d637f8f4dc306d72b707a4528a",
		bytes: 38436
	}],
	displays: [{
		id: "main",
		match: "primary",
		wallpaper: {
			asset: "wall",
			fit: "cover"
		}
	}],
	components: [{
		id: "dock",
		type: "dock",
		display: "main",
		layer: "above-windows",
		frame: {
			anchor: "bottom-center",
			x: 0,
			y: -12,
			width: "auto",
			height: 72
		},
		style: {
			background: "{color.surface}",
			accent: "{color.accent}",
			radius: "{radius.md}"
		},
		props: {
			iconSize: 48,
			autoHide: !1,
			pinned: []
		}
	}, {
		id: "clock",
		type: "clock",
		display: "main",
		layer: "desktop",
		frame: {
			anchor: "top-left",
			x: 32,
			y: 32,
			width: 240,
			height: 96
		},
		style: {
			color: "{color.text}",
			font: "{typography.ui}"
		},
		props: {
			hour12: !1,
			showDate: !0
		}
	}]
}, r = {
	format: "crackedui.theme",
	schemaVersion: 7,
	metadata: {
		id: "cumulus",
		name: "Cumulus",
		description: "One tall cloud over a sea of clouds. Bright, open and calm.",
		version: "1.0.0",
		author: "QloudUI"
	},
	compatibility: {
		minimumAppVersion: "0.1.0",
		minimumRuntimeVersion: "0.1.0",
		platforms: ["windows", "macos"]
	},
	designTokens: {
		color: {
			accent: "#2f639f",
			background: "#92a9c5",
			surface: "#f6f5f4",
			text: "#131f33",
			sky: "#2f639f",
			dusk: "#8a5a3c"
		},
		typography: { ui: "geometric" },
		radius: {
			md: 14,
			bar: 0
		}
	},
	assets: [{
		id: "wall",
		kind: "image",
		file: "cumulus.jpg",
		sha256: "d9fb3d0b47359b0df915953855e86093f870bf5b72a6def7804835da2def134c",
		bytes: 633641
	}],
	displays: [{
		id: "main",
		match: "primary",
		wallpaper: {
			asset: "wall",
			fit: "cover"
		}
	}],
	components: [
		{
			id: "dock",
			type: "dock",
			display: "main",
			layer: "above-windows",
			frame: {
				anchor: "bottom-center",
				x: 0,
				y: -12,
				width: "auto",
				height: 66
			},
			style: {
				background: "{color.surface}",
				accent: "{color.accent}",
				radius: "{radius.md}"
			},
			props: {
				iconSize: 46,
				autoHide: !1,
				pinned: [],
				magnify: 130
			}
		},
		{
			id: "clock",
			type: "clock",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-left",
				x: 40,
				y: 64,
				width: 300,
				height: 120
			},
			style: {
				color: "{color.text}",
				font: "{typography.ui}"
			},
			props: {
				hour12: !1,
				showDate: !0
			}
		},
		{
			id: "taskbar",
			type: "taskbar",
			display: "main",
			layer: "above-windows",
			frame: {
				anchor: "top-center",
				x: 0,
				y: 0,
				width: "auto",
				height: 36
			},
			style: {
				background: "{color.surface}",
				accent: "{color.accent}",
				radius: "{radius.bar}",
				text: "{color.text}"
			},
			props: {
				position: "top",
				height: 36,
				labels: !1,
				centered: !1,
				autoHide: !1
			}
		},
		{
			id: "launcher",
			type: "launcher",
			display: "main",
			layer: "above-windows",
			frame: {
				anchor: "top-center",
				x: 0,
				y: 170,
				width: 620,
				height: "auto"
			},
			style: {
				background: "{color.surface}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				hotkey: "alt+space",
				width: 620,
				results: 7,
				webSearch: !1
			}
		},
		{
			id: "start",
			type: "start",
			display: "main",
			layer: "above-windows",
			frame: {
				anchor: "top-left",
				x: 12,
				y: 48,
				width: 600,
				height: 520
			},
			style: {
				background: "{color.surface}",
				accent: "{color.accent}",
				radius: "{radius.md}"
			},
			props: {
				columns: 5,
				showRecent: !0,
				pinned: []
			}
		},
		{
			id: "tray",
			type: "tray",
			display: "main",
			layer: "above-windows",
			frame: {
				anchor: "top-right",
				x: -12,
				y: 48,
				width: 360,
				height: "auto"
			},
			style: {
				background: "{color.surface}",
				accent: "{color.accent}",
				radius: "{radius.md}"
			},
			props: {
				toggles: [
					"wifi",
					"bluetooth",
					"volume",
					"brightness",
					"night-light",
					"focus",
					"battery",
					"power"
				],
				showMedia: !0
			}
		},
		{
			id: "notifications",
			type: "notifications",
			display: "main",
			layer: "above-windows",
			frame: {
				anchor: "top-right",
				x: -12,
				y: 48,
				width: 360,
				height: "auto"
			},
			style: {
				background: "{color.surface}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				text: "{color.text}"
			},
			props: { showCalendar: !0 }
		},
		{
			id: "weather",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-left",
				x: 40,
				y: 200,
				width: 230,
				height: 86
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.sky}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "weather",
				look: "small",
				units: "c"
			}
		},
		{
			id: "calendar",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-left",
				x: 40,
				y: 302,
				width: 280,
				height: 190
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.sky}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "calendar",
				look: "detailed",
				weekStart: "monday"
			}
		},
		{
			id: "music",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "bottom-right",
				x: -40,
				y: -104,
				width: 230,
				height: 86
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.dusk}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "media",
				look: "small"
			}
		}
	],
	windows: {
		border: "{color.accent}",
		corners: "round"
	},
	desktop: {
		corner: "bottom-left",
		iconSize: 46,
		spacingX: 18,
		spacingY: 14,
		label: "{color.text}",
		labelShadow: !1,
		tint: "{color.background}",
		tintStrength: 0
	},
	shortcuts: [
		{
			id: "studio",
			label: "Studio",
			target: {
				kind: "page",
				value: "studio"
			},
			col: 0,
			row: 0,
			enabled: !0
		},
		{
			id: "widgets",
			label: "Widgets",
			target: {
				kind: "page",
				value: "widgets"
			},
			col: 1,
			row: 0,
			enabled: !0
		},
		{
			id: "themes",
			label: "My themes",
			target: {
				kind: "page",
				value: "themes"
			},
			col: 2,
			row: 0,
			enabled: !0
		}
	],
	system: {
		appearance: {
			windows: "light",
			apps: "light"
		},
		accent: "{color.accent}",
		lockScreen: "wall"
	}
}, i = {
	format: "crackedui.theme",
	schemaVersion: 1,
	metadata: {
		id: "ink-paper",
		name: "Ink & Paper",
		description: "Ink-brush mountains on pale paper. Bright and quiet.",
		version: "1.0.0",
		author: "QloudUI"
	},
	compatibility: {
		minimumAppVersion: "0.1.0",
		minimumRuntimeVersion: "0.1.0",
		platforms: ["windows"]
	},
	designTokens: {
		color: {
			accent: "#d9473a",
			background: "#f3f1ec",
			surface: "#fbfaf7",
			text: "#1c1c1e"
		},
		typography: { ui: "serif" },
		radius: { md: 10 }
	},
	assets: [{
		id: "wall",
		kind: "image",
		file: "ink-paper.jpg",
		sha256: "f701390e868177e9cc9fcef6aa3342e5cebc11207fc6cefa4b609e1b0a7645ca",
		bytes: 67870
	}],
	displays: [{
		id: "main",
		match: "primary",
		wallpaper: {
			asset: "wall",
			fit: "cover"
		}
	}],
	components: [{
		id: "dock",
		type: "dock",
		display: "main",
		layer: "above-windows",
		frame: {
			anchor: "bottom-center",
			x: 0,
			y: -12,
			width: "auto",
			height: 72
		},
		style: {
			background: "{color.surface}",
			accent: "{color.accent}",
			radius: "{radius.md}"
		},
		props: {
			iconSize: 48,
			autoHide: !1,
			pinned: []
		}
	}, {
		id: "clock",
		type: "clock",
		display: "main",
		layer: "desktop",
		frame: {
			anchor: "center",
			x: 0,
			y: 0,
			width: 480,
			height: 200
		},
		style: {
			color: "{color.text}",
			font: "{typography.ui}"
		},
		props: {
			hour12: !1,
			showDate: !0
		}
	}]
}, a = {
	format: "crackedui.theme",
	schemaVersion: 1,
	metadata: {
		id: "lofi-room",
		name: "Lo-fi Room",
		description: "A sunlit room with plants and a record player. Warm and slow.",
		version: "1.0.0",
		author: "QloudUI"
	},
	compatibility: {
		minimumAppVersion: "0.1.0",
		minimumRuntimeVersion: "0.1.0",
		platforms: ["windows"]
	},
	designTokens: {
		color: {
			accent: "#ffb35c",
			background: "#1a100b",
			surface: "#1f140d",
			text: "#f2f4f8"
		},
		typography: { ui: "system" },
		radius: { md: 16 }
	},
	assets: [{
		id: "wall",
		kind: "image",
		file: "lofi-room.jpg",
		sha256: "857d3b00096988ff61f75f6955730ec5b96ee46b682f060ecd01e5b936f4184c",
		bytes: 179045
	}],
	displays: [{
		id: "main",
		match: "primary",
		wallpaper: {
			asset: "wall",
			fit: "cover"
		}
	}],
	components: [{
		id: "dock",
		type: "dock",
		display: "main",
		layer: "above-windows",
		frame: {
			anchor: "bottom-center",
			x: 0,
			y: -12,
			width: "auto",
			height: 72
		},
		style: {
			background: "{color.surface}",
			accent: "{color.accent}",
			radius: "{radius.md}"
		},
		props: {
			iconSize: 48,
			autoHide: !1,
			pinned: []
		}
	}, {
		id: "clock",
		type: "clock",
		display: "main",
		layer: "desktop",
		frame: {
			anchor: "bottom-right",
			x: -32,
			y: -120,
			width: 240,
			height: 96
		},
		style: {
			color: "{color.text}",
			font: "{typography.ui}"
		},
		props: {
			hour12: !1,
			showDate: !0
		}
	}]
}, o = {
	format: "crackedui.theme",
	schemaVersion: 1,
	metadata: {
		id: "midnight-city",
		name: "Midnight City",
		description: "Rain-soaked rooftops lit by cyan and magenta neon. Dark and busy.",
		version: "1.0.0",
		author: "QloudUI"
	},
	compatibility: {
		minimumAppVersion: "0.1.0",
		minimumRuntimeVersion: "0.1.0",
		platforms: ["windows"]
	},
	designTokens: {
		color: {
			accent: "#5cd2ff",
			background: "#070b14",
			surface: "#0b111d",
			text: "#f2f4f8"
		},
		typography: { ui: "system" },
		radius: { md: 14 }
	},
	assets: [{
		id: "wall",
		kind: "image",
		file: "midnight-city.jpg",
		sha256: "048463237f78a72bf78096d58c0794e2b100234652d43ddf511b9231de806736",
		bytes: 219253
	}],
	displays: [{
		id: "main",
		match: "primary",
		wallpaper: {
			asset: "wall",
			fit: "cover"
		}
	}],
	components: [{
		id: "dock",
		type: "dock",
		display: "main",
		layer: "above-windows",
		frame: {
			anchor: "bottom-center",
			x: 0,
			y: -12,
			width: "auto",
			height: 72
		},
		style: {
			background: "{color.surface}",
			accent: "{color.accent}",
			radius: "{radius.md}"
		},
		props: {
			iconSize: 48,
			autoHide: !1,
			pinned: []
		}
	}, {
		id: "clock",
		type: "clock",
		display: "main",
		layer: "desktop",
		frame: {
			anchor: "top-right",
			x: -32,
			y: 32,
			width: 240,
			height: 96
		},
		style: {
			color: "{color.text}",
			font: "{typography.ui}"
		},
		props: {
			hour12: !1,
			showDate: !0
		}
	}]
}, s = {
	format: "crackedui.theme",
	schemaVersion: 1,
	metadata: {
		id: "study-os",
		name: "Study OS",
		description: "Green northern lights over still water. Dark and calm.",
		version: "1.0.0",
		author: "QloudUI"
	},
	compatibility: {
		minimumAppVersion: "0.1.0",
		minimumRuntimeVersion: "0.1.0",
		platforms: ["windows"]
	},
	designTokens: {
		color: {
			accent: "#ffb38a",
			background: "#060a16",
			surface: "#0b1020",
			text: "#f2f4f8"
		},
		typography: { ui: "system" },
		radius: { md: 16 }
	},
	assets: [{
		id: "wall",
		kind: "image",
		file: "study-os.jpg",
		sha256: "3244fcca08fbffda4eab0796b72a79dd1e978cc851982ea62d5ac2a4a08b48c2",
		bytes: 63676
	}],
	displays: [{
		id: "main",
		match: "primary",
		wallpaper: {
			asset: "wall",
			fit: "cover"
		}
	}],
	components: [{
		id: "dock",
		type: "dock",
		display: "main",
		layer: "above-windows",
		frame: {
			anchor: "bottom-center",
			x: 0,
			y: -12,
			width: "auto",
			height: 72
		},
		style: {
			background: "{color.surface}",
			accent: "{color.accent}",
			radius: "{radius.md}"
		},
		props: {
			iconSize: 48,
			autoHide: !1,
			pinned: []
		}
	}, {
		id: "clock",
		type: "clock",
		display: "main",
		layer: "desktop",
		frame: {
			anchor: "top-right",
			x: -32,
			y: 32,
			width: 240,
			height: 96
		},
		style: {
			color: "{color.text}",
			font: "{typography.ui}"
		},
		props: {
			hour12: !1,
			showDate: !0
		}
	}]
}, c = {
	format: "crackedui.theme",
	schemaVersion: 6,
	metadata: {
		id: "aero-dream",
		name: "Aero Dream",
		description: "Turquoise sea, white wind turbines and glass bubbles in the sun, in the glossy style of the early 2000s.",
		version: "1.0.0",
		author: "QloudUI"
	},
	compatibility: {
		minimumAppVersion: "0.1.0",
		minimumRuntimeVersion: "0.1.0",
		platforms: ["windows"]
	},
	designTokens: {
		color: {
			accent: "#1fa6e0",
			background: "#0b3d73",
			surface: "#0f4f8f",
			text: "#ffffff"
		},
		typography: { ui: "display" },
		radius: { md: 14 }
	},
	assets: [{
		id: "wall",
		kind: "image",
		file: "aero-dream.jpg",
		sha256: "d09be6319fbfc0a7c4e42e523cb694c20d86bd878c76215fa37ad8e75cfb4ae2",
		bytes: 144604
	}],
	displays: [{
		id: "main",
		match: "primary",
		wallpaper: {
			asset: "wall",
			fit: "cover"
		}
	}],
	components: [{
		id: "dock",
		type: "dock",
		display: "main",
		layer: "above-windows",
		frame: {
			anchor: "bottom-center",
			x: 0,
			y: -12,
			width: "auto",
			height: 72
		},
		style: {
			background: "{color.surface}",
			accent: "{color.accent}",
			radius: "{radius.md}"
		},
		props: {
			iconSize: 48,
			autoHide: !1,
			pinned: [],
			magnify: 160
		}
	}, {
		id: "clock",
		type: "clock",
		display: "main",
		layer: "desktop",
		frame: {
			anchor: "top-left",
			x: 48,
			y: 24,
			width: 240,
			height: 96
		},
		style: {
			color: "{color.text}",
			font: "{typography.ui}"
		},
		props: {
			hour12: !1,
			showDate: !0,
			face: "digital"
		}
	}]
}, l = {
	format: "crackedui.theme",
	schemaVersion: 6,
	metadata: {
		id: "attic-rain",
		name: "Attic Rain",
		description: "A painted attic studio on a rainy night, the desk lamp on and a ginger cat asleep by the window.",
		version: "1.0.0",
		author: "QloudUI"
	},
	compatibility: {
		minimumAppVersion: "0.1.0",
		minimumRuntimeVersion: "0.1.0",
		platforms: ["windows"]
	},
	designTokens: {
		color: {
			accent: "#ffb066",
			background: "#1b1420",
			surface: "#2a2030",
			text: "#fff1e2"
		},
		typography: { ui: "rounded" },
		radius: { md: 14 }
	},
	assets: [{
		id: "wall",
		kind: "image",
		file: "attic-rain.jpg",
		sha256: "06886d8b0e0b4424c5a58c26306717fe3c8713ed04b152f2527a4c212d80f18c",
		bytes: 207942
	}],
	displays: [{
		id: "main",
		match: "primary",
		wallpaper: {
			asset: "wall",
			fit: "cover"
		}
	}],
	components: [{
		id: "dock",
		type: "dock",
		display: "main",
		layer: "above-windows",
		frame: {
			anchor: "bottom-center",
			x: 0,
			y: -12,
			width: "auto",
			height: 72
		},
		style: {
			background: "{color.surface}",
			accent: "{color.accent}",
			radius: "{radius.md}"
		},
		props: {
			iconSize: 48,
			autoHide: !1,
			pinned: [],
			magnify: 140
		}
	}, {
		id: "clock",
		type: "clock",
		display: "main",
		layer: "desktop",
		frame: {
			anchor: "top-center",
			x: 120,
			y: 56,
			width: 240,
			height: 96
		},
		style: {
			color: "{color.text}",
			font: "{typography.ui}"
		},
		props: {
			hour12: !1,
			showDate: !0,
			face: "stacked"
		}
	}]
}, u = {
	format: "crackedui.theme",
	schemaVersion: 6,
	metadata: {
		id: "aura-glow",
		name: "Aura Glow",
		description: "A coral and violet glow rising from the bottom of a black screen, with fine film grain.",
		version: "1.0.0",
		author: "QloudUI"
	},
	compatibility: {
		minimumAppVersion: "0.1.0",
		minimumRuntimeVersion: "0.1.0",
		platforms: ["windows"]
	},
	designTokens: {
		color: {
			accent: "#ff6a7a",
			background: "#08070f",
			surface: "#1a0f24",
			text: "#fbeaf3"
		},
		typography: { ui: "modern" },
		radius: { md: 14 }
	},
	assets: [{
		id: "wall",
		kind: "image",
		file: "aura-glow.jpg",
		sha256: "3c18ebd4fbbc1784ab83f9fd2634c23143a21567e7bfd7f1d14df9dab57f7960",
		bytes: 27278
	}],
	displays: [{
		id: "main",
		match: "primary",
		wallpaper: {
			asset: "wall",
			fit: "cover"
		}
	}],
	components: [{
		id: "dock",
		type: "dock",
		display: "main",
		layer: "above-windows",
		frame: {
			anchor: "bottom-center",
			x: 0,
			y: -12,
			width: "auto",
			height: 72
		},
		style: {
			background: "{color.surface}",
			accent: "{color.accent}",
			radius: "{radius.md}"
		},
		props: {
			iconSize: 48,
			autoHide: !1,
			pinned: [],
			magnify: 150
		}
	}, {
		id: "clock",
		type: "clock",
		display: "main",
		layer: "desktop",
		frame: {
			anchor: "top-left",
			x: 48,
			y: 48,
			width: 240,
			height: 96
		},
		style: {
			color: "{color.text}",
			font: "{typography.ui}"
		},
		props: {
			hour12: !1,
			showDate: !0,
			face: "ring"
		}
	}]
}, d = {
	format: "crackedui.theme",
	schemaVersion: 6,
	metadata: {
		id: "desk-grid",
		name: "Desk Grid",
		description: "A graphite mat split into five soft panels with an amber edge, one place for each widget.",
		version: "1.0.0",
		author: "QloudUI"
	},
	compatibility: {
		minimumAppVersion: "0.1.0",
		minimumRuntimeVersion: "0.1.0",
		platforms: ["windows"]
	},
	designTokens: {
		color: {
			accent: "#d9935a",
			background: "#1c1d20",
			surface: "#2b2c30",
			text: "#f1ede7"
		},
		typography: { ui: "condensed" },
		radius: { md: 14 }
	},
	assets: [{
		id: "wall",
		kind: "image",
		file: "desk-grid.jpg",
		sha256: "57e3184211349ff35d1c5f55e1303953b55dd047e2512db8ec6cd516c6b44516",
		bytes: 92531
	}],
	displays: [{
		id: "main",
		match: "primary",
		wallpaper: {
			asset: "wall",
			fit: "cover"
		}
	}],
	components: [{
		id: "dock",
		type: "dock",
		display: "main",
		layer: "above-windows",
		frame: {
			anchor: "bottom-center",
			x: 0,
			y: -12,
			width: "auto",
			height: 72
		},
		style: {
			background: "{color.surface}",
			accent: "{color.accent}",
			radius: "{radius.md}"
		},
		props: {
			iconSize: 48,
			autoHide: !1,
			pinned: [],
			magnify: 140
		}
	}, {
		id: "clock",
		type: "clock",
		display: "main",
		layer: "desktop",
		frame: {
			anchor: "top-left",
			x: 96,
			y: 88,
			width: 240,
			height: 96
		},
		style: {
			color: "{color.text}",
			font: "{typography.ui}"
		},
		props: {
			hour12: !1,
			showDate: !0,
			face: "stacked"
		}
	}]
}, f = {
	format: "crackedui.theme",
	schemaVersion: 6,
	metadata: {
		id: "dune-hour",
		name: "Dune Hour",
		description: "Sahara dunes at golden hour, long shadows and warm amber light. Slow and calm.",
		version: "1.0.0",
		author: "QloudUI"
	},
	compatibility: {
		minimumAppVersion: "0.1.0",
		minimumRuntimeVersion: "0.1.0",
		platforms: ["windows"]
	},
	designTokens: {
		color: {
			accent: "#f0a35e",
			background: "#1c130c",
			surface: "#2a1c12",
			text: "#fff4e8"
		},
		typography: { ui: "geometric" },
		radius: { md: 14 }
	},
	assets: [{
		id: "wall",
		kind: "image",
		file: "dune-hour.jpg",
		sha256: "52c069e17839a00c081c3e15410624a09297e4c0c377aada85449bf5671e40d3",
		bytes: 119608
	}],
	displays: [{
		id: "main",
		match: "primary",
		wallpaper: {
			asset: "wall",
			fit: "cover"
		}
	}],
	components: [{
		id: "dock",
		type: "dock",
		display: "main",
		layer: "above-windows",
		frame: {
			anchor: "bottom-center",
			x: 0,
			y: -12,
			width: "auto",
			height: 72
		},
		style: {
			background: "{color.surface}",
			accent: "{color.accent}",
			radius: "{radius.md}"
		},
		props: {
			iconSize: 48,
			autoHide: !1,
			pinned: [],
			magnify: 140
		}
	}, {
		id: "clock",
		type: "clock",
		display: "main",
		layer: "desktop",
		frame: {
			anchor: "top-left",
			x: 32,
			y: 32,
			width: 240,
			height: 96
		},
		style: {
			color: "{color.text}",
			font: "{typography.ui}"
		},
		props: {
			hour12: !1,
			showDate: !0,
			face: "stacked"
		}
	}]
}, p = {
	format: "crackedui.theme",
	schemaVersion: 3,
	metadata: {
		id: "glasshouse",
		name: "Glasshouse",
		description: "A Victorian palm house in morning mist, tree ferns under white ironwork.",
		version: "1.0.0",
		author: "QloudUI"
	},
	compatibility: {
		minimumAppVersion: "0.1.0",
		minimumRuntimeVersion: "0.1.0",
		platforms: ["windows"]
	},
	designTokens: {
		color: {
			accent: "#9ad48a",
			background: "#0d1a10",
			surface: "#16261a",
			text: "#f3f7ee"
		},
		typography: { ui: "modern" },
		radius: { md: 14 }
	},
	assets: [{
		id: "wall",
		kind: "image",
		file: "glasshouse.jpg",
		sha256: "b1a9a83b87dbe343c5c3db03a13ae805c0842096ebffce11f14de959845c963f",
		bytes: 283209
	}],
	displays: [{
		id: "main",
		match: "primary",
		wallpaper: {
			asset: "wall",
			fit: "cover"
		}
	}],
	components: [{
		id: "dock",
		type: "dock",
		display: "main",
		layer: "above-windows",
		frame: {
			anchor: "bottom-center",
			x: 0,
			y: -12,
			width: "auto",
			height: 72
		},
		style: {
			background: "{color.surface}",
			accent: "{color.accent}",
			radius: "{radius.md}"
		},
		props: {
			iconSize: 48,
			autoHide: !1,
			pinned: []
		}
	}, {
		id: "clock",
		type: "clock",
		display: "main",
		layer: "desktop",
		frame: {
			anchor: "top-right",
			x: -32,
			y: 32,
			width: 240,
			height: 96
		},
		style: {
			color: "{color.text}",
			font: "{typography.ui}"
		},
		props: {
			hour12: !1,
			showDate: !0
		}
	}]
}, m = {
	format: "crackedui.theme",
	schemaVersion: 6,
	metadata: {
		id: "ice-cave",
		name: "Ice Cave",
		description: "Inside a blue glacier cave, daylight at the far end. Cold, clear and quiet.",
		version: "1.0.0",
		author: "QloudUI"
	},
	compatibility: {
		minimumAppVersion: "0.1.0",
		minimumRuntimeVersion: "0.1.0",
		platforms: ["windows"]
	},
	designTokens: {
		color: {
			accent: "#8fdcff",
			background: "#04121c",
			surface: "#0a2030",
			text: "#eefaff"
		},
		typography: { ui: "rounded" },
		radius: { md: 14 }
	},
	assets: [{
		id: "wall",
		kind: "image",
		file: "ice-cave.jpg",
		sha256: "7d00fc36409b3fa1059854f741a31af8cf1cafd7e0c60228888471c6e58e731f",
		bytes: 170715
	}],
	displays: [{
		id: "main",
		match: "primary",
		wallpaper: {
			asset: "wall",
			fit: "cover"
		}
	}],
	components: [{
		id: "dock",
		type: "dock",
		display: "main",
		layer: "above-windows",
		frame: {
			anchor: "bottom-center",
			x: 0,
			y: -12,
			width: "auto",
			height: 72
		},
		style: {
			background: "{color.surface}",
			accent: "{color.accent}",
			radius: "{radius.md}"
		},
		props: {
			iconSize: 48,
			autoHide: !1,
			pinned: [],
			magnify: 130
		}
	}, {
		id: "clock",
		type: "clock",
		display: "main",
		layer: "desktop",
		frame: {
			anchor: "top-right",
			x: -32,
			y: 32,
			width: 240,
			height: 96
		},
		style: {
			color: "{color.text}",
			font: "{typography.ui}"
		},
		props: {
			hour12: !1,
			showDate: !0,
			face: "ring"
		}
	}]
}, h = {
	format: "crackedui.theme",
	schemaVersion: 6,
	metadata: {
		id: "kyoto-rain",
		name: "Kyoto Rain",
		description: "A wet stone lane in old Kyoto at dusk, paper lanterns glowing on both sides.",
		version: "1.0.0",
		author: "QloudUI"
	},
	compatibility: {
		minimumAppVersion: "0.1.0",
		minimumRuntimeVersion: "0.1.0",
		platforms: ["windows"]
	},
	designTokens: {
		color: {
			accent: "#ffb35a",
			background: "#0b1018",
			surface: "#141b26",
			text: "#f4efe6"
		},
		typography: { ui: "serif" },
		radius: { md: 14 }
	},
	assets: [{
		id: "wall",
		kind: "image",
		file: "kyoto-rain.jpg",
		sha256: "63e152053c8f09d76699d93a9db304ade96f7bf0cfec5bd09969dd8338ab9cd9",
		bytes: 191299
	}],
	displays: [{
		id: "main",
		match: "primary",
		wallpaper: {
			asset: "wall",
			fit: "cover"
		}
	}],
	components: [{
		id: "dock",
		type: "dock",
		display: "main",
		layer: "above-windows",
		frame: {
			anchor: "bottom-center",
			x: 0,
			y: -12,
			width: "auto",
			height: 72
		},
		style: {
			background: "{color.surface}",
			accent: "{color.accent}",
			radius: "{radius.md}"
		},
		props: {
			iconSize: 48,
			autoHide: !1,
			pinned: []
		}
	}, {
		id: "clock",
		type: "clock",
		display: "main",
		layer: "desktop",
		frame: {
			anchor: "top-right",
			x: -32,
			y: 32,
			width: 240,
			height: 96
		},
		style: {
			color: "{color.text}",
			font: "{typography.ui}"
		},
		props: {
			hour12: !1,
			showDate: !0,
			face: "analog"
		}
	}]
}, g = {
	format: "crackedui.theme",
	schemaVersion: 6,
	metadata: {
		id: "liquid-chrome",
		name: "Liquid Chrome",
		description: "A web of molten silver over pure black, with a faint rainbow where the light hits it.",
		version: "1.0.0",
		author: "QloudUI"
	},
	compatibility: {
		minimumAppVersion: "0.1.0",
		minimumRuntimeVersion: "0.1.0",
		platforms: ["windows"]
	},
	designTokens: {
		color: {
			accent: "#c9d3e0",
			background: "#000000",
			surface: "#121418",
			text: "#f2f4f7"
		},
		typography: { ui: "tech" },
		radius: { md: 14 }
	},
	assets: [{
		id: "wall",
		kind: "image",
		file: "liquid-chrome.jpg",
		sha256: "64b00892cbeb401c07c012e157e8dd9802a2087b07d297adeacd2b7a7f6d96f2",
		bytes: 112557
	}],
	displays: [{
		id: "main",
		match: "primary",
		wallpaper: {
			asset: "wall",
			fit: "cover"
		}
	}],
	components: [{
		id: "dock",
		type: "dock",
		display: "main",
		layer: "above-windows",
		frame: {
			anchor: "bottom-center",
			x: 0,
			y: -12,
			width: "auto",
			height: 72
		},
		style: {
			background: "{color.surface}",
			accent: "{color.accent}",
			radius: "{radius.md}"
		},
		props: {
			iconSize: 48,
			autoHide: !1,
			pinned: [],
			magnify: 140
		}
	}, {
		id: "clock",
		type: "clock",
		display: "main",
		layer: "desktop",
		frame: {
			anchor: "top-left",
			x: 48,
			y: 48,
			width: 240,
			height: 96
		},
		style: {
			color: "{color.text}",
			font: "{typography.ui}"
		},
		props: {
			hour12: !1,
			showDate: !0,
			face: "stacked"
		}
	}]
}, ee = {
	format: "crackedui.theme",
	schemaVersion: 6,
	metadata: {
		id: "night-orbit",
		name: "Night Orbit",
		description: "The night side of Earth seen from orbit, the Mediterranean coast traced in amber city lights.",
		version: "1.0.0",
		author: "QloudUI"
	},
	compatibility: {
		minimumAppVersion: "0.1.0",
		minimumRuntimeVersion: "0.1.0",
		platforms: ["windows"]
	},
	designTokens: {
		color: {
			accent: "#ffb85c",
			background: "#03050b",
			surface: "#0b1020",
			text: "#eef2ff"
		},
		typography: { ui: "tech" },
		radius: { md: 14 }
	},
	assets: [{
		id: "wall",
		kind: "image",
		file: "night-orbit.jpg",
		sha256: "d8c77260b6a32352ee36b79d2995efdf0e39dd5db721bcf2f31f7eaefca681ad",
		bytes: 169799
	}],
	displays: [{
		id: "main",
		match: "primary",
		wallpaper: {
			asset: "wall",
			fit: "cover"
		}
	}],
	components: [{
		id: "dock",
		type: "dock",
		display: "main",
		layer: "above-windows",
		frame: {
			anchor: "bottom-center",
			x: 0,
			y: -12,
			width: "auto",
			height: 72
		},
		style: {
			background: "{color.surface}",
			accent: "{color.accent}",
			radius: "{radius.md}"
		},
		props: {
			iconSize: 48,
			autoHide: !1,
			pinned: [],
			magnify: 150
		}
	}, {
		id: "clock",
		type: "clock",
		display: "main",
		layer: "desktop",
		frame: {
			anchor: "top-right",
			x: -32,
			y: 32,
			width: 240,
			height: 96
		},
		style: {
			color: "{color.text}",
			font: "{typography.ui}"
		},
		props: {
			hour12: !1,
			showDate: !0
		}
	}]
}, te = {
	format: "crackedui.theme",
	schemaVersion: 6,
	metadata: {
		id: "pixel-night",
		name: "Pixel Night",
		description: "A pixel-art hillside town after dark: a lit train on the bridge, a glowing vending machine and a cat on the wall.",
		version: "1.0.0",
		author: "QloudUI"
	},
	compatibility: {
		minimumAppVersion: "0.1.0",
		minimumRuntimeVersion: "0.1.0",
		platforms: ["windows"]
	},
	designTokens: {
		color: {
			accent: "#f5c95a",
			background: "#141c33",
			surface: "#1d2846",
			text: "#e9eefc"
		},
		typography: { ui: "mono" },
		radius: { md: 14 }
	},
	assets: [{
		id: "wall",
		kind: "image",
		file: "pixel-night.jpg",
		sha256: "9b0d340987172024775e91951656e78297eeb71b0d0dd5513d623aa8a16be089",
		bytes: 106224
	}],
	displays: [{
		id: "main",
		match: "primary",
		wallpaper: {
			asset: "wall",
			fit: "cover"
		}
	}],
	components: [{
		id: "dock",
		type: "dock",
		display: "main",
		layer: "above-windows",
		frame: {
			anchor: "bottom-center",
			x: 0,
			y: -12,
			width: "auto",
			height: 72
		},
		style: {
			background: "{color.surface}",
			accent: "{color.accent}",
			radius: "{radius.md}"
		},
		props: {
			iconSize: 48,
			autoHide: !1,
			pinned: [],
			magnify: 150
		}
	}, {
		id: "clock",
		type: "clock",
		display: "main",
		layer: "desktop",
		frame: {
			anchor: "top-center",
			x: 0,
			y: 40,
			width: 240,
			height: 96
		},
		style: {
			color: "{color.text}",
			font: "{typography.ui}"
		},
		props: {
			hour12: !1,
			showDate: !0,
			face: "digital"
		}
	}]
};
// node_modules/zod/v4/core/util.js
function ne(e) {
	let t = Object.values(e).filter((e) => typeof e == "number");
	return Object.entries(e).filter(([e, n]) => t.indexOf(+e) === -1).map(([e, t]) => t);
}
function re(e, t = "|") {
	return e.map((e) => we(e)).join(t);
}
function ie(e, t) {
	return typeof t == "bigint" ? t.toString() : t;
}
var ae = class {
	constructor(e) {
		this._getter = e, this._value = void 0;
	}
	get value() {
		let e = this._getter;
		return e !== void 0 && (this._value = e(), this._getter = void 0), this._value;
	}
};
function oe(e) {
	return new ae(e);
}
function se(e) {
	return e == null;
}
function ce(e) {
	let t = +!!e.startsWith("^"), n = e.endsWith("$") ? e.length - 1 : e.length;
	return e.slice(t, n);
}
function le(e, t) {
	let n = e / t, r = Math.round(n), i = 4 * 2 ** -52 * Math.max(Math.abs(n), 1);
	return Math.abs(n - r) < i ? 0 : n - r;
}
function _(e, t, n) {
	Object.defineProperty(e, t, {
		value: n,
		writable: !0,
		enumerable: !0,
		configurable: !0
	});
}
function ue(e) {
	let t = Object.getOwnPropertyDescriptor(e, "shape");
	return t?.get ? t.get.raw : t?.value;
}
function v(e) {
	return ue(e._zod.def) ?? e._zod.def.shape;
}
function de(e, t, n) {
	Object.defineProperty(e, t, {
		get() {
			let e = n();
			return _(this, t, e), e;
		},
		enumerable: !0,
		configurable: !0
	});
}
function fe(e, t, n) {
	t in e ? _(e, t, n) : e[t] = n;
}
function pe(e, t, n, r) {
	let i = v(t);
	for (let a of n) {
		let n = Object.getOwnPropertyDescriptor(i, a);
		n.enumerable && (n.get ? de(e, a, () => {
			let e = t._zod.def.shape[a];
			return r ? r(e, a) : e;
		}) : fe(e, a, r ? r(n.value, a) : n.value));
	}
}
function me(e, t) {
	for (let n of Reflect.ownKeys(t)) {
		let r = Object.getOwnPropertyDescriptor(t, n);
		r.enumerable && (r.get ? de(e, n, () => t[n]) : fe(e, n, r.value));
	}
}
function y(...e) {
	let t = {};
	for (let n of e) {
		let e = Object.getOwnPropertyDescriptors(n);
		Object.assign(t, e);
	}
	return Object.defineProperties({}, t);
}
function he(e) {
	return JSON.stringify(e);
}
function ge(e) {
	return e.toLowerCase().trim().replace(/[^\w\s-]/g, "").replace(/[\s_-]+/g, "-").replace(/^-+|-+$/g, "");
}
var _e = "captureStackTrace" in Error ? Error.captureStackTrace : (...e) => {};
function ve(e) {
	return typeof e == "object" && !!e && !Array.isArray(e);
}
var ye = /* @__PURE__*/ oe(() => {
	if (E.jitless || typeof navigator < "u" && navigator?.userAgent?.includes("Cloudflare")) return !1;
	try {
		return Function(""), !0;
	} catch {
		return !1;
	}
});
function be(e) {
	if (ve(e) === !1) return !1;
	let t = e.constructor;
	if (t === void 0 || typeof t != "function") return !0;
	let n = t.prototype;
	return ve(n) !== !1 && Object.prototype.hasOwnProperty.call(n, "isPrototypeOf") !== !1;
}
function xe(e) {
	return be(e) ? { ...e } : Array.isArray(e) ? [...e] : e instanceof Map ? new Map(e) : e instanceof Set ? new Set(e) : e;
}
var Se = /* @__PURE__*/ new Set([
	"string",
	"number",
	"symbol"
]);
function Ce(e) {
	return e.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
function b(e, t, n) {
	let r = new e._zod.constr(t ?? e._zod.def);
	return (!t || n?.parent) && (r._zod.parent = e), r;
}
function x(e) {
	let t = e;
	if (!t) return {};
	if (typeof t == "string") return { error: () => t };
	if (t?.message !== void 0) {
		if (t?.error !== void 0) throw Error("Cannot specify both `message` and `error` params");
		t.error = t.message;
	}
	return delete t.message, typeof t.error == "string" ? {
		...t,
		error: () => t.error
	} : t;
}
function we(e) {
	return typeof e == "bigint" ? e.toString() + "n" : typeof e == "string" ? `"${e}"` : `${e}`;
}
function Te(e) {
	return Object.keys(e).filter((t) => e[t]._zod.optin !== void 0 && e[t]._zod.optout === "optional");
}
var Ee = {
	safeint: [-(2 ** 53 - 1), 2 ** 53 - 1],
	int32: [-0x80000000, 0x7fffffff],
	uint32: [0, 0xffffffff],
	float32: [-34028234663852886e22, 34028234663852886e22],
	float64: [-Number.MAX_VALUE, Number.MAX_VALUE]
}, De = {
	int64: [/* @__PURE__*/ BigInt("-9223372036854775808"), /* @__PURE__*/ BigInt("9223372036854775807")],
	uint64: [/* @__PURE__*/ BigInt(0), /* @__PURE__*/ BigInt("18446744073709551615")]
};
function Oe(e, t) {
	let n = e._zod.def, r = n.checks;
	if (r && r.length > 0) throw Error(".pick() cannot be used on object schemas containing refinements");
	let i = {};
	return pe(i, e, ke(e, t)), b(e, y(n, {
		shape: i,
		checks: []
	}));
}
function ke(e, t) {
	let n = v(e), r = [];
	for (let e of Reflect.ownKeys(t)) {
		if (!Object.getOwnPropertyDescriptor(n, e)?.enumerable) throw Error(`Unrecognized key: "${String(e)}"`);
		t[e] && r.push(e);
	}
	return r;
}
function Ae(e, t) {
	let n = e._zod.def, r = n.checks;
	if (r && r.length > 0) throw Error(".omit() cannot be used on object schemas containing refinements");
	let i = new Set(ke(e, t)), a = {};
	return pe(a, e, Reflect.ownKeys(v(e)).filter((e) => !i.has(e))), b(e, y(n, {
		shape: a,
		checks: []
	}));
}
function je(e, t) {
	if (!be(t)) throw Error("Invalid input to extend: expected a plain object");
	let n = e._zod.def.checks;
	if (n && n.length > 0) {
		let n = v(e);
		for (let e of Reflect.ownKeys(t)) if (Object.getOwnPropertyDescriptor(n, e) !== void 0) throw Error("Cannot overwrite keys on object schemas containing refinements. Use `.safeExtend()` instead.");
	}
	return b(e, y(e._zod.def, { shape: Me(e, t) }));
}
function Me(e, t) {
	let n = {};
	return pe(n, e, Reflect.ownKeys(v(e))), me(n, t), n;
}
function Ne(e, t) {
	if (!be(t)) throw Error("Invalid input to safeExtend: expected a plain object");
	return b(e, y(e._zod.def, { shape: Me(e, t) }));
}
function Pe(e, t) {
	if (!t?._zod?.def) throw Error("Invalid input to merge: expected an object schema. To merge a plain shape, use `.extend()`.");
	if (e._zod.def.checks?.length) throw Error(".merge() cannot be used on object schemas containing refinements. Use .safeExtend() instead.");
	let n = {};
	return pe(n, e, Reflect.ownKeys(v(e))), pe(n, t, Reflect.ownKeys(v(t))), b(e, y(e._zod.def, {
		shape: n,
		get catchall() {
			return t._zod.def.catchall;
		},
		checks: t._zod.def.checks ?? []
	}));
}
function Fe(e, t, n, r = "partial") {
	let i = t._zod.def.checks;
	if (i && i.length > 0) throw Error(`.${r}() cannot be used on object schemas containing refinements`);
	let a = n ? new Set(ke(t, n)) : void 0, o = {};
	return pe(o, t, Reflect.ownKeys(v(t)), e && ((t, n) => a && !a.has(n) ? t : new e({
		type: "optional",
		innerType: t
	}))), b(t, y(t._zod.def, {
		shape: o,
		checks: []
	}));
}
function Ie(e, t, n) {
	let r = n ? new Set(ke(t, n)) : void 0, i = {};
	return pe(i, t, Reflect.ownKeys(v(t)), (t, n) => r && !r.has(n) ? t : new e({
		type: "nonoptional",
		innerType: t
	})), b(t, y(t._zod.def, { shape: i }));
}
function S(e, t = 0) {
	if (e.aborted === !0) return !0;
	for (let n = t; n < e.issues.length; n++) if (e.issues[n]?.continue !== !0) return !0;
	return !1;
}
function Le(e, t = 0) {
	if (e.aborted === !0) return !0;
	for (let n = t; n < e.issues.length; n++) if (e.issues[n]?.continue === !1) return !0;
	return !1;
}
function C(e, t) {
	return t.map((t) => {
		var n;
		return (n = t).path ?? (n.path = []), t.path.unshift(e), t;
	});
}
function Re(e) {
	return typeof e == "string" ? e : e?.message;
}
function ze(e) {
	let t = [];
	for (let n of e ?? []) {
		let e = n._zod.def;
		if (!/_(length|size)$|_equals$/.test(e.check)) break;
		let r = e.maximum ?? e.length ?? e.size;
		r >= 0 && t.push([r, n]);
	}
	return t;
}
function Be(e, t, n) {
	var r;
	for (let i = t; i < e.length; i++) (r = e[i]).schema ?? (r.schema = n);
}
function Ve(e, t, n) {
	var r;
	let i = e.inst?._zod?.traits;
	i?.has("$ZodType") && (i.has("$ZodCheck") ? (r = e).schema ?? (r.schema = e.inst) : e.schema = e.inst);
	let a = e.schema === e.inst ? void 0 : e.schema?._zod.def?.error, o = e.message ? e.message : Re(e.inst?._zod.def?.error?.(e)) ?? Re(a?.(e)) ?? Re(t?.error?.(e)) ?? Re(n.customError?.(e)) ?? Re(n.localeError?.(e)) ?? "Invalid input", s = {};
	for (let t of Object.keys(e)) t !== "inst" && t !== "schema" && t !== "continue" && t !== "input" && t !== "__proto__" && (s[t] = e[t]);
	return s.path ??= [], s.message = o, t?.reportInput && (s.input = e.input), s;
}
var He = /[\uD800-\uDBFF]/;
function Ue(e) {
	let t = e.length;
	if (!He.test(e)) return t;
	let n = t;
	for (let r = 0; r < t - 1; r++) (e.charCodeAt(r) & 64512) == 55296 && (e.charCodeAt(r + 1) & 64512) == 56320 && (n--, r++);
	return n;
}
function We(e) {
	return Array.isArray(e) ? "array" : typeof e == "string" ? "string" : "unknown";
}
function Ge(e) {
	let t = typeof e;
	switch (t) {
		case "number": return Number.isNaN(e) ? "nan" : "number";
		case "object": {
			if (e === null) return "null";
			if (Array.isArray(e)) return "array";
			let t = e;
			if (t && Object.getPrototypeOf(t) !== Object.prototype && "constructor" in t && t.constructor) return t.constructor.name;
		}
	}
	return t;
}
function Ke(...e) {
	let [t, n, r] = e;
	return typeof t == "string" ? {
		message: t,
		code: "custom",
		input: n,
		inst: r
	} : { ...t };
}
function qe(e, t) {
	for (let n in t) {
		let r = Object.getOwnPropertyDescriptor(t, n);
		r.get ? Object.defineProperty(e, n, {
			...r,
			enumerable: !1
		}) : Ze(e, n, r.value);
	}
}
function Je(e, t, n, r = !0) {
	return Object.defineProperty(e, t, {
		configurable: !0,
		writable: !0,
		enumerable: r,
		value: n
	}), n;
}
function Ye(e, t, n) {
	return Je(e, t, n, !1);
}
/* @__NO_SIDE_EFFECTS__ */
function Xe(e, t) {
	for (let n in e) {
		let r = e[n];
		Object.defineProperty(t, n, {
			configurable: !0,
			enumerable: !0,
			get() {
				return Je(this, n, r(this));
			},
			set(e) {
				Je(this, n, e);
			}
		});
	}
	return t;
}
function Ze(e, t, n) {
	Object.defineProperty(e, t, {
		configurable: !0,
		get() {
			return this == null ? n : Je(this, t, n.bind(this));
		},
		set(e) {
			Je(this, t, e);
		}
	});
}
function Qe(e, t) {
	let n = Object.getPrototypeOf(e);
	return t in n ? void 0 : n;
}
var $e, et = !1, tt = {
	configurable: !0,
	get() {
		et = !0;
	}
};
function w(e, t, n) {
	let r = Object.getPrototypeOf(e._zod);
	t in r && $e !== e._zod ? $e = void 0 : ($e = e._zod, Object.defineProperty(r, t, {
		configurable: !0,
		get() {
			Object.defineProperty(this, t, tt);
			let e = et;
			et = !1;
			try {
				let r = n(this);
				return et ? delete this[t] : Object.defineProperty(this, t, {
					configurable: !0,
					writable: !0,
					value: r
				}), et ||= e, r;
			} catch (n) {
				throw delete this[t], et ||= e, n;
			}
		},
		set(e) {
			Object.defineProperty(this, t, {
				configurable: !0,
				writable: !0,
				value: e
			});
		}
	}));
}
function nt(e, t, n, r) {
	let i = Qe(e, t);
	i && Object.defineProperty(i, t, {
		configurable: !0,
		get() {
			let e = {
				configurable: !0,
				writable: !0,
				enumerable: r,
				value: void 0
			};
			return Object.defineProperty(this, t, e), e.value = n(this), Object.defineProperty(this, t, e), e.value;
		},
		set(e) {
			Object.defineProperty(this, t, {
				configurable: !0,
				writable: !0,
				enumerable: r,
				value: e
			});
		}
	});
}
var rt = "~constantCatch";
function it(e) {
	let t = () => e;
	return t[rt] = !0, t;
}
// node_modules/zod/v4/core/core.js
var at, ot = {
	value: void 0,
	enumerable: !1
}, st = "captureStackTrace" in Error ? Error : null;
function ct(e) {
	let t = st;
	if (t) {
		let n = t.stackTraceLimit;
		if (typeof n == "number") {
			try {
				t.stackTraceLimit = 0;
			} catch {
				return st = null, new e();
			}
			try {
				return new e();
			} finally {
				t.stackTraceLimit = n;
			}
		}
	}
	return new e();
}
/* @__NO_SIDE_EFFECTS__ */
function T(e, t, n, r) {
	let i = {};
	function a(e) {
		this.def = e, this.constr = d, this.traits = /* @__PURE__ */ new Set();
	}
	a.prototype = i;
	let o = n, s = o && /* @__PURE__ */ new WeakSet();
	function c(n, r) {
		if (!n._zod) {
			ot.value = new a(r);
			try {
				Object.defineProperty(n, "_zod", ot);
			} finally {
				ot.value = void 0;
			}
		} else if (n._zod.traits.has(e)) return;
		if (n._zod.traits.add(e), t(n, r), s) {
			let e = Object.getPrototypeOf(n), t = n._zod.constr.prototype, r = e;
			for (; r && r !== t;) r = Object.getPrototypeOf(r);
			let i = r ?? e;
			s.has(i) || (s.add(i), qe(i, o));
		}
		let i = d.prototype;
		for (let e in i) Object.prototype.hasOwnProperty.call(i, e) && (e in n || (n[e] = i[e].bind(n)));
	}
	let l = r?.Parent ?? Object;
	class u extends l {}
	Object.defineProperty(u, "name", { value: e });
	function d(e) {
		let t = r?.Parent ? ct(u) : this;
		c(t, e);
		let n = t._zod.deferred;
		if (n) {
			for (let e of n) e();
			t._zod.deferred = void 0;
		}
		let i = globalThis.__zod_globalConfig?.postProcessor;
		return i && i(t), t;
	}
	return Object.defineProperty(d, "init", { value: c }), Object.defineProperty(d, Symbol.hasInstance, { value: (t) => r?.Parent && t instanceof r.Parent ? !0 : t?._zod?.traits?.has(e) }), Object.defineProperty(d, "name", { value: e }), d;
}
var lt = class extends Error {
	constructor() {
		super("Encountered Promise during synchronous parse. Use .parseAsync() instead.");
	}
}, ut = class extends Error {
	constructor(e) {
		super(`Encountered unidirectional transform during encode: ${e}`), this.name = "ZodEncodeError";
	}
};
(at = globalThis).__zod_globalConfig ?? (at.__zod_globalConfig = {});
var E = globalThis.__zod_globalConfig;
function D(e) {
	return e && Object.assign(E, e), E;
}
// node_modules/zod/v4/core/errors.js
function dt() {
	let e = this._zod;
	return e.message ??= JSON.stringify(e.def, ie, 2), e.message;
}
function ft(e) {
	this._zod.message = e;
}
var pt = {
	get: dt,
	set: ft,
	enumerable: !0,
	configurable: !0
}, mt = {
	value: void 0,
	enumerable: !1
}, ht = /* @__PURE__ */ new WeakSet([Object.prototype, Error.prototype]), gt = /* @__PURE__ */ T("$ZodError", (e, t) => {
	e.name = "$ZodError", mt.value = t, Object.defineProperty(e, "issues", mt), mt.value = void 0, Object.defineProperty(e, "message", pt);
	let n = Object.getPrototypeOf(e);
	ht.has(n) || (ht.add(n), Object.defineProperty(n, "toString", {
		configurable: !0,
		enumerable: !1,
		get() {
			let e = () => this.message;
			return Object.defineProperty(this, "toString", {
				value: e,
				configurable: !0,
				writable: !0
			}), e;
		},
		set(e) {
			Object.defineProperty(this, "toString", {
				value: e,
				configurable: !0,
				writable: !0
			});
		}
	}));
});
function _t(e, t, n) {
	return Object.prototype.hasOwnProperty.call(e, t) || (t === "__proto__" ? Object.defineProperty(e, t, {
		value: n(),
		writable: !0,
		enumerable: !0,
		configurable: !0
	}) : e[t] = n()), e[t];
}
function vt(e, t = (e) => e.message) {
	let n = {}, r = [];
	for (let i of e.issues) i.path.length > 0 ? _t(n, i.path[0], () => []).push(t(i)) : r.push(t(i));
	return {
		formErrors: r,
		fieldErrors: n
	};
}
function yt(e, t = (e) => e.message) {
	let n = { _errors: [] }, r = (e, i = []) => {
		for (let a of e.issues) if (a.code === "invalid_union" && a.errors.length) a.errors.map((e) => r({ issues: e }, [...i, ...a.path]));
		else if (a.code === "invalid_key") r({ issues: a.issues }, [...i, ...a.path]);
		else if (a.code === "invalid_element") r({ issues: a.issues }, [...i, ...a.path]);
		else {
			let e = [...i, ...a.path];
			if (e.length === 0) n._errors.push(t(a));
			else {
				let r = n, i = 0;
				for (; i < e.length;) {
					let n = e[i], o = i === e.length - 1;
					if (n === "_errors") {
						o && r._errors.push(t(a)), i++;
						continue;
					}
					Object.prototype.hasOwnProperty.call(r, n) || Object.defineProperty(r, n, {
						value: { _errors: [] },
						enumerable: !0,
						writable: !0,
						configurable: !0
					});
					let s = r[n];
					o && s._errors.push(t(a)), r = s, i++;
				}
			}
		}
	};
	return r(e), n;
}
// node_modules/zod/v4/core/parse.js
function bt(e, t) {
	return {
		callee: t?.callee ?? e,
		Err: t?.Err
	};
}
var xt = (e) => {
	let t = (n, r, i, a) => {
		let o = i ? {
			...i,
			async: !1
		} : { async: !1 }, s = n._zod.run({
			value: r,
			issues: []
		}, o);
		if (s instanceof Promise) throw new lt();
		if (s.issues.length) {
			let n = new ((a?.Err) ?? e)(s.issues.map((e) => Ve(e, o, D())));
			throw _e(n, a?.callee ?? t), n;
		}
		return s.value;
	};
	return t;
}, St = (e) => {
	let t = async (n, r, i, a) => {
		let o = i ? {
			...i,
			async: !0
		} : { async: !0 }, s = n._zod.run({
			value: r,
			issues: []
		}, o);
		if (s instanceof Promise && (s = await s), s.issues.length) {
			let n = new ((a?.Err) ?? e)(s.issues.map((e) => Ve(e, o, D())));
			throw _e(n, a?.callee ?? t), n;
		}
		return s.value;
	};
	return t;
}, Ct = (e) => (t, n, r) => {
	let i = r ? {
		...r,
		async: !1
	} : { async: !1 }, a = t._zod.run({
		value: n,
		issues: []
	}, i);
	if (a instanceof Promise) throw new lt();
	return a.issues.length ? wt(e, a.issues, i) : {
		success: !0,
		data: a.value
	};
};
function wt(e, t, n) {
	let r;
	return {
		success: !1,
		get error() {
			return r || (r = new e(t.map((e) => Ve(e, n, D()))), t = void 0, n = void 0), r;
		},
		set error(e) {
			r = e, t = void 0, n = void 0;
		}
	};
}
var Tt = (e) => async (t, n, r) => {
	let i = r ? {
		...r,
		async: !0
	} : { async: !0 }, a = t._zod.run({
		value: n,
		issues: []
	}, i);
	return a instanceof Promise && (a = await a), a.issues.length ? wt(e, a.issues, i) : {
		success: !0,
		data: a.value
	};
}, Et = /* @__PURE__ */ Symbol.for("zod.compile.invalid"), Dt = /* @__PURE__ */ Symbol.for("zod.compile.fallback"), Ot = ((e, t, n) => {
	let r = e._zod.bag.validator;
	if (r !== void 0) {
		if (r(t) !== Et) return !0;
		if (r.definite === !0 && n === void 0) return !1;
	}
	return kt(e, t, n);
});
function kt(e, t, n) {
	let r = n ? {
		...n,
		async: !1,
		abortEarly: !0
	} : {
		async: !1,
		abortEarly: !0
	}, i = e._zod.bag.fallbackRun, a;
	if (i ? (r[Dt] = !0, a = i({
		value: t,
		issues: []
	}, r)) : a = e._zod.run({
		value: t,
		issues: []
	}, r), a instanceof Promise) throw new lt();
	return a.issues.length === 0;
}
var At = async (e, t, n) => {
	let r = n ? {
		...n,
		async: !0,
		abortEarly: !0
	} : {
		async: !0,
		abortEarly: !0
	}, i = e._zod.run({
		value: t,
		issues: []
	}, r);
	return i instanceof Promise && (i = await i), i.issues.length === 0;
}, jt = (e) => {
	let t = xt(e), n = (e, r, i, a) => {
		let o = i ? {
			...i,
			direction: "backward"
		} : { direction: "backward" };
		return t(e, r, o, bt(n, a));
	};
	return n;
}, Mt = (e) => {
	let t = xt(e), n = (e, r, i, a) => t(e, r, i, bt(n, a));
	return n;
}, Nt = (e) => {
	let t = St(e), n = async (e, r, i, a) => {
		let o = i ? {
			...i,
			direction: "backward"
		} : { direction: "backward" };
		return await t(e, r, o, bt(n, a));
	};
	return n;
}, Pt = (e) => {
	let t = St(e), n = async (e, r, i, a) => await t(e, r, i, bt(n, a));
	return n;
}, Ft = (e) => (t, n, r) => {
	let i = r ? {
		...r,
		direction: "backward"
	} : { direction: "backward" };
	return Ct(e)(t, n, i);
}, It = (e) => (t, n, r) => Ct(e)(t, n, r), Lt = (e) => async (t, n, r) => {
	let i = r ? {
		...r,
		direction: "backward"
	} : { direction: "backward" };
	return Tt(e)(t, n, i);
}, Rt = (e) => async (t, n, r) => Tt(e)(t, n, r), zt = /^[cC][0-9a-z]{6,}$/, Bt = /^[0-9a-z]+$/, Vt = /^[0-7][0-9A-HJKMNP-TV-Za-hjkmnp-tv-z]{25}$/, Ht = /^[0-9a-vA-V]{20}$/, Ut = /^[A-Za-z0-9]{27}$/, Wt = /^[a-zA-Z0-9_-]{21}$/;
function Gt(e) {
	return RegExp(`^[a-zA-Z0-9_-]{${e}}$`);
}
var Kt = /^P(?:(\d+W)|(?!.*W)(?=\d|T\d)(\d+Y)?(\d+M)?(\d+D)?(T(?=\d)(\d+H)?(\d+M)?(\d+([.,]\d+)?S)?)?)$/, qt = /^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12})$/, Jt = (e) => e ? RegExp(`^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-${e}[0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12})$`) : /^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$/, Yt = /^(?:[A-Za-z0-9_'+\-]+\.)*[A-Za-z0-9_'+\-]*[A-Za-z0-9_+-]@(?:[A-Za-z0-9][A-Za-z0-9\-]*\.)+[A-Za-z]{2,}$/, Xt = "^(?=[\\s\\S]*[\\p{Extended_Pictographic}\\p{Regional_Indicator}\\u20E3])[\\p{Extended_Pictographic}\\p{Emoji_Component}]+$";
function Zt() {
	return new RegExp(Xt, "u");
}
var Qt = /^(?:(?:25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])\.){3}(?:25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])$/, $t = /^(([0-9a-fA-F]{1,4}:){7}[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,7}:|([0-9a-fA-F]{1,4}:){1,6}:[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,5}(:[0-9a-fA-F]{1,4}){1,2}|([0-9a-fA-F]{1,4}:){1,4}(:[0-9a-fA-F]{1,4}){1,3}|([0-9a-fA-F]{1,4}:){1,3}(:[0-9a-fA-F]{1,4}){1,4}|([0-9a-fA-F]{1,4}:){1,2}(:[0-9a-fA-F]{1,4}){1,5}|[0-9a-fA-F]{1,4}:((:[0-9a-fA-F]{1,4}){1,6})|:((:[0-9a-fA-F]{1,4}){1,7}|:))$/, en = /^((25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])\.){3}(25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])\/([0-9]|[1-2][0-9]|3[0-2])$/, tn = /^(([0-9a-fA-F]{1,4}:){7}[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,7}:|([0-9a-fA-F]{1,4}:){1,6}:[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,5}(:[0-9a-fA-F]{1,4}){1,2}|([0-9a-fA-F]{1,4}:){1,4}(:[0-9a-fA-F]{1,4}){1,3}|([0-9a-fA-F]{1,4}:){1,3}(:[0-9a-fA-F]{1,4}){1,4}|([0-9a-fA-F]{1,4}:){1,2}(:[0-9a-fA-F]{1,4}){1,5}|[0-9a-fA-F]{1,4}:((:[0-9a-fA-F]{1,4}){1,6})|:((:[0-9a-fA-F]{1,4}){1,7}|:))\/(12[0-8]|1[01][0-9]|[1-9]?[0-9])$/, nn = /^$|^(?:[0-9a-zA-Z+/]{4})*(?:(?:[0-9a-zA-Z+/]{2}==)|(?:[0-9a-zA-Z+/]{3}=))?$/, rn = /^(?:[A-Za-z0-9_-]{4})*(?:[A-Za-z0-9_-]{2,3})?$/, an = /^https?$/, on = /^\+[1-9]\d{6,14}$/, sn = "(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))";
function cn(e) {
	return RegExp(`^${e}$`);
}
var ln = /*@__PURE__*/ cn(sn);
function un(e) {
	let t = "(?:[01]\\d|2[0-3]):[0-5]\\d";
	return typeof e.precision == "number" ? e.precision === -1 ? `${t}` : e.precision === 0 ? `${t}:[0-5]\\d` : `${t}:[0-5]\\d\\.\\d{${e.precision}}` : e.seconds ? `${t}:[0-5]\\d(?:\\.\\d+)?` : `${t}(?::[0-5]\\d(?:\\.\\d+)?)?`;
}
function dn(e) {
	return RegExp(`^${un(e)}$`);
}
function fn(e) {
	let t = ["Z"];
	e.offset && t.push("([+-](?:[01]\\d|2[0-3]):[0-5]\\d)");
	let n = `${un({
		precision: e.precision,
		seconds: !0
	})}(?:${t.join("|")})`, r = e.local ? `${n}|${un({ precision: e.precision })}` : n;
	return RegExp(`^${sn}T(?:${r})$`);
}
var pn = /^[\s\S]{0,}$/, mn = /^-?\d+$/, hn = /^-?\d+(?:\.\d+)?$/, gn = /^(?:true|false)$/i, _n = /^[^A-Z]*$/, vn = /^[^a-z]*$/, O = /*@__PURE__*/ T("$ZodCheck", (e, t) => {
	var n;
	e._zod ??= {}, e._zod.def = t, (n = e._zod).onattach ?? (n.onattach = []);
}), yn = (e) => {
	let t = e.value;
	return !se(t) && t.length !== void 0;
}, bn = {
	number: "number",
	bigint: "bigint",
	object: "date"
}, xn = /*@__PURE__*/ T("$ZodCheckLessThan", (e, t) => {
	O.init(e, t);
	let n = bn[typeof t.value];
	e._zod.check = (r) => {
		(t.inclusive ? r.value <= t.value : r.value < t.value) || r.issues.push({
			origin: bn[typeof r.value] ?? n,
			code: "too_big",
			maximum: typeof t.value == "object" ? t.value.getTime() : t.value,
			input: r.value,
			inclusive: t.inclusive,
			inst: e,
			continue: !t.abort
		});
	};
}), Sn = /*@__PURE__*/ T("$ZodCheckGreaterThan", (e, t) => {
	O.init(e, t);
	let n = bn[typeof t.value];
	e._zod.check = (r) => {
		(t.inclusive ? r.value >= t.value : r.value > t.value) || r.issues.push({
			origin: bn[typeof r.value] ?? n,
			code: "too_small",
			minimum: typeof t.value == "object" ? t.value.getTime() : t.value,
			input: r.value,
			inclusive: t.inclusive,
			inst: e,
			continue: !t.abort
		});
	};
}), Cn = /*@__PURE__*/ T("$ZodCheckMultipleOf", (e, t) => {
	O.init(e, t), e._zod.check = (n) => {
		if (typeof n.value != typeof t.value) throw Error("Cannot mix number and bigint in multiple_of check.");
		(typeof n.value == "bigint" ? t.value !== BigInt(0) && n.value % t.value === BigInt(0) : le(n.value, t.value) === 0) || n.issues.push({
			origin: typeof n.value,
			code: "not_multiple_of",
			divisor: t.value,
			input: n.value,
			inst: e,
			continue: !t.abort
		});
	};
}), wn = /*@__PURE__*/ T("$ZodCheckNumberFormat", (e, t) => {
	O.init(e, t), t.format = t.format || "float64";
	let n = t.format?.includes("int"), r = n ? "int" : "number", [i, a] = Ee[t.format];
	e._zod.check = (o) => {
		let s = o.value;
		if (n) {
			if (!Number.isInteger(s)) {
				o.issues.push({
					expected: r,
					format: t.format,
					code: "invalid_type",
					continue: !1,
					input: s,
					inst: e
				});
				return;
			}
			if (!Number.isSafeInteger(s)) {
				s > 0 ? o.issues.push({
					input: s,
					code: "too_big",
					maximum: 2 ** 53 - 1,
					note: "Integers must be within the safe integer range.",
					inst: e,
					origin: r,
					inclusive: !0,
					continue: !t.abort
				}) : o.issues.push({
					input: s,
					code: "too_small",
					minimum: -(2 ** 53 - 1),
					note: "Integers must be within the safe integer range.",
					inst: e,
					origin: r,
					inclusive: !0,
					continue: !t.abort
				});
				return;
			}
		}
		s < i && o.issues.push({
			origin: "number",
			input: s,
			code: "too_small",
			minimum: i,
			inclusive: !0,
			inst: e,
			continue: !t.abort
		}), s > a && o.issues.push({
			origin: "number",
			input: s,
			code: "too_big",
			maximum: a,
			inclusive: !0,
			inst: e,
			continue: !t.abort
		});
	};
}), Tn = /*@__PURE__*/ T("$ZodCheckMaxLength", (e, t) => {
	var n;
	O.init(e, t), (n = e._zod.def).when ?? (n.when = yn), e._zod.check = (n) => {
		let r = n.value, i = r.length;
		if ((typeof r == "string" && i > t.maximum ? Ue(r) : i) <= t.maximum) return;
		let a = We(r);
		n.issues.push({
			origin: a,
			code: "too_big",
			maximum: t.maximum,
			inclusive: !0,
			input: r,
			inst: e,
			continue: !t.abort
		});
	};
}), En = /*@__PURE__*/ T("$ZodCheckMinLength", (e, t) => {
	var n;
	O.init(e, t), (n = e._zod.def).when ?? (n.when = yn), e._zod.check = (n) => {
		let r = n.value, i = r.length;
		if ((typeof r == "string" && i >= t.minimum && i < t.minimum * 2 ? Ue(r) : i) >= t.minimum) return;
		let a = We(r);
		n.issues.push({
			origin: a,
			code: "too_small",
			minimum: t.minimum,
			inclusive: !0,
			input: r,
			inst: e,
			continue: !t.abort
		});
	};
}), Dn = /*@__PURE__*/ T("$ZodCheckLengthEquals", (e, t) => {
	var n;
	O.init(e, t), (n = e._zod.def).when ?? (n.when = yn), e._zod.check = (n) => {
		let r = n.value, i = r.length, a = typeof r == "string" && i >= t.length && i <= t.length * 2 ? Ue(r) : i;
		if (a === t.length) return;
		let o = We(r), s = a > t.length;
		n.issues.push({
			origin: o,
			...s ? {
				code: "too_big",
				maximum: t.length
			} : {
				code: "too_small",
				minimum: t.length
			},
			inclusive: !0,
			exact: !0,
			input: n.value,
			inst: e,
			continue: !t.abort
		});
	};
}), On = /*@__PURE__*/ T("$ZodCheckStringFormat", (e, t) => {
	var n, r;
	O.init(e, t), t.pattern ? (n = e._zod).check ?? (n.check = (n) => {
		t.pattern.lastIndex = 0, t.pattern.test(n.value) || n.issues.push({
			origin: "string",
			code: "invalid_format",
			format: t.format,
			input: n.value,
			...t.pattern ? { pattern: t.pattern.toString() } : {},
			inst: e,
			continue: !t.abort
		});
	}) : (r = e._zod).check ?? (r.check = () => {});
}), kn = /*@__PURE__*/ T("$ZodCheckRegex", (e, t) => {
	On.init(e, t), e._zod.check = (n) => {
		t.pattern.lastIndex = 0, t.pattern.test(n.value) || n.issues.push({
			origin: "string",
			code: "invalid_format",
			format: "regex",
			input: n.value,
			pattern: t.pattern.toString(),
			inst: e,
			continue: !t.abort
		});
	};
}), An = /*@__PURE__*/ T("$ZodCheckLowerCase", (e, t) => {
	t.pattern ??= _n, On.init(e, t);
}), jn = /*@__PURE__*/ T("$ZodCheckUpperCase", (e, t) => {
	t.pattern ??= vn, On.init(e, t);
}), Mn = /*@__PURE__*/ T("$ZodCheckIncludes", (e, t) => {
	O.init(e, t);
	let n = Ce(t.includes);
	t.pattern = new RegExp(typeof t.position == "number" ? `^.{${t.position},}${n}` : n), e._zod.check = (n) => {
		n.value.includes(t.includes, t.position) || n.issues.push({
			origin: "string",
			code: "invalid_format",
			format: "includes",
			includes: t.includes,
			input: n.value,
			inst: e,
			continue: !t.abort
		});
	};
}), Nn = /*@__PURE__*/ T("$ZodCheckStartsWith", (e, t) => {
	O.init(e, t);
	let n = RegExp(`^${Ce(t.prefix)}.*`);
	t.pattern ??= n, e._zod.check = (n) => {
		n.value.startsWith(t.prefix) || n.issues.push({
			origin: "string",
			code: "invalid_format",
			format: "starts_with",
			prefix: t.prefix,
			input: n.value,
			inst: e,
			continue: !t.abort
		});
	};
}), Pn = /*@__PURE__*/ T("$ZodCheckEndsWith", (e, t) => {
	O.init(e, t);
	let n = RegExp(`.*${Ce(t.suffix)}$`);
	t.pattern ??= n, e._zod.check = (n) => {
		n.value.endsWith(t.suffix) || n.issues.push({
			origin: "string",
			code: "invalid_format",
			format: "ends_with",
			suffix: t.suffix,
			input: n.value,
			inst: e,
			continue: !t.abort
		});
	};
}), Fn = /*@__PURE__*/ T("$ZodCheckOverwrite", (e, t) => {
	O.init(e, t), e._zod.check = (e) => {
		e.value = t.tx(e.value);
	};
}), In = class {
	constructor(e = [], t = {}) {
		this.content = [], this.indent = 0, this.args = e, this.closed = t;
	}
	indented(e) {
		this.indent += 1;
		try {
			e(this);
		} finally {
			--this.indent;
		}
	}
	write(e) {
		if (typeof e == "function") {
			e(this, { execution: "sync" }), e(this, { execution: "async" });
			return;
		}
		let t = e.split("\n").filter((e) => e), n = Math.min(...t.map((e) => e.length - e.trimStart().length)), r = t.map((e) => e.slice(n)).map((e) => " ".repeat(this.indent * 2) + e);
		for (let e of r) this.content.push(e);
	}
	compile() {
		let e = Function, t = this?.content ?? [""];
		return new e(...Object.keys(this.closed), `return function (${this.args.join(", ")}) {\n${t.join("\n")}\n};`)(...Object.values(this.closed));
	}
}, Ln = {
	major: 4,
	minor: 6,
	patch: 7
}, k = /*@__PURE__*/ T("$ZodType", (e, t) => {
	var n;
	e ??= {}, e._zod.def = t, e._zod.bag = e._zod.bag || {}, e._zod.version = Ln;
	let r = e._zod.def.checks, i = e._zod.traits.has("$ZodCheck") ? [e, ...r ?? []] : r?.length ? [...r] : [];
	for (let t of i) for (let n of t._zod.onattach) n(e);
	if (i.length === 0) (n = e._zod).deferred ?? (n.deferred = []), e._zod.deferred?.push(() => {
		e._zod.run = e._zod.parse;
	});
	else {
		let t = (t, n, r) => {
			if (t.memo) return t;
			let i = S(t), a;
			for (let o of n) {
				if (o._zod.def.when) {
					if (Le(t) || !o._zod.def.when(t)) continue;
				} else if (i) continue;
				let n = t.issues.length, s = o._zod.check(t);
				if (s instanceof Promise && r?.async === !1) throw new lt();
				if (a || s instanceof Promise) a = (a ?? Promise.resolve()).then(async () => {
					await s, t.issues.length !== n && (Be(t.issues, n, e), i ||= S(t, n));
				});
				else {
					if (t.issues.length === n) continue;
					Be(t.issues, n, e), i ||= S(t, n);
				}
			}
			return a ? a.then(() => t) : t;
		}, n = (n, r, a) => {
			if (S(n)) return n.aborted = !0, n;
			let o = t(r, i, a);
			if (o instanceof Promise) {
				if (a.async === !1) throw new lt();
				return o.then((t) => e._zod.parse(t, a));
			}
			return e._zod.parse(o, a);
		};
		e._zod.run = (r, a) => {
			if (a.skipChecks) return e._zod.parse(r, a);
			if (a.direction === "backward") {
				let t = e._zod.parse({
					value: r.value,
					issues: []
				}, {
					...a,
					skipChecks: !0
				});
				return t instanceof Promise ? t.then((e) => n(e, r, a)) : n(t, r, a);
			}
			let o = e._zod.parse(r, a);
			if (o instanceof Promise) {
				if (a.async === !1) throw new lt();
				return o.then((e) => t(e, i, a));
			}
			return t(o, i, a);
		};
	}
}, {
	get "~standard"() {
		return Ye(this, "~standard", Bn(this));
	},
	set "~standard"(e) {
		Je(this, "~standard", e);
	}
}), Rn = (e, t) => e.issues.length ? { issues: e.issues.map((e) => Ve(e, t, D())) } : { value: e.value };
async function zn(e, t) {
	let n = { async: !0 };
	return Rn(await e._zod.run({
		value: t,
		issues: []
	}, n), n);
}
function Bn(e) {
	return {
		validate: (t) => {
			let n = { async: !1 };
			try {
				let r = e._zod.run({
					value: t,
					issues: []
				}, n);
				if (!(r instanceof Promise)) return Rn(r, n);
			} catch {}
			return zn(e, t);
		},
		vendor: "zod",
		version: 1
	};
}
var Vn = /*@__PURE__*/ T("$ZodString", (e, t) => {
	k.init(e, t), e._zod.pattern = t.pattern ?? pn, e._zod.parse = (n, r) => {
		if (t.coerce) try {
			n.value = String(n.value);
		} catch {}
		return typeof n.value == "string" || n.issues.push({
			expected: "string",
			code: "invalid_type",
			input: n.value,
			inst: e
		}), n;
	};
}), A = /*@__PURE__*/ T("$ZodStringFormat", (e, t) => {
	On.init(e, t), Vn.init(e, t);
}), Hn = /*@__PURE__*/ T("$ZodGUID", (e, t) => {
	t.pattern ??= qt, A.init(e, t);
}), Un = /*@__PURE__*/ T("$ZodUUID", (e, t) => {
	if (t.version) {
		let e = {
			v1: 1,
			v2: 2,
			v3: 3,
			v4: 4,
			v5: 5,
			v6: 6,
			v7: 7,
			v8: 8
		}[t.version];
		if (e === void 0) throw Error(`Invalid UUID version: "${t.version}"`);
		t.pattern ??= Jt(e);
	} else t.pattern ??= Jt();
	A.init(e, t);
}), Wn = /*@__PURE__*/ T("$ZodEmail", (e, t) => {
	t.pattern ??= Yt, A.init(e, t);
});
function Gn(e) {
	try {
		return typeof URL < "u" && typeof URL.canParse == "function" ? URL.canParse(e) : (new URL(e), !0);
	} catch {
		return !1;
	}
}
function Kn(e, t) {
	return !("normalize" in t) && !("hostname" in t) && !("protocol" in t) ? Gn(e) || 2 : qn(e, t);
}
function qn(e, t) {
	if (!t.normalize && t.protocol?.source === an.source && !/^https?:\/\//i.test(e)) return 1;
	try {
		if (typeof URL < "u") {
			let t = URL;
			if (typeof t.parse == "function") return t.parse(e) ?? 2;
		}
		return new URL(e);
	} catch {
		return 2;
	}
}
var Jn = /[\t\n\r]/g;
function Yn(e) {
	return e.replace(Jn, "");
}
function Xn(e, t) {
	return t.lastIndex = 0, t.test(e.hostname);
}
function Zn(e, t) {
	return t.lastIndex = 0, t.test(e.protocol.endsWith(":") ? e.protocol.slice(0, -1) : e.protocol);
}
var Qn = /*@__PURE__*/ T("$ZodURL", (e, t) => {
	A.init(e, t), e._zod.check = (n) => {
		try {
			let r = n.value.trim(), i = Kn(r, t);
			if (i === 1) {
				n.issues.push({
					code: "invalid_format",
					format: "url",
					note: "Invalid URL format",
					input: n.value,
					inst: e,
					continue: !t.abort
				});
				return;
			}
			if (i === 2) {
				n.issues.push({
					code: "invalid_format",
					format: "url",
					input: n.value,
					inst: e,
					continue: !t.abort
				});
				return;
			}
			if (i === !0) {
				n.value = Yn(r);
				return;
			}
			t.hostname && !Xn(i, t.hostname) && n.issues.push({
				code: "invalid_format",
				format: "url",
				note: "Invalid hostname",
				pattern: t.hostname.source,
				input: n.value,
				inst: e,
				continue: !t.abort
			}), t.protocol && !Zn(i, t.protocol) && n.issues.push({
				code: "invalid_format",
				format: "url",
				note: "Invalid protocol",
				pattern: t.protocol.source,
				input: n.value,
				inst: e,
				continue: !t.abort
			}), n.value = t.normalize ? i.href : Yn(r);
			return;
		} catch {
			n.issues.push({
				code: "invalid_format",
				format: "url",
				input: n.value,
				inst: e,
				continue: !t.abort
			});
		}
	};
}), $n = /*@__PURE__*/ T("$ZodEmoji", (e, t) => {
	t.pattern ??= Zt(), A.init(e, t);
}), er = /*@__PURE__*/ T("$ZodNanoID", (e, t) => {
	if (t.length !== void 0 && (!Number.isInteger(t.length) || t.length < 1)) throw Error(`Invalid nanoid length: ${t.length}`);
	t.pattern ??= t.length === void 0 ? Wt : Gt(t.length), A.init(e, t);
}), tr = /*@__PURE__*/ T("$ZodCUID", (e, t) => {
	t.pattern ??= zt, A.init(e, t);
}), nr = /*@__PURE__*/ T("$ZodCUID2", (e, t) => {
	t.pattern ??= Bt, A.init(e, t);
}), rr = /*@__PURE__*/ T("$ZodULID", (e, t) => {
	t.pattern ??= Vt, A.init(e, t);
}), ir = /*@__PURE__*/ T("$ZodXID", (e, t) => {
	t.pattern ??= Ht, A.init(e, t);
}), ar = /*@__PURE__*/ T("$ZodKSUID", (e, t) => {
	t.pattern ??= Ut, A.init(e, t);
}), or = /*@__PURE__*/ T("$ZodISODateTime", (e, t) => {
	t.pattern ??= fn(t), A.init(e, t);
}), sr = /*@__PURE__*/ T("$ZodISODate", (e, t) => {
	t.pattern ??= ln, A.init(e, t);
}), cr = /*@__PURE__*/ T("$ZodISOTime", (e, t) => {
	t.pattern ??= dn(t), A.init(e, t);
}), lr = /*@__PURE__*/ T("$ZodISODuration", (e, t) => {
	t.pattern ??= Kt, A.init(e, t);
}), ur = /*@__PURE__*/ T("$ZodIPv4", (e, t) => {
	t.pattern ??= Qt, A.init(e, t);
}), dr = /^[0-9a-fA-F:.]+$/;
function fr(e) {
	return dr.test(e) ? Gn(`http://[${e}]`) : !1;
}
var pr = /*@__PURE__*/ T("$ZodIPv6", (e, t) => {
	t.pattern ??= $t, A.init(e, t), e._zod.check = (n) => {
		fr(n.value) || n.issues.push({
			code: "invalid_format",
			format: "ipv6",
			input: n.value,
			inst: e,
			continue: !t.abort
		});
	};
}), mr = /*@__PURE__*/ T("$ZodCIDRv4", (e, t) => {
	t.pattern ??= en, A.init(e, t);
});
function hr(e) {
	let t = e.split("/");
	if (t.length !== 2) return !1;
	let [n, r] = t;
	if (!r) return !1;
	let i = Number(r);
	return `${i}` !== r || i < 0 || i > 128 ? !1 : fr(n);
}
var gr = /*@__PURE__*/ T("$ZodCIDRv6", (e, t) => {
	t.pattern ??= tn, A.init(e, t), e._zod.check = (n) => {
		hr(n.value) || n.issues.push({
			code: "invalid_format",
			format: "cidrv6",
			input: n.value,
			inst: e,
			continue: !t.abort
		});
	};
});
function _r(e) {
	if (e === "") return !0;
	if (/\s/.test(e) || e.length % 4 != 0) return !1;
	try {
		return atob(e), !0;
	} catch {
		return !1;
	}
}
var vr = /^[0-9a-zA-Z+/]*={0,2}$/, yr = /*@__PURE__*/ T("$ZodBase64", (e, t) => {
	t.pattern ??= vr, A.init(e, t), e._zod.check = (n) => {
		_r(n.value) || n.issues.push({
			code: "invalid_format",
			format: "base64",
			input: n.value,
			inst: e,
			continue: !t.abort
		});
	};
}), br = /^[A-Za-z0-9_-]*$/;
function xr(e) {
	if (!br.test(e)) return !1;
	let t = e.replace(/[-_]/g, (e) => e === "-" ? "+" : "/");
	return _r(t.padEnd(Math.ceil(t.length / 4) * 4, "="));
}
var Sr = /*@__PURE__*/ T("$ZodBase64URL", (e, t) => {
	t.pattern ??= br, A.init(e, t), e._zod.check = (n) => {
		xr(n.value) || n.issues.push({
			code: "invalid_format",
			format: "base64url",
			input: n.value,
			inst: e,
			continue: !t.abort
		});
	};
}), Cr = /*@__PURE__*/ T("$ZodE164", (e, t) => {
	t.pattern ??= on, A.init(e, t);
});
function wr(e, t = null) {
	try {
		let n = e.split(".");
		if (n.length !== 3) return !1;
		let [r] = n;
		if (!r) return !1;
		let i = JSON.parse(atob(r));
		return !("typ" in i && i?.typ !== "JWT" || !i.alg || t && (!("alg" in i) || i.alg !== t));
	} catch {
		return !1;
	}
}
var Tr = /*@__PURE__*/ T("$ZodJWT", (e, t) => {
	A.init(e, t), e._zod.check = (n) => {
		wr(n.value, t.alg) || n.issues.push({
			code: "invalid_format",
			format: "jwt",
			input: n.value,
			inst: e,
			continue: !t.abort
		});
	};
}), Er = /*@__PURE__*/ T("$ZodNumber", (e, t) => {
	k.init(e, t), e._zod.pattern = hn, e._zod.parse = (n, r) => {
		if (t.coerce) try {
			n.value = Number(n.value);
		} catch {}
		let i = n.value;
		if (typeof i == "number" && !Number.isNaN(i) && Number.isFinite(i)) return n;
		let a = typeof i == "number" ? Number.isNaN(i) ? "NaN" : Number.isFinite(i) ? void 0 : String(i) : void 0;
		return n.issues.push({
			expected: "number",
			code: "invalid_type",
			input: i,
			inst: e,
			...a ? { received: a } : {}
		}), n;
	};
}), Dr = /*@__PURE__*/ T("$ZodNumberFormat", (e, t) => {
	wn.init(e, t), Er.init(e, t);
}), Or = /*@__PURE__*/ T("$ZodBoolean", (e, t) => {
	k.init(e, t), e._zod.pattern = gn, e._zod.parse = (n, r) => {
		if (t.coerce) try {
			n.value = !!n.value;
		} catch {}
		let i = n.value;
		return typeof i == "boolean" || n.issues.push({
			expected: "boolean",
			code: "invalid_type",
			input: i,
			inst: e
		}), n;
	};
}), kr = /*@__PURE__*/ T("$ZodUnknown", (e, t) => {
	k.init(e, t), e._zod.parse = (e) => e;
}), Ar = /*@__PURE__*/ T("$ZodNever", (e, t) => {
	k.init(e, t), e._zod.parse = (t, n) => (t.issues.push({
		expected: "never",
		code: "invalid_type",
		input: t.value,
		inst: e
	}), t);
});
function jr(e, t) {
	let n = ze(e._zod.def.checks);
	if (!n.length) return;
	let r = Math.min(...n.map((e) => e[0])), i = e._zod.parse;
	e._zod.parse = (n, a) => {
		let o = t(n.value);
		if (o > r && !a?.skipChecks && a?.direction !== "backward") {
			for (let [t, r] of ze(e._zod.def.checks)) if (o > t && r._zod.def.when(n)) {
				let t = n.issues.length;
				return r._zod.check(n), n.issues[t].continue = !1, Be(n.issues, t, e), n;
			}
		}
		return i(n, a);
	};
}
var Mr = (e) => Array.isArray(e) ? e.length : -1;
function Nr(e, t, n) {
	e.issues.length && t.issues.push(...C(n, e.issues)), t.value[n] = e.value;
}
var Pr = /*@__PURE__*/ T("$ZodArray", (e, t) => {
	k.init(e, t);
	let n = E.memoizer;
	n?.attach(e), e._zod.parse = (r, i) => {
		let a = r.value;
		if (!Array.isArray(a)) return r.issues.push({
			expected: "array",
			code: "invalid_type",
			input: a,
			inst: e
		}), r;
		r.value = n ? n.alloc(e, r, Array(a.length), i) : Array(a.length);
		let o = [], s = i?.abortEarly;
		for (let e = 0; e < a.length; e++) {
			let n = a[e], c = t.element._zod.run({
				value: n,
				issues: []
			}, i);
			if (c instanceof Promise) o.push(c.then((t) => Nr(t, r, e)));
			else if (Nr(c, r, e), s && c.issues.length !== 0 && S(c)) break;
		}
		return o.length ? Promise.all(o).then(() => r) : r;
	}, jr(e, Mr);
});
function Fr(e, t, n, r, i, a) {
	let o = n in r, s = a === "optional";
	if (o || !s || i !== "optional") {
		if (e.issues.length) {
			if (i !== void 0 && s && !o) return;
			t.issues.push(...C(n, e.issues));
		}
		!o && i === void 0 ? e.issues.length || t.issues.push({
			code: "invalid_type",
			expected: "nonoptional",
			input: void 0,
			path: [n]
		}) : e.value === void 0 ? (o || i === "defaulted" && !s) && (t.value[n] = void 0) : t.value[n] = e.value;
	}
}
var Ir = [];
function Lr(e) {
	let t = Object.keys(e.shape), n = Object.getOwnPropertySymbols(e.shape), r = n.length ? n : Ir, i = r.length ? [...t, ...r] : t;
	for (let t of i) if (!e.shape?.[t]?._zod?.traits?.has("$ZodType")) throw Error(`Invalid element at key "${String(t)}": expected a Zod schema`);
	let a = Te(e.shape);
	return {
		...e,
		allKeys: i,
		symbolKeys: r,
		keySet: new Set(t),
		numKeys: t.length,
		optionalKeys: new Set(a)
	};
}
function Rr(e, t, n, r, i, a, o) {
	let s = [], c = i.keySet, l = i.catchall._zod, u = l.def.type, d = l.optin, f = l.optout, p = 0;
	for (let i in t) {
		if (o && n.issues.length !== p) {
			if (S(n, p)) break;
			p = n.issues.length;
		}
		if (c.has(i)) continue;
		if (i === "__proto__") {
			u === "never" && s.push(i);
			continue;
		}
		if (u === "never") {
			s.push(i);
			continue;
		}
		let a = l.run({
			value: t[i],
			issues: []
		}, r);
		a instanceof Promise ? e.push(a.then((e) => Fr(e, n, i, t, d, f))) : Fr(a, n, i, t, d, f);
	}
	return s.length && n.issues.push({
		code: "unrecognized_keys",
		keys: s,
		input: t,
		inst: a,
		continue: !0
	}), e.length ? Promise.all(e).then(() => n) : n;
}
var zr = /*@__PURE__*/ T("$ZodObject", (e, t) => {
	k.init(e, t);
	let n = Object.getOwnPropertyDescriptor(t, "shape"), r = n?.get ? n.get.raw : t.shape ?? {};
	if (r) {
		let e = () => {
			let n = { ...r };
			return Object.defineProperty(t, "shape", { value: n }), e.raw = n, n;
		};
		e.raw = r, Object.defineProperty(t, "shape", { get: e });
	}
	let i = oe(() => Lr(t));
	w(e, "propValues", (e) => {
		let t = e.def.shape, n = {};
		for (let e in t) {
			let r = t[e]._zod;
			if (r.values) {
				Object.prototype.hasOwnProperty.call(n, e) || _(n, e, /* @__PURE__ */ new Set());
				for (let t of r.values) n[e].add(t);
				r.optin !== void 0 && n[e].add(void 0);
			}
		}
		return n;
	});
	let a = ve, o = t.catchall, s, c = E.memoizer;
	c?.attach(e), e._zod.parse = (t, n) => {
		s ??= i.value;
		let r = t.value;
		if (!a(r)) return t.issues.push({
			expected: "object",
			code: "invalid_type",
			input: r,
			inst: e
		}), t;
		t.value = c ? c.alloc(e, t, {}, n) : {};
		let l = [], u = s.shape, d = n?.abortEarly, f = t.issues.length;
		for (let e of s.allKeys) {
			if (d && t.issues.length !== f) {
				if (S(t, f)) break;
				f = t.issues.length;
			}
			if (e === "__proto__") continue;
			let i = u[e], a = i._zod.optin, o = i._zod.optout, s = i._zod.run({
				value: r[e],
				issues: []
			}, n);
			s instanceof Promise ? l.push(s.then((n) => Fr(n, t, e, r, a, o))) : Fr(s, t, e, r, a, o);
		}
		return o ? Rr(l, r, t, n, i.value, e, d === !0) : l.length ? Promise.all(l).then(() => t) : t;
	};
}), Br = /*@__PURE__*/ T("$ZodObjectJIT", (e, t) => {
	zr.init(e, t);
	let n = e._zod.parse, r = oe(() => Lr(t)), i = E.memoizer, a = (t) => {
		let n = r.value, a = n.symbolKeys, o = new In(["payload", "ctx"], {
			shape: t,
			inst: e,
			memo: i,
			syms: a
		}), s = (e) => `shape[${e}]._zod.run({ value: input[${e}], issues: [] }, ctx)`, c = (e, t) => `
          let ${e}_ab = false;
          for (let i = 0; i < ${e}.issues.length; i++) {
            const iss = ${e}.issues[i];
            iss.path = iss.path ? [${t}, ...iss.path] : [${t}];
            payload.issues.push(iss);
            if (iss.continue !== true) ${e}_ab = true;
          }
          if (${e}_ab && ctx && ctx.abortEarly) {
            payload.value = newResult;
            return payload;
          }`;
		o.write("const input = payload.value;");
		let l = Object.create(null), u = 0;
		for (let e of n.allKeys) l[e] = `key_${u++}`;
		o.write(i ? "const newResult = memo.alloc(inst, payload, {}, ctx);" : "const newResult = {};");
		for (let e of n.allKeys) {
			if (e === "__proto__") continue;
			let n = l[e], r = typeof e == "symbol" ? `syms[${a.indexOf(e)}]` : he(e), i = `${r} in input`, u = t[e], d = u?._zod?.optin, f = d !== void 0, p = u?._zod?.optout === "optional";
			if (o.write(`const ${n} = ${s(r)};`), f && p) {
				let e = d === "optional" ? `${n}_present` : `${n}.value !== undefined || ${n}_present`;
				o.write(`
        const ${n}_present = ${i};
        if (!${n}.issues.length || ${n}_present) {
          if (${n}.issues.length) {${c(n, r)}
          }

          if (${e}) {
            newResult[${r}] = ${n}.value;
          }
        }

      `);
			} else f ? (o.write(`
        if (${n}.issues.length) {${c(n, r)}
        }
      `), d === "defaulted" ? o.write(`newResult[${r}] = ${n}.value;`) : o.write(`
        if (${n}.value !== undefined || ${i}) {
          newResult[${r}] = ${n}.value;
        }
      `)) : o.write(`
        const ${n}_present = ${i};
        if (${n}.issues.length) {${c(n, r)}
        }
        if (!${n}_present && !${n}.issues.length) {
          payload.issues.push({
            code: "invalid_type",
            expected: "nonoptional",
            input: undefined,
            path: [${r}]
          });
          if (ctx && ctx.abortEarly) {
            payload.value = newResult;
            return payload;
          }
        }

        if (${n}_present) {
          newResult[${r}] = ${n}.value;
        }

      `);
		}
		return o.write("payload.value = newResult;"), o.write("return payload;"), o.compile();
	}, o, s = ve, c = !E.jitless, l = c && ye.value, u = t.catchall, d;
	e._zod.parse = (i, f) => {
		d ??= r.value;
		let p = i.value;
		return s(p) ? c && l && f?.async === !1 && f.jitless !== !0 ? (o ||= a(t.shape), i = o(i, f), u ? Rr([], p, i, f, d, e, f?.abortEarly === !0) : i) : n(i, f) : (i.issues.push({
			expected: "object",
			code: "invalid_type",
			input: p,
			inst: e
		}), i);
	};
});
function Vr(e, t, n, r) {
	for (let n of e) if (n.issues.length === 0) return t.value = n.value, t;
	let i = e.filter((e) => !S(e));
	return i.length === 1 ? (t.value = i[0].value, i[0]) : (t.issues.push({
		code: "invalid_union",
		input: t.value,
		inst: n,
		errors: e.map((e) => e.issues.map((e) => Ve(e, r, D())))
	}), t);
}
var Hr = /*@__PURE__*/ T("$ZodUnion", (e, t) => {
	k.init(e, t), w(e, "optin", (e) => e.def.options.some((e) => e._zod.optin === "defaulted") ? "defaulted" : e.def.options.some((e) => e._zod.optin !== void 0) ? "optional" : void 0), w(e, "optout", (e) => e.def.options.some((e) => e._zod.optout === "optional") ? "optional" : void 0), w(e, "values", (e) => {
		if (e.def.options.every((e) => e._zod.values)) return new Set(e.def.options.flatMap((e) => Array.from(e._zod.values)));
	}), w(e, "pattern", (e) => {
		if (e.def.options.every((e) => e._zod.pattern)) {
			let t = e.def.options.map((e) => e._zod.pattern);
			return RegExp(`^(${t.map((e) => ce(e.source)).join("|")})$`);
		}
	});
	let n = t.options.length === 1 ? t.options[0]._zod.run : null;
	e._zod.parse = (r, i) => {
		if (n) return n(r, i);
		let a = !1, o = [];
		for (let e of t.options) {
			let t = e._zod.run({
				value: r.value,
				issues: []
			}, i);
			if (t instanceof Promise) o.push(t), a = !0;
			else {
				if (t.issues.length === 0) return t;
				o.push(t);
			}
		}
		return a ? Promise.all(o).then((t) => Vr(t, r, e, i)) : Vr(o, r, e, i);
	};
});
function Ur(e) {
	let t = /* @__PURE__ */ new Map();
	for (let n of e.options) {
		let r = n._zod.propValues?.[e.discriminator];
		if (!r || r.size === 0) throw Error(`Invalid discriminated union option at index "${e.options.indexOf(n)}"`);
		for (let e of r) if (t.has(e)) {
			if (e !== void 0) throw Error(`Duplicate discriminator value "${String(e)}"`);
			t.set(e, null);
		} else t.set(e, n);
	}
	return t;
}
var Wr = /*@__PURE__*/ T("$ZodDiscriminatedUnion", (e, t) => {
	t.inclusive = !1, Hr.init(e, t);
	let n = e._zod.parse;
	w(e, "propValues", (e) => {
		let t = {}, n = 0;
		for (let r of e.def.options) {
			let i = r._zod.propValues;
			if (!i || Object.keys(i).length === 0) throw Error(`Invalid discriminated union option at index "${e.def.options.indexOf(r)}"`);
			i[e.def.discriminator]?.has(void 0) && n++;
			for (let [e, n] of Object.entries(i)) {
				Object.prototype.hasOwnProperty.call(t, e) || _(t, e, /* @__PURE__ */ new Set());
				for (let r of n) t[e].add(r);
			}
		}
		return !e.def.unionFallback && n > 1 && t[e.def.discriminator]?.delete(void 0), t;
	}), t.options.forEach((e, n) => {
		let r = ue(e._zod.def);
		if (r && !Object.prototype.hasOwnProperty.call(r, t.discriminator)) throw Error(`Invalid discriminated union option at index "${n}"`);
	});
	let r = oe(() => Ur(t));
	e._zod.parse = (i, a) => {
		let o = i.value;
		if (!ve(o)) return i.issues.push({
			code: "invalid_type",
			expected: "object",
			input: o,
			inst: e
		}), i;
		let s = o?.[t.discriminator], c = r.value.get(s);
		return c && (s !== void 0 || a.direction !== "backward") ? c._zod.run(i, a) : t.unionFallback || a.direction === "backward" ? n(i, a) : (i.issues.push({
			code: "invalid_union",
			errors: [],
			note: "No matching discriminator",
			discriminator: t.discriminator,
			options: Array.from(r.value.keys()).filter((e) => r.value.get(e) !== null),
			input: o,
			path: [t.discriminator],
			inst: e
		}), i);
	};
}), Gr = /*@__PURE__*/ T("$ZodIntersection", (e, t) => {
	k.init(e, t), e._zod.parse = (e, n) => {
		let r = e.value, i = t.left._zod.run({
			value: r,
			issues: []
		}, n), a = t.right._zod.run({
			value: r,
			issues: []
		}, n);
		return i instanceof Promise || a instanceof Promise ? Promise.all([i, a]).then(([t, n]) => qr(e, t, n)) : qr(e, i, a);
	};
});
function Kr(e, t) {
	if (e === t || e instanceof Date && t instanceof Date && +e == +t) return {
		valid: !0,
		data: e
	};
	if (be(e) && be(t)) {
		let n = Object.keys(t), r = Object.keys(e).filter((e) => n.indexOf(e) !== -1), i = {
			...e,
			...t
		};
		Object.prototype.hasOwnProperty.call(i, "__proto__") && delete i.__proto__;
		for (let n of r) {
			if (n === "__proto__") continue;
			let r = Kr(e[n], t[n]);
			if (!r.valid) return {
				valid: !1,
				mergeErrorPath: [n, ...r.mergeErrorPath]
			};
			i[n] = r.data;
		}
		return {
			valid: !0,
			data: i
		};
	}
	if (Array.isArray(e) && Array.isArray(t)) {
		if (e.length !== t.length) return {
			valid: !1,
			mergeErrorPath: []
		};
		let n = [];
		for (let r = 0; r < e.length; r++) {
			let i = Kr(e[r], t[r]);
			if (!i.valid) return {
				valid: !1,
				mergeErrorPath: [r, ...i.mergeErrorPath]
			};
			n.push(i.data);
		}
		return {
			valid: !0,
			data: n
		};
	}
	return {
		valid: !1,
		mergeErrorPath: []
	};
}
function qr(e, t, n) {
	let r = /* @__PURE__ */ new Map(), i, a = /* @__PURE__ */ new Map(), o = (e, t) => {
		let n;
		if (e.code === "unrecognized_keys" && !e.path?.length) i ??= e, n = e.keys;
		else if (e.code === "invalid_key" && e.origin === "record" && e.path?.length === 1) {
			let t = String(e.path[0]);
			a.has(t) || a.set(t, e), n = [t];
		} else return !1;
		for (let e of n) r.has(e) || r.set(e, {}), r.get(e)[t] = !0;
		return !0;
	};
	for (let n of t.issues) o(n, "l") || e.issues.push(n);
	for (let t of n.issues) o(t, "r") || e.issues.push(t);
	let s = [...r].filter(([, e]) => e.l && e.r).map(([e]) => e);
	if (s.length) {
		let t = i ? s.filter((e) => i.keys.includes(e)) : [];
		t.length && e.issues.push({
			...i,
			keys: t
		});
		for (let n of s) !t.includes(n) && a.has(n) && e.issues.push(a.get(n));
	}
	let c = Kr(t.value, n.value);
	if (!c.valid) {
		if (S(e)) return e;
		throw Error(`Unmergable intersection. Error path: ${JSON.stringify(c.mergeErrorPath)}`);
	}
	return e.value = c.data, e;
}
var Jr = /*@__PURE__*/ T("$ZodTuple", (e, t) => {
	k.init(e, t);
	let n = t.items, r = E.memoizer;
	r?.attach(e), e._zod.parse = (i, a) => {
		let o = i.value;
		if (!Array.isArray(o)) return i.issues.push({
			input: o,
			inst: e,
			expected: "tuple",
			code: "invalid_type"
		}), i;
		i.value = r ? r.alloc(e, i, [], a) : [];
		let s = [], c = Yr(n, "optin"), l = Yr(n, "optout");
		if (!t.rest) {
			if (o.length < c) return i.issues.push({
				code: "too_small",
				minimum: c,
				inclusive: !0,
				input: o,
				inst: e,
				origin: "array"
			}), i;
			o.length > n.length && i.issues.push({
				code: "too_big",
				maximum: n.length,
				inclusive: !0,
				input: o,
				inst: e,
				origin: "array"
			});
		}
		let u = Array(n.length), d = t.rest ? a?.abortEarly : void 0, f = !1;
		for (let e = 0; e < n.length; e++) {
			let t = n[e]._zod.run({
				value: o[e],
				issues: []
			}, a);
			t instanceof Promise ? s.push(t.then((t) => {
				u[e] = t;
			})) : (u[e] = t, d && !f && t.issues.length && (f = S(t)));
		}
		if (t.rest && !f) {
			let e = n.length - 1, r = o.slice(n.length), c = i.issues.length;
			for (let n of r) {
				if (d && i.issues.length !== c) {
					if (S(i, c)) break;
					c = i.issues.length;
				}
				e++;
				let r = t.rest._zod.run({
					value: n,
					issues: []
				}, a);
				r instanceof Promise ? s.push(r.then((t) => Xr(t, i, e))) : Xr(r, i, e);
			}
		}
		return s.length ? Promise.all(s).then(() => Zr(u, i, n, o, l)) : Zr(u, i, n, o, l);
	};
});
function Yr(e, t) {
	for (let n = e.length - 1; n >= 0; n--) if (!(t === "optin" ? e[n]._zod.optin !== void 0 : e[n]._zod.optout === "optional")) return n + 1;
	return 0;
}
function Xr(e, t, n) {
	e.issues.length && t.issues.push(...C(n, e.issues)), t.value[n] = e.value;
}
function Zr(e, t, n, r, i) {
	for (let a = 0; a < n.length; a++) {
		let o = e[a], s = a < r.length;
		if (!s && a >= i && n[a]._zod.optin === "optional") {
			t.value.length = a;
			break;
		}
		if (o.issues.length) {
			if (!s && a >= i) {
				t.value.length = a;
				break;
			}
			t.issues.push(...C(a, o.issues));
		}
		t.value[a] = o.value;
	}
	for (let e = t.value.length - 1; e >= r.length && n[e]._zod.optout === "optional" && t.value[e] === void 0; e--) t.value.length = e;
	return t;
}
var Qr = /*@__PURE__*/ T("$ZodRecord", (e, t) => {
	k.init(e, t);
	let n = E.memoizer;
	n?.attach(e), e._zod.parse = (r, i) => {
		let a = r.value;
		if (!be(a)) return r.issues.push({
			expected: "record",
			code: "invalid_type",
			input: a,
			inst: e
		}), r;
		let o = [], s = t.keyType._zod.values;
		if (s && !t.partial) {
			r.value = n ? n.alloc(e, r, {}, i) : {};
			let c = /* @__PURE__ */ new Set();
			for (let n of s) if (typeof n == "string" || typeof n == "number" || typeof n == "symbol") {
				if (c.add(typeof n == "number" ? n.toString() : n), n === "__proto__") continue;
				let s = t.keyType._zod.run({
					value: n,
					issues: []
				}, i);
				if (s instanceof Promise) throw Error("Async schemas not supported in object keys currently");
				if (s.issues.length) {
					r.issues.push({
						code: "invalid_key",
						origin: "record",
						issues: s.issues.map((e) => Ve(e, i, D())),
						input: n,
						path: [n],
						inst: e
					});
					continue;
				}
				let l = s.value;
				if (l === "__proto__") continue;
				let u = t.valueType._zod.run({
					value: a[n],
					issues: []
				}, i);
				u instanceof Promise ? o.push(u.then((e) => {
					e.issues.length && r.issues.push(...C(n, e.issues)), r.value[l] = e.value;
				})) : (u.issues.length && r.issues.push(...C(n, u.issues)), r.value[l] = u.value);
			}
			let l;
			for (let e in a) if (!c.has(e)) {
				if (t.mode === "loose") {
					if (e === "__proto__") continue;
					r.value[e] = a[e];
				} else l ??= [], l.push(e);
			}
			l && l.length > 0 && r.issues.push({
				code: "unrecognized_keys",
				input: a,
				inst: e,
				keys: l,
				continue: !0
			});
		} else {
			r.value = n ? n.alloc(e, r, {}, i) : {};
			let c;
			for (let n of Reflect.ownKeys(a)) {
				if (n === "__proto__" || !Object.prototype.propertyIsEnumerable.call(a, n)) continue;
				let l = t.keyType._zod.run({
					value: n,
					issues: []
				}, i);
				if (l instanceof Promise) throw Error("Async schemas not supported in object keys currently");
				if (typeof n == "string" && hn.test(n) && l.issues.length) {
					let e = t.keyType._zod.run({
						value: Number(n),
						issues: []
					}, i);
					if (e instanceof Promise) throw Error("Async schemas not supported in object keys currently");
					e.issues.length === 0 && (l = e);
				}
				if (l.issues.length) {
					t.mode === "loose" ? r.value[n] = a[n] : s ? (c ??= [], c.push(n)) : r.issues.push({
						code: "invalid_key",
						origin: "record",
						issues: l.issues.map((e) => Ve(e, i, D())),
						input: n,
						path: [n],
						inst: e
					});
					continue;
				}
				let u = l.value;
				if (u === "__proto__") continue;
				let d = t.valueType._zod.run({
					value: a[n],
					issues: []
				}, i);
				d instanceof Promise ? o.push(d.then((e) => {
					e.issues.length && r.issues.push(...C(n, e.issues)), r.value[u] = e.value;
				})) : (d.issues.length && r.issues.push(...C(n, d.issues)), r.value[u] = d.value);
			}
			c && c.length > 0 && r.issues.push({
				code: "unrecognized_keys",
				input: a,
				inst: e,
				keys: c,
				continue: !0
			});
		}
		return o.length ? Promise.all(o).then(() => r) : r;
	};
}), $r = /*@__PURE__*/ T("$ZodEnum", (e, t) => {
	k.init(e, t);
	let n = ne(t.entries), r = new Set(n);
	e._zod.values = r, w(e, "pattern", (e) => {
		let t = ne(e.def.entries).filter((e) => Se.has(typeof e));
		return RegExp(t.length ? `^(${t.map((e) => Ce(e.toString())).join("|")})$` : "^[^\\s\\S]$");
	}), e._zod.parse = (t, i) => {
		let a = t.value;
		return r.has(a) || t.issues.push({
			code: "invalid_value",
			values: n,
			input: a,
			inst: e
		}), t;
	};
}), ei = /*@__PURE__*/ T("$ZodLiteral", (e, t) => {
	k.init(e, t);
	let n = new Set(t.values);
	e._zod.values = n, w(e, "pattern", (e) => {
		let t = e.def.values;
		return RegExp(t.length ? `^(${t.map((e) => typeof e == "string" ? Ce(e) : e ? Ce(e.toString()) : String(e)).join("|")})$` : "^[^\\s\\S]$");
	}), e._zod.parse = (r, i) => {
		let a = r.value;
		return n.has(a) || r.issues.push({
			code: "invalid_value",
			values: t.values,
			input: a,
			inst: e
		}), r;
	};
}), ti = /*@__PURE__*/ T("$ZodTransform", (e, t) => {
	k.init(e, t), e._zod.optin = "optional", E.memoizer?.guard(e), e._zod.parse = (n, r) => {
		if (r.direction === "backward") throw new ut(e.constructor.name);
		let i = t.transform(n.value, n);
		if (r.async) return (i instanceof Promise ? i : Promise.resolve(i)).then((e) => (n.value = e, n));
		if (i instanceof Promise) throw new lt();
		return n.value = i, n;
	};
});
function ni(e, t) {
	return e.value = t.issues.length ? void 0 : t.value, e;
}
var ri = /*@__PURE__*/ T("$ZodOptional", (e, t) => {
	k.init(e, t), w(e, "optin", (e) => e.def.innerType._zod.optin === "defaulted" ? "defaulted" : "optional"), e._zod.optout = "optional", w(e, "values", (e) => {
		let t = e.def.innerType._zod.values;
		return t ? /* @__PURE__ */ new Set([...t, void 0]) : void 0;
	}), w(e, "pattern", (e) => {
		let t = e.def.innerType._zod.pattern;
		return t ? RegExp(`^(${ce(t.source)})?$`) : void 0;
	}), e._zod.parse = (e, n) => {
		if (e.value === void 0) {
			if (t.innerType._zod.optin !== "defaulted") return e;
			let r = t.innerType._zod.run({
				value: e.value,
				issues: []
			}, n);
			return r instanceof Promise ? r.then((t) => ni(e, t)) : ni(e, r);
		}
		return t.innerType._zod.run(e, n);
	};
}), ii = /*@__PURE__*/ T("$ZodExactOptional", (e, t) => {
	ri.init(e, t), w(e, "values", (e) => e.def.innerType._zod.values), w(e, "pattern", (e) => e.def.innerType._zod.pattern), e._zod.parse = (e, n) => t.innerType._zod.run(e, n);
}), ai = /*@__PURE__*/ T("$ZodNullable", (e, t) => {
	k.init(e, t), w(e, "optin", (e) => e.def.innerType._zod.optin), w(e, "optout", (e) => e.def.innerType._zod.optout), w(e, "pattern", (e) => {
		let t = e.def.innerType._zod.pattern;
		return t ? RegExp(`^(${ce(t.source)}|null)$`) : void 0;
	}), w(e, "values", (e) => e.def.innerType._zod.values ? /* @__PURE__ */ new Set([...e.def.innerType._zod.values, null]) : void 0), e._zod.parse = (e, n) => e.value === null ? e : t.innerType._zod.run(e, n);
}), oi = /*@__PURE__*/ T("$ZodDefault", (e, t) => {
	k.init(e, t), e._zod.optin = "defaulted", w(e, "values", (e) => e.def.innerType._zod.values), e._zod.parse = (e, n) => {
		if (n.direction === "backward") return t.innerType._zod.run(e, n);
		if (e.value === void 0) return e.value = t.defaultValue, e;
		let r = t.innerType._zod.run(e, n);
		return r instanceof Promise ? r.then((e) => si(e, t)) : si(r, t);
	};
});
function si(e, t) {
	return e.value === void 0 && (e.value = t.defaultValue), e;
}
var ci = /*@__PURE__*/ T("$ZodPrefault", (e, t) => {
	k.init(e, t), e._zod.optin = "defaulted", w(e, "values", (e) => e.def.innerType._zod.values), e._zod.parse = (e, n) => (n.direction === "backward" || e.value === void 0 && (e.value = t.defaultValue), t.innerType._zod.run(e, n));
}), li = /*@__PURE__*/ T("$ZodNonOptional", (e, t) => {
	k.init(e, t), w(e, "values", (e) => {
		let t = e.def.innerType._zod.values;
		return t ? new Set([...t].filter((e) => e !== void 0)) : void 0;
	}), e._zod.parse = (n, r) => {
		let i = t.innerType._zod.run(n, r);
		return i instanceof Promise ? i.then((t) => ui(t, e)) : ui(i, e);
	};
});
function ui(e, t) {
	return !e.issues.length && e.value === void 0 && e.issues.push({
		code: "invalid_type",
		expected: "nonoptional",
		input: e.value,
		inst: t
	}), e;
}
function di(e, t, n, r) {
	return t.issues.length ? (e.value = n.catchValue({
		...t,
		value: e.value,
		error: { issues: t.issues.map((e) => Ve(e, r, D())) },
		input: e.value
	}), e) : (e.value = t.value, t.memo && (e.memo = !0), e);
}
var fi = /*@__PURE__*/ T("$ZodCatch", (e, t) => {
	k.init(e, t), w(e, "optin", (e) => e.def.innerType._zod.optin === "defaulted" ? "defaulted" : "optional"), w(e, "optout", (e) => e.def.innerType._zod.optout), w(e, "values", (e) => e.def.innerType._zod.values), e._zod.parse = (e, n) => {
		if (n.direction === "backward") return t.innerType._zod.run(e, n);
		let r = t.innerType._zod.run({
			value: e.value,
			issues: []
		}, n);
		return r instanceof Promise ? r.then((r) => di(e, r, t, n)) : di(e, r, t, n);
	};
}), pi = /*@__PURE__*/ T("$ZodPipe", (e, t) => {
	k.init(e, t), w(e, "values", (e) => e.def.in._zod.values), w(e, "optin", (e) => e.def.in._zod.optin), w(e, "optout", (e) => e.def.out._zod.optout), w(e, "propValues", (e) => e.def.in._zod.propValues), e._zod.parse = (e, n) => {
		if (n.direction === "backward") {
			let r = t.out._zod.run(e, n);
			return r instanceof Promise ? r.then((e) => mi(e, t.in, n)) : mi(r, t.in, n);
		}
		let r = t.in._zod.run(e, n);
		return r instanceof Promise ? r.then((e) => mi(e, t.out, n)) : mi(r, t.out, n);
	};
});
function mi(e, t, n) {
	return e.issues.some((e) => e.code !== "unrecognized_keys") ? (e.aborted = !0, e) : t._zod.run({
		value: e.value,
		issues: e.issues
	}, n);
}
var hi = /*@__PURE__*/ T("$ZodReadonly", (e, t) => {
	k.init(e, t), w(e, "propValues", (e) => e.def.innerType._zod.propValues), w(e, "values", (e) => e.def.innerType._zod.values), w(e, "optin", (e) => e.def.innerType?._zod?.optin), w(e, "optout", (e) => e.def.innerType?._zod?.optout), e._zod.parse = (e, n) => {
		if (n.direction === "backward") return t.innerType._zod.run(e, n);
		let r = t.innerType._zod.run(e, n);
		return r instanceof Promise ? r.then(gi) : gi(r);
	};
});
function gi(e) {
	return e.memo || (e.value = Object.freeze(e.value)), e;
}
var _i = /*@__PURE__*/ T("$ZodCustom", (e, t) => {
	O.init(e, t), k.init(e, t), e._zod.parse = (e, t) => e, e._zod.check = (n) => {
		let r = n.value, i = t.fn(r);
		if (i instanceof Promise) return i.then((t) => vi(t, n, r, e));
		vi(i, n, r, e);
	};
});
function vi(e, t, n, r) {
	if (!e) {
		let e = {
			code: "custom",
			input: n,
			inst: r,
			path: [...r._zod.def.path ?? []],
			continue: !r._zod.def.abort
		};
		r._zod.def.params && (e.params = r._zod.def.params), t.issues.push(Ke(e));
	}
}
// node_modules/zod/v4/core/memoizer.js
var yi = class extends Error {
	constructor() {
		super("Cannot parse a reference cycle that closes through a transform"), this.name = "ZodCyclicError";
	}
}, bi = "~memo", xi = [];
function Si(e) {
	return typeof e == "object" && !!e;
}
function Ci(e) {
	return e.map((e) => e.path ? {
		...e,
		path: e.path.slice()
	} : { ...e });
}
var wi = /*@__PURE__*/ new WeakMap(), Ti = 0, Ei = 1, Di = 2;
function Oi(e, t, n) {
	let r = wi.get(e);
	if (r !== void 0) return r ? Di : Ti;
	if (t.has(e)) return Di;
	t.add(e);
	let i = Ti, a = (e) => {
		if (i !== Di && e?._zod) {
			let r = Oi(e, t, n);
			r > i && (i = r);
		}
	}, o = (e, r) => {
		let i = Ti;
		for (let a of Reflect.ownKeys(e)) {
			let o = Object.getOwnPropertyDescriptor(e, a);
			if (r && !o.enumerable) continue;
			let s = o.get ? Ei : o.value?._zod ? Oi(o.value, t, n) : Ti;
			s > i && (i = s);
		}
		return i;
	}, s = (e) => {
		e > i && (i = e);
	}, c = e._zod.def;
	switch (c.type) {
		case "object": {
			let e = ue(c);
			s(e ? o(e, !0) : Ei), a(c.catchall);
			break;
		}
		case "array":
			a(c.element);
			break;
		case "tuple":
			for (let e of c.items) a(e);
			a(c.rest);
			break;
		case "record":
		case "map":
			a(c.keyType), a(c.valueType);
			break;
		case "set":
			a(c.valueType);
			break;
		case "union":
			for (let e of c.options) a(e);
			break;
		case "intersection":
			a(c.left), a(c.right);
			break;
		case "optional":
		case "nullable":
		case "default":
		case "prefault":
		case "catch":
		case "readonly":
		case "nonoptional":
		case "promise":
		case "success":
			a(c.innerType);
			break;
		case "pipe":
			a(c.in), a(c.out);
			break;
		case "function":
			a(c.input), a(c.output);
			break;
		case "lazy": {
			let r = c._cachedInner ?? (n ? e._zod.innerType : void 0);
			s(r ? Oi(r, t, !1) : Ei);
			break;
		}
		case "template_literal":
		case "string":
		case "number":
		case "int":
		case "boolean":
		case "bigint":
		case "symbol":
		case "undefined":
		case "null":
		case "void":
		case "never":
		case "any":
		case "unknown":
		case "date":
		case "nan":
		case "enum":
		case "literal":
		case "file":
		case "transform":
		case "custom": break;
		default: for (let e in c) {
			let t = Object.getOwnPropertyDescriptor(c, e);
			if (!t || t.get) continue;
			let n = t.value;
			if (n && typeof n == "object") {
				if (n._zod) a(n);
				else if (Array.isArray(n)) for (let e of n) a(e);
			}
		}
	}
	return t.delete(e), ki(e, i);
}
function ki(e, t) {
	return t !== Ei && wi.set(e, t === Di), t;
}
function Ai(e, t) {
	let n = e.buckets.get(t);
	return n || (n = /* @__PURE__ */ new WeakMap(), e.buckets.set(t, n)), n;
}
var ji, Mi = [], Ni = {
	alloc(e, t, n) {
		let r = ji;
		if (!r) return n;
		ji = void 0;
		let i = {
			value: n,
			issues: null
		};
		return r.set(t.value, i), Mi.push(i), n;
	},
	guard(e) {
		var t;
		(t = e._zod).deferred ?? (t.deferred = []), e._zod.deferred.push(() => {
			let t = e._zod.parse, n = (e, n) => {
				if (n.direction !== "backward" && Fi(n, e.value)) throw new yi();
				return t(e, n);
			};
			e._zod.parse = n, e._zod.run === t && (e._zod.run = n);
		});
	},
	attach(e) {
		var t;
		let n, r = !1, i, a;
		(t = e._zod).deferred ?? (t.deferred = []), e._zod.deferred.push(() => {
			let t = e._zod.parse, o = (s, c) => {
				if (n === void 0) {
					let i = Oi(e, /* @__PURE__ */ new Set(), !1);
					if (i === Ti) return e._zod.parse = t, e._zod.run === o && (e._zod.run = t), t(s, c);
					i === Di || r ? n = !0 : r = !0;
				}
				let l = s.value;
				if (!Si(l)) return t(s, c);
				let u = c[bi];
				u || (u = {
					buckets: /* @__PURE__ */ new WeakMap(),
					backEdges: void 0
				}, c[bi] = u);
				let d;
				i === c ? d = a : (d = Ai(u, e), i = c, a = d);
				let f = d.get(l);
				if (f) return s.value = f.value, f.issues ? f.issues.length && s.issues.push(...Ci(f.issues)) : (s.memo = !0, u.backEdges ?? (u.backEdges = /* @__PURE__ */ new WeakSet()), u.backEdges.add(f.value)), s;
				ji = d;
				let p = Mi.length, m = t(s, c);
				ji = void 0;
				let h = Mi.length > p ? Mi.pop() : void 0;
				return m instanceof Promise ? m.then((e) => (h && (h.issues = e.issues.length ? Ci(e.issues) : xi), e)) : (h && (h.issues = m.issues.length ? Ci(m.issues) : xi), m);
			};
			e._zod.parse = o, e._zod.run === t && (e._zod.run = o);
		});
	}
};
function Pi() {
	return Ni;
}
function Fi(e, t) {
	let n = e[bi]?.backEdges;
	return n !== void 0 && Si(t) && n.has(t);
}
// node_modules/zod/v4/locales/en.js
var Ii = () => {
	let e = {
		string: {
			unit: "characters",
			verb: "to have"
		},
		file: {
			unit: "bytes",
			verb: "to have"
		},
		array: {
			unit: "items",
			verb: "to have"
		},
		set: {
			unit: "items",
			verb: "to have"
		},
		map: {
			unit: "entries",
			verb: "to have"
		}
	};
	function t(t) {
		return e[t] ?? null;
	}
	let n = {
		regex: "input",
		email: "email address",
		url: "URL",
		emoji: "emoji",
		uuid: "UUID",
		uuidv4: "UUIDv4",
		uuidv6: "UUIDv6",
		nanoid: "nanoid",
		guid: "GUID",
		cuid: "cuid",
		cuid2: "cuid2",
		ulid: "ULID",
		xid: "XID",
		ksuid: "KSUID",
		datetime: "ISO datetime",
		date: "ISO date",
		time: "ISO time",
		duration: "ISO duration",
		ipv4: "IPv4 address",
		ipv6: "IPv6 address",
		mac: "MAC address",
		cidrv4: "IPv4 range",
		cidrv6: "IPv6 range",
		base64: "base64-encoded string",
		base64url: "base64url-encoded string",
		json_string: "JSON string",
		e164: "E.164 number",
		currency_code: "currency code",
		credit_card: "credit card number",
		iban: "IBAN",
		jwt: "JWT",
		template_literal: "input"
	}, r = { nan: "NaN" };
	function i(e, t) {
		return e === "number" && typeof t == "number" && !Number.isFinite(t) ? String(t) : r[e] ?? e;
	}
	return (e) => {
		switch (e.code) {
			case "invalid_type": return `Invalid input: expected ${i(e.expected)}, received ${i(Ge(e.input), e.input)}`;
			case "invalid_value": return e.values.length === 1 ? `Invalid input: expected ${we(e.values[0])}` : `Invalid option: expected one of ${re(e.values, "|")}`;
			case "too_big": {
				let n = e.exact ? "exactly " : e.inclusive ? "<=" : "<", r = t(e.origin);
				return r ? `Too big: expected ${e.origin ?? "value"} to have ${n}${e.maximum.toString()} ${r.unit ?? "elements"}` : `Too big: expected ${e.origin ?? "value"} to be ${n}${e.maximum.toString()}`;
			}
			case "too_small": {
				let n = e.exact ? "exactly " : e.inclusive ? ">=" : ">", r = t(e.origin);
				return r ? `Too small: expected ${e.origin} to have ${n}${e.minimum.toString()} ${r.unit}` : `Too small: expected ${e.origin} to be ${n}${e.minimum.toString()}`;
			}
			case "invalid_format": {
				let t = e;
				return t.format === "starts_with" ? `Invalid string: must start with "${t.prefix}"` : t.format === "ends_with" ? `Invalid string: must end with "${t.suffix}"` : t.format === "includes" ? `Invalid string: must include "${t.includes}"` : t.format === "regex" ? `Invalid string: must match pattern ${t.pattern}` : `Invalid ${n[t.format] ?? e.format}`;
			}
			case "not_multiple_of": return `Invalid number: must be a multiple of ${e.divisor}`;
			case "unrecognized_keys": return `Unrecognized key${e.keys.length > 1 ? "s" : ""}: ${re(e.keys, ", ")}`;
			case "invalid_key": return `Invalid key in ${e.origin}`;
			case "invalid_union": return e.options && Array.isArray(e.options) && e.options.length > 0 ? `Invalid discriminator value. Expected ${e.options.map((e) => `'${e}'`).join(" | ")}` : e.inclusive === !1 ? "Invalid input: more than one option matched" : "Invalid input";
			case "invalid_element": return `Invalid value in ${e.origin}`;
			default: return "Invalid input";
		}
	};
};
function Li() {
	return { localeError: Ii() };
}
// node_modules/zod/v4/core/registries.js
var Ri, zi = class {
	constructor() {
		this._map = /* @__PURE__ */ new WeakMap(), this._idmap = /* @__PURE__ */ new Map();
	}
	add(e, ...t) {
		let n = t[0];
		return this._map.set(e, n), n && typeof n == "object" && "id" in n && this._idmap.set(n.id, e), this;
	}
	clear() {
		return this._map = /* @__PURE__ */ new WeakMap(), this._idmap = /* @__PURE__ */ new Map(), this;
	}
	remove(e) {
		let t = this._map.get(e);
		return t && typeof t == "object" && "id" in t && this._idmap.delete(t.id), this._map.delete(e), this;
	}
	get(e) {
		let t = e._zod.parent;
		if (t) {
			let n = { ...this.get(t) ?? {} };
			delete n.id;
			let r = {
				...n,
				...this._map.get(e)
			};
			return Object.keys(r).length ? r : void 0;
		}
		return this._map.get(e);
	}
	has(e) {
		return this._map.has(e);
	}
};
function Bi() {
	return new zi();
}
(Ri = globalThis).__zod_globalRegistry ?? (Ri.__zod_globalRegistry = Bi());
var Vi = globalThis.__zod_globalRegistry;
// node_modules/zod/v4/core/api.js
function Hi(e) {
	return e.checks &&= [...e.checks], e;
}
// @__NO_SIDE_EFFECTS__
function Ui(e, t) {
	return new e(Hi({
		type: "string",
		...x(t)
	}));
}
// @__NO_SIDE_EFFECTS__
function Wi(e, t) {
	return new e({
		type: "string",
		format: "email",
		check: "string_format",
		abort: !1,
		...x(t)
	});
}
// @__NO_SIDE_EFFECTS__
function Gi(e, t) {
	return new e({
		type: "string",
		format: "guid",
		check: "string_format",
		abort: !1,
		...x(t)
	});
}
// @__NO_SIDE_EFFECTS__
function Ki(e, t) {
	return new e({
		type: "string",
		format: "uuid",
		check: "string_format",
		abort: !1,
		...x(t)
	});
}
// @__NO_SIDE_EFFECTS__
function qi(e, t) {
	return new e({
		type: "string",
		format: "uuid",
		check: "string_format",
		abort: !1,
		version: "v4",
		...x(t)
	});
}
// @__NO_SIDE_EFFECTS__
function Ji(e, t) {
	return new e({
		type: "string",
		format: "uuid",
		check: "string_format",
		abort: !1,
		version: "v6",
		...x(t)
	});
}
// @__NO_SIDE_EFFECTS__
function Yi(e, t) {
	return new e({
		type: "string",
		format: "uuid",
		check: "string_format",
		abort: !1,
		version: "v7",
		...x(t)
	});
}
// @__NO_SIDE_EFFECTS__
function Xi(e, t) {
	return new e({
		type: "string",
		format: "url",
		check: "string_format",
		abort: !1,
		...x(t)
	});
}
// @__NO_SIDE_EFFECTS__
function Zi(e, t) {
	return new e({
		type: "string",
		format: "emoji",
		check: "string_format",
		abort: !1,
		...x(t)
	});
}
// @__NO_SIDE_EFFECTS__
function Qi(e, t) {
	return new e({
		type: "string",
		format: "nanoid",
		check: "string_format",
		abort: !1,
		...x(t)
	});
}
// @__NO_SIDE_EFFECTS__
function $i(e, t) {
	return new e({
		type: "string",
		format: "cuid",
		check: "string_format",
		abort: !1,
		...x(t)
	});
}
// @__NO_SIDE_EFFECTS__
function ea(e, t) {
	return new e({
		type: "string",
		format: "cuid2",
		check: "string_format",
		abort: !1,
		...x(t)
	});
}
// @__NO_SIDE_EFFECTS__
function ta(e, t) {
	return new e({
		type: "string",
		format: "ulid",
		check: "string_format",
		abort: !1,
		...x(t)
	});
}
// @__NO_SIDE_EFFECTS__
function na(e, t) {
	return new e({
		type: "string",
		format: "xid",
		check: "string_format",
		abort: !1,
		...x(t)
	});
}
// @__NO_SIDE_EFFECTS__
function ra(e, t) {
	return new e({
		type: "string",
		format: "ksuid",
		check: "string_format",
		abort: !1,
		...x(t)
	});
}
// @__NO_SIDE_EFFECTS__
function ia(e, t) {
	return new e({
		type: "string",
		format: "ipv4",
		check: "string_format",
		abort: !1,
		...x(t)
	});
}
// @__NO_SIDE_EFFECTS__
function aa(e, t) {
	return new e({
		type: "string",
		format: "ipv6",
		check: "string_format",
		abort: !1,
		...x(t)
	});
}
// @__NO_SIDE_EFFECTS__
function oa(e, t) {
	return new e({
		type: "string",
		format: "cidrv4",
		check: "string_format",
		abort: !1,
		...x(t)
	});
}
// @__NO_SIDE_EFFECTS__
function sa(e, t) {
	return new e({
		type: "string",
		format: "cidrv6",
		check: "string_format",
		abort: !1,
		...x(t)
	});
}
// @__NO_SIDE_EFFECTS__
function ca(e, t) {
	return new e({
		type: "string",
		format: "base64",
		check: "string_format",
		abort: !1,
		...x(t)
	});
}
// @__NO_SIDE_EFFECTS__
function la(e, t) {
	return new e({
		type: "string",
		format: "base64url",
		check: "string_format",
		abort: !1,
		...x(t)
	});
}
// @__NO_SIDE_EFFECTS__
function ua(e, t) {
	return new e({
		type: "string",
		format: "e164",
		check: "string_format",
		abort: !1,
		...x(t)
	});
}
// @__NO_SIDE_EFFECTS__
function da(e, t) {
	return new e({
		type: "string",
		format: "jwt",
		check: "string_format",
		abort: !1,
		...x(t)
	});
}
// @__NO_SIDE_EFFECTS__
function fa(e, t) {
	return new e({
		type: "string",
		format: "datetime",
		check: "string_format",
		offset: !1,
		local: !1,
		precision: null,
		...x(t)
	});
}
// @__NO_SIDE_EFFECTS__
function pa(e, t) {
	return new e({
		type: "string",
		format: "date",
		check: "string_format",
		...x(t)
	});
}
// @__NO_SIDE_EFFECTS__
function ma(e, t) {
	return new e({
		type: "string",
		format: "time",
		check: "string_format",
		precision: null,
		...x(t)
	});
}
// @__NO_SIDE_EFFECTS__
function ha(e, t) {
	return new e({
		type: "string",
		format: "duration",
		check: "string_format",
		...x(t)
	});
}
// @__NO_SIDE_EFFECTS__
function ga(e, t) {
	return new e({
		type: "number",
		check: "number_format",
		abort: !1,
		format: "safeint",
		...x(t)
	});
}
// @__NO_SIDE_EFFECTS__
function _a(e, t) {
	return new e({
		type: "boolean",
		...x(t)
	});
}
// @__NO_SIDE_EFFECTS__
function va(e) {
	return new e({ type: "unknown" });
}
// @__NO_SIDE_EFFECTS__
function ya(e, t) {
	return new e({
		type: "never",
		...x(t)
	});
}
// @__NO_SIDE_EFFECTS__
function ba(e, t) {
	return new xn({
		check: "less_than",
		...x(t),
		value: e,
		inclusive: !1
	});
}
// @__NO_SIDE_EFFECTS__
function xa(e, t) {
	return new xn({
		check: "less_than",
		...x(t),
		value: e,
		inclusive: !0
	});
}
// @__NO_SIDE_EFFECTS__
function Sa(e, t) {
	return new Sn({
		check: "greater_than",
		...x(t),
		value: e,
		inclusive: !1
	});
}
// @__NO_SIDE_EFFECTS__
function Ca(e, t) {
	return new Sn({
		check: "greater_than",
		...x(t),
		value: e,
		inclusive: !0
	});
}
// @__NO_SIDE_EFFECTS__
function wa(e, t) {
	return new Cn({
		check: "multiple_of",
		...x(t),
		value: e
	});
}
// @__NO_SIDE_EFFECTS__
function Ta(e, t) {
	return new Tn({
		check: "max_length",
		...x(t),
		maximum: e
	});
}
// @__NO_SIDE_EFFECTS__
function Ea(e, t) {
	return new En({
		check: "min_length",
		...x(t),
		minimum: e
	});
}
// @__NO_SIDE_EFFECTS__
function Da(e, t) {
	return new Dn({
		check: "length_equals",
		...x(t),
		length: e
	});
}
// @__NO_SIDE_EFFECTS__
function Oa(e, t) {
	return new kn({
		check: "string_format",
		format: "regex",
		...x(t),
		pattern: e
	});
}
// @__NO_SIDE_EFFECTS__
function ka(e) {
	return new An({
		check: "string_format",
		format: "lowercase",
		...x(e)
	});
}
// @__NO_SIDE_EFFECTS__
function Aa(e) {
	return new jn({
		check: "string_format",
		format: "uppercase",
		...x(e)
	});
}
// @__NO_SIDE_EFFECTS__
function ja(e, t) {
	return new Mn({
		check: "string_format",
		format: "includes",
		...x(t),
		includes: e
	});
}
// @__NO_SIDE_EFFECTS__
function Ma(e, t) {
	return new Nn({
		check: "string_format",
		format: "starts_with",
		...x(t),
		prefix: e
	});
}
// @__NO_SIDE_EFFECTS__
function Na(e, t) {
	return new Pn({
		check: "string_format",
		format: "ends_with",
		...x(t),
		suffix: e
	});
}
// @__NO_SIDE_EFFECTS__
function Pa(e) {
	return new Fn({
		check: "overwrite",
		tx: e
	});
}
// @__NO_SIDE_EFFECTS__
function Fa(e) {
	return /* @__PURE__ */ Pa((t) => t.normalize(e));
}
// @__NO_SIDE_EFFECTS__
function Ia() {
	return /* @__PURE__ */ Pa((e) => e.trim());
}
// @__NO_SIDE_EFFECTS__
function La() {
	return /* @__PURE__ */ Pa((e) => e.toLowerCase());
}
// @__NO_SIDE_EFFECTS__
function Ra() {
	return /* @__PURE__ */ Pa((e) => e.toUpperCase());
}
// @__NO_SIDE_EFFECTS__
function za() {
	return /* @__PURE__ */ Pa((e) => ge(e));
}
// @__NO_SIDE_EFFECTS__
function Ba(e, t, n) {
	return new e({
		type: "array",
		element: t,
		...x(n)
	});
}
// @__NO_SIDE_EFFECTS__
function Va(e, t, n) {
	return new e({
		type: "custom",
		check: "custom",
		fn: t,
		...x(n)
	});
}
// @__NO_SIDE_EFFECTS__
function Ha(e, t) {
	let n = /* @__PURE__ */ Ua((t) => (t.addIssue = (e) => {
		if (typeof e == "string") t.issues.push(Ke(e, t.value, n._zod.def));
		else {
			let r = e;
			r.fatal && (r.continue = !1), r.code ??= "custom", "input" in r || (r.input = t.value), r.inst ??= n, r.continue ??= !n._zod.def.abort, t.issues.push(Ke(r));
		}
	}, e(t.value, t)), t);
	return n;
}
// @__NO_SIDE_EFFECTS__
function Ua(e, t) {
	let n = new O({
		check: "custom",
		...x(t)
	});
	return n._zod.check = e, n;
}
// node_modules/zod/v4/core/to-json-schema.js
function Wa(e, ...t) {
	for (let n of t) for (let t of Reflect.ownKeys(n)) Object.prototype.propertyIsEnumerable.call(n, t) && _(e, t, n[t]);
	return e;
}
function Ga(e) {
	let t = e?.target ?? "draft-2020-12";
	return t === "draft-4" && (t = "draft-04"), t === "draft-7" && (t = "draft-07"), {
		processors: e.processors ?? {},
		metadataRegistry: e?.metadata ?? Vi,
		target: t,
		unrepresentable: e?.unrepresentable ?? "throw",
		override: e?.override ?? (() => {}),
		io: e?.io ?? "output",
		counter: 0,
		seen: /* @__PURE__ */ new Map(),
		sharedDefsExtractedFor: void 0,
		sharedEmitDoneFor: void 0,
		cycles: e?.cycles ?? "ref",
		reused: e?.reused ?? "inline",
		intersections: [],
		deferred: [],
		external: e?.external ?? void 0
	};
}
function j(e, t, n, r, i) {
	let a = typeof t.unrepresentable == "function" ? t.unrepresentable({
		zodSchema: e,
		path: r.path,
		message: i
	}) : t.unrepresentable;
	if (a === "any") return !1;
	if (a === void 0 || a === "throw") throw Error(i);
	return Object.assign(n, a), !0;
}
function M(e, t, n = {
	path: [],
	schemaPath: []
}) {
	var r;
	let i = e._zod.def, a = t.seen.get(e);
	if (a) return a.count++, n.schemaPath.includes(e) && (a.cycle = n.path), a.schema;
	let o = {
		schema: {},
		count: 1,
		cycle: void 0,
		path: n.path
	};
	t.seen.set(e, o), t.sharedDefsExtractedFor = void 0, t.sharedEmitDoneFor = void 0;
	let s = e._zod.toJSONSchema?.();
	if (s) o.schema = s;
	else {
		let r = {
			...n,
			schemaPath: [...n.schemaPath, e],
			path: n.path
		};
		if (e._zod.processJSONSchema) e._zod.processJSONSchema(t, o.schema, r);
		else {
			let n = o.schema, a = t.processors[i.type];
			if (!a) throw Error(`[toJSONSchema]: Non-representable type encountered: ${i.type}`);
			a(e, t, n, r);
		}
		let a = e._zod.parent;
		a && (o.ref ||= a, M(a, t, r), t.seen.get(a).isParent = !0);
	}
	let c = t.metadataRegistry.get(e);
	return c && Wa(o.schema, c), t.io === "input" && N(e) && (delete o.schema.examples, delete o.schema.default), t.io === "input" && "_prefault" in o.schema && ((r = o.schema).default ?? (r.default = o.schema._prefault)), delete o.schema._prefault, t.seen.get(e).schema;
}
function Ka(e) {
	return e.replace(/~/g, "~0").replace(/\//g, "~1");
}
function qa(e, t) {
	let n = e.seen.get(t);
	if (!n) throw Error("Unprocessed schema. This is a bug in Zod.");
	if (e.external && e.sharedDefsExtractedFor === e.external) return;
	let r = /* @__PURE__ */ new Map();
	for (let t of e.seen.entries()) {
		let n = e.metadataRegistry.get(t[0])?.id;
		if (n) {
			let e = r.get(n);
			if (e && e !== t[0]) throw Error(`Duplicate schema id "${n}" detected during JSON Schema conversion. Two different schemas cannot share the same id when converted together.`);
			r.set(n, t[0]);
		}
	}
	let i = (t) => {
		let r = e.target === "draft-2020-12" ? "$defs" : "definitions";
		if (e.external) {
			let n = e.external.registry.get(t[0])?.id, i = e.external.uri ?? ((e) => e);
			if (n) return { ref: i(n) };
			let a = t[1].defId ?? t[1].schema.id ?? `schema${e.counter++}`;
			return t[1].defId = a, {
				defId: a,
				ref: `${i("__shared")}#/${r}/${Ka(a)}`
			};
		}
		let i = `#/${r}/`;
		if (t[1] === n && !t[1].schema.id) return { ref: "#" };
		let a = t[1].schema.id ?? `__schema${e.counter++}`;
		return {
			defId: a,
			ref: i + Ka(a)
		};
	}, a = (e) => {
		if (e[1].schema.$ref) return;
		let t = e[1], { ref: n, defId: r } = i(e);
		t.def = { ...t.schema }, r && (t.defId = r);
		let a = t.schema;
		for (let e in a) delete a[e];
		a.$ref = n;
	};
	if (e.cycles === "throw") for (let t of e.seen.entries()) {
		let e = t[1];
		if (e.cycle) throw Error(`Cycle detected: #/${e.cycle?.join("/")}/<root>

Set the \`cycles\` parameter to \`"ref"\` to resolve cyclical schemas with defs.`);
	}
	for (let n of e.seen.entries()) {
		let r = n[1];
		if (t === n[0]) a(n);
		else {
			if (e.external) {
				let r = e.external.registry.get(n[0])?.id;
				if (t !== n[0] && r) {
					a(n);
					continue;
				}
			}
			(e.metadataRegistry.get(n[0])?.id || r.cycle || r.count > 1 && e.reused === "ref") && a(n);
		}
	}
	e.external && (e.sharedDefsExtractedFor = e.external);
}
function Ja(e) {
	let t = e.anyOf;
	if (!Array.isArray(t) || t.length === 0 || e.type !== void 0) return;
	let n = [];
	for (let e of t) {
		if (!e || typeof e != "object") return;
		Ja(e);
		let t = Object.keys(e);
		if (t.length !== 1 || t[0] !== "type") return;
		let r = e.type;
		for (let e of Array.isArray(r) ? r : [r]) {
			if (typeof e != "string") return;
			n.includes(e) || n.push(e);
		}
	}
	delete e.anyOf, e.type = n.length === 1 ? n[0] : n;
}
var Ya = /* @__PURE__ */ new Set([
	"type",
	"properties",
	"required",
	"additionalProperties"
]), Xa = ["oneOf", "anyOf"];
function Za(e) {
	let t = e.additionalProperties;
	return t === void 0 || t === !1 || typeof t != "object" || !t ? null : Object.keys(t).length ? t : null;
}
function Qa(e) {
	let t = [];
	for (let n of e) {
		if (typeof n != "object" || n.type !== "object") return null;
		for (let e in n) if (!Ya.has(e)) return null;
		t.push(n);
	}
	let n = {}, r = /* @__PURE__ */ new Set();
	for (let e of t) {
		for (let r in e.properties) {
			if (Object.prototype.hasOwnProperty.call(n, r)) continue;
			let e = [];
			for (let n of t) {
				let t = n.properties?.[r] ?? Za(n);
				t != null && (e.some((e) => JSON.stringify(e) === JSON.stringify(t)) || e.push(t));
			}
			_(n, r, e.length === 1 ? e[0] : Qa(e) ?? { allOf: e });
		}
		for (let t of e.required ?? []) r.add(t);
	}
	let i = {
		type: "object",
		properties: n
	};
	if (r.size && (i.required = [...r]), t.every((e) => e.additionalProperties === !1)) i.additionalProperties = !1;
	else {
		let e = [];
		for (let n of t) {
			let t = Za(n);
			t && !e.some((e) => JSON.stringify(e) === JSON.stringify(t)) && e.push(t);
		}
		e.length === 1 ? i.additionalProperties = e[0] : e.length > 1 && (i.additionalProperties = { allOf: e });
	}
	return i;
}
function $a(e) {
	let t = e.allOf;
	if (!Array.isArray(t) || t.length < 2) return;
	for (let t of Ya) if (t in e) return;
	let n = t.filter((e) => Xa.some((t) => Array.isArray(e[t]))), r = null;
	if (!n.length) r = Qa(t);
	else {
		let e = n[0], i = Xa.find((t) => Array.isArray(e[t]));
		if (Object.keys(e).length !== 1) return;
		let a = t.filter((t) => t !== e), o = e[i].map((e) => Qa([...a, e]));
		if (o.some((e) => !e)) return;
		r = { [i]: o };
	}
	r && (delete e.allOf, Wa(e, r));
}
function eo(e, t) {
	let n = e.seen.get(t);
	if (!n) throw Error("Unprocessed schema. This is a bug in Zod.");
	let r = (t) => {
		let n = e.seen.get(t);
		if (n.ref === null) return;
		let i = n.def ?? n.schema, a = { ...i }, o = n.ref;
		if (n.ref = null, o) {
			r(o);
			let n = e.seen.get(o), s = n.schema;
			if (s.$ref && (e.target === "draft-07" || e.target === "draft-04" || e.target === "openapi-3.0") ? (i.allOf = i.allOf ?? [], i.allOf.push(s)) : Wa(i, s), Wa(i, a), t._zod.parent === o) for (let e in i) e !== "$ref" && e !== "allOf" && (e in a || delete i[e]);
			if (s.$ref && n.def) for (let e in i) e !== "$ref" && e !== "allOf" && e in n.def && JSON.stringify(i[e]) === JSON.stringify(n.def[e]) && delete i[e];
		}
		let s = t._zod.parent;
		if (s && s !== o) {
			r(s);
			let t = e.seen.get(s);
			if (t?.schema.$ref && (i.$ref = t.schema.$ref, t.def)) for (let e in i) e !== "$ref" && e !== "allOf" && e in t.def && JSON.stringify(i[e]) === JSON.stringify(t.def[e]) && delete i[e];
		}
		e.override({
			zodSchema: t,
			jsonSchema: i,
			path: n.path ?? []
		});
	};
	if (!e.external || e.sharedEmitDoneFor !== e.external) {
		for (let t of [...e.seen.entries()].reverse()) r(t[0]);
		if (e.target !== "openapi-3.0") for (let t of e.seen.entries()) Ja(t[1].def ?? t[1].schema);
		for (let t of e.deferred) t();
		if (e.intersections.length) {
			let t = /* @__PURE__ */ new Map();
			for (let n of e.seen.values()) for (let e of [n.schema, n.def]) {
				let n = e?.allOf;
				if (!Array.isArray(n)) continue;
				let r = t.get(n);
				r ? r.push(e) : t.set(n, [e]);
			}
			for (let n of e.intersections) for (let e of t.get(n) ?? []) $a(e);
		}
	}
	let i = {};
	if (e.target === "draft-2020-12" ? i.$schema = "https://json-schema.org/draft/2020-12/schema" : e.target === "draft-07" ? i.$schema = "http://json-schema.org/draft-07/schema#" : e.target === "draft-04" ? i.$schema = "http://json-schema.org/draft-04/schema#" : e.target, e.external?.uri) {
		let n = e.external.registry.get(t)?.id;
		if (!n) throw Error("Schema is missing an `id` property");
		i.$id = e.external.uri(n);
	}
	Wa(i, n.defId ? n.schema : n.def ?? n.schema);
	let a = e.metadataRegistry.get(t)?.id;
	a !== void 0 && i.id === a && delete i.id;
	let o = e.external?.defs ?? {};
	if (!e.external || e.sharedEmitDoneFor !== e.external) for (let t of e.seen.entries()) {
		let e = t[1];
		e.def && e.defId && (e.def.id === e.defId && delete e.def.id, _(o, e.defId, e.def));
	}
	e.external && (e.sharedEmitDoneFor = e.external), e.external || Object.keys(o).length > 0 && (e.target === "draft-2020-12" ? i.$defs = o : i.definitions = o);
	try {
		let n = JSON.parse(JSON.stringify(i));
		return Object.defineProperty(n, "~standard", {
			value: {
				...t["~standard"],
				jsonSchema: {
					input: no(t, "input", e.processors),
					output: no(t, "output", e.processors)
				}
			},
			enumerable: !1,
			writable: !1
		}), n;
	} catch {
		throw Error("Error converting schema to JSON.");
	}
}
function N(e, t) {
	let n = t ?? { seen: /* @__PURE__ */ new Set() };
	if (n.seen.has(e)) return !1;
	n.seen.add(e);
	let r = e._zod.def;
	if (r.type === "transform") return !0;
	if (r.type === "array") return N(r.element, n);
	if (r.type === "set") return N(r.valueType, n);
	if (r.type === "lazy") return N(r.getter(), n);
	if (r.type === "promise" || r.type === "optional" || r.type === "nonoptional" || r.type === "nullable" || r.type === "readonly" || r.type === "default" || r.type === "prefault" || r.type === "catch") return N(r.innerType, n);
	if (r.type === "intersection") return N(r.left, n) || N(r.right, n);
	if (r.type === "record" || r.type === "map") return N(r.keyType, n) || N(r.valueType, n);
	if (r.type === "pipe") return e._zod.traits.has("$ZodCodec") ? !0 : N(r.in, n) || N(r.out, n);
	if (r.type === "object") {
		for (let e in r.shape) if (N(r.shape[e], n)) return !0;
		return !1;
	}
	if (r.type === "union") {
		for (let e of r.options) if (N(e, n)) return !0;
		return !1;
	}
	if (r.type === "tuple") {
		for (let e of r.items) if (N(e, n)) return !0;
		return !!(r.rest && N(r.rest, n));
	}
	return !1;
}
var to = (e, t = {}) => (n) => {
	let r = Ga({
		...n,
		processors: t
	});
	return M(e, r), qa(r, e), eo(r, e);
}, no = (e, t, n = {}) => (r) => {
	let { libraryOptions: i, target: a } = r ?? {}, o = Ga({
		...i ?? {},
		target: a,
		io: t,
		processors: n
	});
	return M(e, o), qa(o, e), eo(o, e);
}, ro = (e, t, n) => {
	(e[t] === void 0 || n > e[t]) && (e[t] = n);
}, io = (e, t, n) => {
	(e[t] === void 0 || n < e[t]) && (e[t] = n);
}, ao = (e, t) => {
	ro(e, "minimum", t), io(e, "maximum", t);
}, oo = (e, t) => {
	e.multipleOf ??= [], e.multipleOf.includes(t) || e.multipleOf.push(t);
}, so = (e, t) => {
	e.patterns ??= /* @__PURE__ */ new Set(), e.patterns.add(t);
}, co = (e, t) => {
	e.mime = e.mime ? e.mime.filter((e) => t.includes(e)) : [...t];
}, lo = (e, t) => {
	e.format = t, t.includes("int") && (e.isInt = !0);
}, uo = (e, t) => ro(e, "minimum", t.minimum), fo = (e, t) => io(e, "maximum", t.maximum), po = (e) => (t, n) => {
	lo(t, n.format);
	let [r, i] = e[n.format];
	ro(t, "minimum", r), io(t, "maximum", i);
}, mo = {
	greater_than: (e, t) => ro(e, t.inclusive ? "minimum" : "exclusiveMinimum", t.value),
	less_than: (e, t) => io(e, t.inclusive ? "maximum" : "exclusiveMaximum", t.value),
	multiple_of: (e, t) => oo(e, t.value),
	number_format: po(Ee),
	bigint_format: po(De),
	min_length: uo,
	max_length: fo,
	length_equals: (e, t) => ao(e, t.length),
	min_size: uo,
	max_size: fo,
	size_equals: (e, t) => ao(e, t.size),
	string_format: (e, t) => {
		lo(e, t.format), t.pattern && so(e, t.pattern), (t.format === "base64" || t.format === "base64url") && (e.contentEncoding = t.format), (t.local || t.precision === -1) && (e.laxFormat = !0);
	},
	mime_type: (e, t) => co(e, t.mime)
};
function P(e) {
	let t = {}, n = e._zod.def, r = e._zod.traits.has("$ZodCheck") ? [e, ...n.checks ?? []] : n.checks ?? [];
	for (let e of r) mo[e._zod.def.check]?.(t, e._zod.def);
	let i = e._zod.bag;
	i.minimum !== void 0 && ro(t, "minimum", i.minimum), i.exclusiveMinimum !== void 0 && ro(t, "exclusiveMinimum", i.exclusiveMinimum), i.maximum !== void 0 && io(t, "maximum", i.maximum), i.exclusiveMaximum !== void 0 && io(t, "exclusiveMaximum", i.exclusiveMaximum), i.multipleOf !== void 0 && oo(t, i.multipleOf), i.format !== void 0 && (t.format ??= i.format, i.format.includes("int") && (t.isInt = !0)), i.mime && co(t, i.mime);
	for (let e of i.patterns ?? []) so(t, e);
	return t;
}
var ho = {
	guid: "uuid",
	url: "uri",
	datetime: "date-time",
	json_string: "json-string",
	regex: ""
}, go = /* @__PURE__ */ new Map([[vr, nn], [br, rn]]), _o = (e) => go.get(e) ?? e, vo = (e, t, n, r) => {
	let i = n;
	i.type = "string";
	let { minimum: a, maximum: o, format: s, patterns: c, contentEncoding: l, laxFormat: u } = P(e);
	if (typeof a == "number" && (i.minLength = a), typeof o == "number" && (i.maxLength = o), s && (i.format = ho[s] ?? s, i.format === "" && delete i.format, (s === "time" || u) && delete i.format), l && (i.contentEncoding = l), c && c.size > 0) {
		let e = [...c].map(_o);
		e.length === 1 ? i.pattern = e[0].source : e.length > 1 && (i.allOf = [...e.map((e) => ({
			...t.target === "draft-07" || t.target === "draft-04" || t.target === "openapi-3.0" ? { type: "string" } : {},
			pattern: e.source
		}))]);
	}
}, yo = (e, t, n, r) => {
	let i = n, { minimum: a, maximum: o, multipleOf: s, exclusiveMaximum: c, exclusiveMinimum: l, isInt: u } = P(e);
	i.type = u ? "integer" : "number";
	let d = typeof l == "number" && l >= (a ?? -1e400), f = typeof c == "number" && c <= (o ?? 1e400), p = t.target === "draft-04" || t.target === "openapi-3.0";
	if (d ? p ? (i.minimum = l, i.exclusiveMinimum = !0) : i.exclusiveMinimum = l : typeof a == "number" && (i.minimum = a), f ? p ? (i.maximum = c, i.exclusiveMaximum = !0) : i.exclusiveMaximum = c : typeof o == "number" && (i.maximum = o), s) {
		let n = /* @__PURE__ */ new Set();
		for (let a of s) Number.isFinite(a) && a !== 0 ? n.add(Math.abs(a)) : j(e, t, i, r, `A multipleOf divisor of ${a} cannot be represented in JSON Schema`);
		let [a, ...o] = n;
		a !== void 0 && (i.multipleOf = a), o.length && (i.allOf = [...i.allOf ?? [], ...o.map((e) => ({ multipleOf: e }))]);
	}
}, bo = (e, t, n, r) => {
	n.type = "boolean";
}, xo = (e, t, n, r) => {
	n.not = {};
}, So = (e, t, n, r) => {
	let i = ne(e._zod.def.entries);
	i.length === 0 ? n.not = {} : (i.every((e) => typeof e == "number") && (n.type = "number"), i.every((e) => typeof e == "string") && (n.type = "string"), n.enum = i);
}, Co = (e, t, n, r) => {
	let i = e._zod.def;
	if (i.values.length === 0) {
		n.not = {};
		return;
	}
	let a = [];
	for (let o of i.values) if (o === void 0) {
		if (j(e, t, n, r, "Literal `undefined` cannot be represented in JSON Schema")) return;
	} else if (typeof o == "bigint") {
		if (j(e, t, n, r, "BigInt literals cannot be represented in JSON Schema")) return;
		a.push(Number(o));
	} else a.push(o);
	if (a.length !== 0) {
		if (a.length === 1) {
			let e = a[0];
			n.type = e === null ? "null" : typeof e, t.target === "draft-04" || t.target === "openapi-3.0" ? n.enum = [e] : n.const = e;
		} else a.every((e) => typeof e == "number") && (n.type = "number"), a.every((e) => typeof e == "string") && (n.type = "string"), a.every((e) => typeof e == "boolean") && (n.type = "boolean"), a.every((e) => e === null) && (n.type = "null"), n.enum = a;
	}
}, wo = (e, t, n, r) => {
	j(e, t, n, r, "Custom types cannot be represented in JSON Schema");
}, To = (e, t, n, r) => {
	j(e, t, n, r, "Transforms cannot be represented in JSON Schema");
}, Eo = (e, t, n, r) => {
	let i = n, a = e._zod.def, { minimum: o, maximum: s } = P(e);
	typeof o == "number" && (i.minItems = o), typeof s == "number" && (i.maxItems = s), i.type = "array", i.items = M(a.element, t, {
		...r,
		path: [...r.path, "items"]
	});
};
function Do(e) {
	let t = e._zod.def;
	return t.type === "pipe" && t.in._zod.traits.has("$ZodTransform") ? Do(t.out) : t.type === "catch" ? Do(t.innerType) : e._zod.optin;
}
var Oo = (e, t, n, r) => {
	let i = n, a = e._zod.def, o = a.shape;
	if (Object.getOwnPropertySymbols(o).length && j(e, t, i, r, "Symbol keys cannot be represented in JSON Schema")) return;
	i.type = "object", i.properties = {};
	for (let e in o) _(i.properties, e, M(o[e], t, {
		...r,
		path: [
			...r.path,
			"properties",
			e
		]
	}));
	let s = [];
	for (let e of Object.keys(o)) {
		let n = a.shape[e];
		(t.io === "input" ? Do(n) === void 0 : n._zod.optout === void 0) && s.push(e);
	}
	s.length > 0 && (i.required = s), a.catchall?._zod.def.type === "never" ? i.additionalProperties = !1 : a.catchall ? a.catchall && (i.additionalProperties = M(a.catchall, t, {
		...r,
		path: [...r.path, "additionalProperties"]
	})) : t.io === "output" && (i.additionalProperties = !1);
}, ko = (e, t, n, r) => {
	let i = e._zod.def, a = i.inclusive === !1, o = i.options.map((e, n) => M(e, t, {
		...r,
		path: [
			...r.path,
			a ? "oneOf" : "anyOf",
			n
		]
	}));
	a ? n.oneOf = o : n.anyOf = o;
}, Ao = (e, t, n, r) => {
	let i = e._zod.def, a = M(i.left, t, {
		...r,
		path: [
			...r.path,
			"allOf",
			0
		]
	}), o = M(i.right, t, {
		...r,
		path: [
			...r.path,
			"allOf",
			1
		]
	}), s = (e) => "allOf" in e && Object.keys(e).length === 1, c = [...s(a) ? a.allOf : [a], ...s(o) ? o.allOf : [o]];
	n.allOf = c, t.intersections.push(c);
}, jo = (e, t, n, r) => {
	let i = n, a = e._zod.def;
	i.type = "array";
	let o = t.target === "draft-2020-12" ? "prefixItems" : "items", s = t.target === "draft-2020-12" || t.target === "openapi-3.0" ? "items" : "additionalItems", c = a.items.map((e, n) => M(e, t, {
		...r,
		path: [
			...r.path,
			o,
			n
		]
	})), l = a.rest ? M(a.rest, t, {
		...r,
		path: [
			...r.path,
			s,
			...t.target === "openapi-3.0" ? [a.items.length] : []
		]
	}) : null, u = a.items.length;
	for (; u > 0;) {
		let e = a.items[u - 1];
		if (!(t.io === "input" ? Do(e) !== void 0 : e._zod.optout === "optional")) break;
		u--;
	}
	let d = a.items.length, f = !a.rest;
	t.target === "draft-2020-12" ? (i.prefixItems = c, f ? i.items = !1 : l && (i.items = l), u > 0 && (i.minItems = u), f && (i.maxItems = d)) : t.target === "openapi-3.0" ? (i.items = { anyOf: c }, l && i.items.anyOf.push(l), u > 0 && (i.minItems = u), f && (i.maxItems = d)) : (i.items = c, f ? i.additionalItems = !1 : l && (i.additionalItems = l), u > 0 && (i.minItems = u), f && (i.maxItems = d));
	let { minimum: p, maximum: m } = P(e);
	typeof p == "number" && (i.minItems = p), typeof m == "number" && (i.maxItems = m);
};
function Mo(e, t, n) {
	if (t.$ref) {
		if (n.has(t)) return t;
		n.add(t);
		let r = e.get(t)?.def;
		if (!r) return t;
		let i = Mo(e, r, n);
		return i === r ? t : i;
	}
	for (let r of ["anyOf", "oneOf"]) {
		let i = t[r];
		if (!Array.isArray(i)) continue;
		let a = i.map((t) => Mo(e, t, n));
		a.some((e, t) => e !== i[t]) && (t = {
			...t,
			[r]: a
		});
	}
	let r = Array.isArray(t.type) ? t.type : [t.type], i = !r.includes("string") && r.some((e) => e === "number" || e === "integer"), a = t.enum ?? (t.const === void 0 ? void 0 : [t.const]);
	if (!i && !a?.some((e) => typeof e == "number")) return t;
	let { minimum: o, maximum: s, exclusiveMinimum: c, exclusiveMaximum: l, multipleOf: u, format: d, id: f, ...p } = t;
	return p.enum ? p.enum = p.enum.map((e) => typeof e == "number" ? String(e) : e) : typeof p.const == "number" && (p.const = String(p.const)), i && (p.type = "string", a || (p.pattern = (r.includes("number") ? hn : mn).source)), p;
}
var No = /* @__PURE__ */ new WeakMap();
function Po(e) {
	let t = /* @__PURE__ */ new Map();
	for (let n of e.seen.values()) n.def && !t.has(n.schema) && t.set(n.schema, n);
	let n = /* @__PURE__ */ new Map();
	for (let r of No.get(e) ?? []) {
		let i = e.seen.get(r), a = (i?.def ?? i?.schema)?.propertyNames;
		if (!a || a === !0 || n.has(a)) continue;
		let o = Mo(t, a, /* @__PURE__ */ new Set());
		o !== a && n.set(a, o);
	}
	if (n.size) for (let t of e.seen.values()) for (let e of [t.schema, t.def]) {
		let t = e && n.get(e.propertyNames);
		t && (e.propertyNames = t);
	}
}
var Fo = (e, t, n, r) => {
	let i = n, a = e._zod.def;
	i.type = "object";
	let o = a.keyType, s = P(o).patterns;
	if (a.mode === "loose" && s && s.size > 0) {
		let e = M(a.valueType, t, {
			...r,
			path: [
				...r.path,
				"patternProperties",
				"*"
			]
		});
		i.patternProperties = {};
		for (let t of s) _(i.patternProperties, _o(t).source, e);
	} else {
		if (t.target === "draft-07" || t.target === "draft-2020-12") {
			i.propertyNames = M(a.keyType, t, {
				...r,
				path: [...r.path, "propertyNames"]
			});
			let n = No.get(t);
			n || (n = [], No.set(t, n), t.deferred.push(() => Po(t))), n.push(e);
		}
		i.additionalProperties = M(a.valueType, t, {
			...r,
			path: [...r.path, "additionalProperties"]
		});
	}
	let c = o._zod.values, l = t.io === "input" && Do(a.valueType) !== void 0;
	if (c && !a.partial && !l) {
		let e = [...c].filter((e) => typeof e == "string" || typeof e == "number");
		e.length > 0 && (i.required = e.map(String));
	}
}, Io = (e, t, n, r) => {
	let i = e._zod.def, a = M(i.innerType, t, r), o = t.seen.get(e);
	t.target === "openapi-3.0" ? (o.ref = i.innerType, n.nullable = !0) : n.anyOf = [a, { type: "null" }];
}, Lo = (e, t, n, r) => {
	let i = e._zod.def;
	M(i.innerType, t, r);
	let a = t.seen.get(e);
	a.ref = i.innerType;
}, Ro = Symbol();
function zo(e, t, n, r, i) {
	let a = !1, o = JSON.stringify(e, (e, t) => typeof t == "bigint" ? (a = !0, null) : t);
	return a ? (j(t, n, r, i, "BigInt defaults cannot be represented in JSON Schema"), Ro) : JSON.parse(o);
}
var Bo = (e, t, n, r) => {
	let i = e._zod.def;
	M(i.innerType, t, r);
	let a = t.seen.get(e);
	a.ref = i.innerType;
	let o = zo(i.defaultValue, e, t, n, r);
	o !== Ro && (n.default = o);
}, Vo = (e, t, n, r) => {
	let i = e._zod.def;
	M(i.innerType, t, r);
	let a = t.seen.get(e);
	if (a.ref = i.innerType, t.io !== "input") return;
	let o = zo(i.defaultValue, e, t, n, r);
	o !== Ro && (n._prefault = o);
}, Ho = (e, t, n, r) => {
	let i = e._zod.def;
	M(i.innerType, t, r);
	let a = t.seen.get(e);
	a.ref = i.innerType;
	let o;
	try {
		o = i.catchValue(void 0);
	} catch {
		j(e, t, n, r, "Dynamic catch values are not supported in JSON Schema");
		return;
	}
	n.default = o;
}, Uo = (e, t, n, r) => {
	let i = e._zod.def, a = i.in._zod.traits.has("$ZodTransform"), o = t.io === "input" ? a ? i.out : i.in : i.out;
	M(o, t, r);
	let s = t.seen.get(e);
	s.ref = o;
}, Wo = (e, t, n, r) => {
	let i = e._zod.def;
	M(i.innerType, t, r);
	let a = t.seen.get(e);
	a.ref = i.innerType, n.readOnly = !0;
}, Go = (e, t, n, r) => {
	let i = e._zod.def;
	M(i.innerType, t, r);
	let a = t.seen.get(e);
	a.ref = i.innerType;
}, Ko = /* @__PURE__ */ new WeakSet([Object.prototype, Error.prototype]);
function qo(e, t, n) {
	Object.defineProperty(e, t, {
		configurable: !0,
		enumerable: !1,
		get() {
			let e = n(this);
			return Object.defineProperty(this, t, {
				value: e,
				configurable: !0,
				writable: !0
			}), e;
		},
		set(e) {
			Object.defineProperty(this, t, {
				value: e,
				configurable: !0,
				writable: !0
			});
		}
	});
}
var F = /*@__PURE__*/ T("ZodError", (e, t) => {
	gt.init(e, t), e.name = "ZodError";
	let n = Object.getPrototypeOf(e);
	Ko.has(n) || (Ko.add(n), qo(n, "format", (e) => (t) => yt(e, t)), qo(n, "flatten", (e) => (t) => vt(e, t)), qo(n, "addIssue", (e) => (t) => {
		e.issues.push(t), e.message = JSON.stringify(e.issues, ie, 2);
	}), qo(n, "addIssues", (e) => (t) => {
		e.issues.push(...t), e.message = JSON.stringify(e.issues, ie, 2);
	}), Object.defineProperty(n, "isEmpty", {
		configurable: !0,
		enumerable: !1,
		get() {
			return this.issues.length === 0;
		}
	}));
}, void 0, { Parent: Error }), Jo = /* @__PURE__ */ xt(F), Yo = /* @__PURE__ */ St(F), Xo = /* @__PURE__ */ Ct(F), Zo = /* @__PURE__ */ Tt(F), Qo = /* @__PURE__ */ jt(F), $o = /* @__PURE__ */ Mt(F), es = /* @__PURE__ */ Nt(F), ts = /* @__PURE__ */ Pt(F), ns = /* @__PURE__ */ Ft(F), rs = /* @__PURE__ */ It(F), is = /* @__PURE__ */ Lt(F), as = /* @__PURE__ */ Rt(F);
// node_modules/zod/v4/classic/schemas.js
function os() {
	E.localeError || D(Li());
}
function ss() {
	E.memoizer || D({ memoizer: Pi() });
}
var I = /*@__PURE__*/ T("ZodType", (e, t) => (os(), k.init(e, t), e.def = t, e.type = t.type, e), {
	check(...e) {
		let t = this.def;
		return this.clone(y(t, { checks: [...t.checks ?? [], ...e.map((e) => typeof e == "function" ? { _zod: {
			check: e,
			def: { check: "custom" },
			onattach: []
		} } : e)] }), { parent: !0 });
	},
	with(...e) {
		return this.check(...e);
	},
	clone(e, t) {
		return b(this, e, t);
	},
	brand() {
		return this;
	},
	register(e, t) {
		return e.add(this, t), this;
	},
	refine(e, t) {
		return this.check(Sc(e, t));
	},
	superRefine(e, t) {
		return this.check(Cc(e, t));
	},
	overwrite(e) {
		return this.check(/* @__PURE__ */ Pa(e));
	},
	optional() {
		return ic(this);
	},
	exactOptional() {
		return oc(this);
	},
	nullable() {
		return cc(this);
	},
	nullish() {
		return ic(cc(this));
	},
	nonoptional(e) {
		return mc(this, e);
	},
	array() {
		return B(this);
	},
	or(e) {
		return Ws([this, e]);
	},
	and(e) {
		return Js(this, e);
	},
	transform(e) {
		return vc(this, nc(e));
	},
	default(e) {
		return uc(this, e);
	},
	prefault(e) {
		return fc(this, e);
	},
	catch(e) {
		return gc(this, e);
	},
	pipe(e) {
		return vc(this, e);
	},
	readonly() {
		return bc(this);
	},
	describe(e) {
		let t = this.clone();
		return Vi.add(t, { description: e }), t;
	},
	meta(...e) {
		if (e.length === 0) return Vi.get(this);
		let t = this.clone();
		return Vi.add(t, e[0]), t;
	},
	isOptional() {
		return this.safeParse(void 0).success;
	},
	isNullable() {
		return this.safeParse(null).success;
	},
	apply(e, ...t) {
		return t.length === 0 ? e(this) : e(this, ...t);
	},
	get "~standard"() {
		return Ye(this, "~standard", {
			...Bn(this),
			jsonSchema: {
				input: no(this, "input"),
				output: no(this, "output")
			}
		});
	},
	set "~standard"(e) {
		Je(this, "~standard", e);
	},
	parse: function e(t, n) {
		return Jo(this, t, n, { callee: e });
	},
	parseAsync: async function e(t, n) {
		return await Yo(this, t, n, { callee: e });
	},
	safeParse(e, t) {
		return Xo(this, e, t);
	},
	async safeParseAsync(e, t) {
		return Zo(this, e, t);
	},
	get spa() {
		return this?.safeParseAsync;
	},
	set spa(e) {
		Je(this, "spa", e);
	},
	validate(e, t) {
		return Ot(this, e, t);
	},
	validateAsync(e, t) {
		return At(this, e, t);
	},
	encode: function e(t, n) {
		return Qo(this, t, n, { callee: e });
	},
	decode: function e(t, n) {
		return $o(this, t, n, { callee: e });
	},
	encodeAsync: async function e(t, n) {
		return await es(this, t, n, { callee: e });
	},
	decodeAsync: async function e(t, n) {
		return await ts(this, t, n, { callee: e });
	},
	safeEncode(e, t) {
		return ns(this, e, t);
	},
	safeDecode(e, t) {
		return rs(this, e, t);
	},
	async safeEncodeAsync(e, t) {
		return is(this, e, t);
	},
	async safeDecodeAsync(e, t) {
		return as(this, e, t);
	},
	toJSONSchema(e) {
		return to(this, {})(e);
	},
	get description() {
		return Vi.get(this)?.description;
	},
	get _def() {
		return this._zod.def;
	}
}), cs = /*@__PURE__*/ T("_ZodString", (e, t) => {
	Vn.init(e, t), I.init(e, t), e._zod.processJSONSchema = (t, n, r) => vo(e, t, n, r);
}, /*@__PURE__*/ Xe({
	format: (e) => P(e).format ?? null,
	minLength: (e) => P(e).minimum ?? null,
	maxLength: (e) => P(e).maximum ?? null
}, {
	regex(...e) {
		return this.check(/* @__PURE__ */ Oa(...e));
	},
	includes(...e) {
		return this.check(/* @__PURE__ */ ja(...e));
	},
	startsWith(...e) {
		return this.check(/* @__PURE__ */ Ma(...e));
	},
	endsWith(...e) {
		return this.check(/* @__PURE__ */ Na(...e));
	},
	min(...e) {
		return this.check(/* @__PURE__ */ Ea(...e));
	},
	max(...e) {
		return this.check(/* @__PURE__ */ Ta(...e));
	},
	length(...e) {
		return this.check(/* @__PURE__ */ Da(...e));
	},
	nonempty(...e) {
		return this.check(/* @__PURE__ */ Ea(1, ...e));
	},
	lowercase(e) {
		return this.check(/* @__PURE__ */ ka(e));
	},
	uppercase(e) {
		return this.check(/* @__PURE__ */ Aa(e));
	},
	trim() {
		return this.check(/* @__PURE__ */ Ia());
	},
	normalize(...e) {
		return this.check(/* @__PURE__ */ Fa(...e));
	},
	toLowerCase() {
		return this.check(/* @__PURE__ */ La());
	},
	toUpperCase() {
		return this.check(/* @__PURE__ */ Ra());
	},
	slugify() {
		return this.check(/* @__PURE__ */ za());
	}
})), ls = /*@__PURE__*/ T("ZodString", (e, t) => {
	Vn.init(e, t), cs.init(e, t);
}, {
	email(e) {
		return this.check(/* @__PURE__ */ Wi(ms, e));
	},
	url(e) {
		return this.check(/* @__PURE__ */ Xi(_s, e));
	},
	jwt(e) {
		return this.check(/* @__PURE__ */ da(Ms, e));
	},
	emoji(e) {
		return this.check(/* @__PURE__ */ Zi(vs, e));
	},
	guid(e) {
		return this.check(/* @__PURE__ */ Gi(hs, e));
	},
	uuid(e) {
		return this.check(/* @__PURE__ */ Ki(gs, e));
	},
	uuidv4(e) {
		return this.check(/* @__PURE__ */ qi(gs, e));
	},
	uuidv6(e) {
		return this.check(/* @__PURE__ */ Ji(gs, e));
	},
	uuidv7(e) {
		return this.check(/* @__PURE__ */ Yi(gs, e));
	},
	nanoid(e) {
		return this.check(/* @__PURE__ */ Qi(ys, e));
	},
	cuid(e) {
		return this.check(/* @__PURE__ */ $i(bs, e));
	},
	cuid2(e) {
		return this.check(/* @__PURE__ */ ea(xs, e));
	},
	ulid(e) {
		return this.check(/* @__PURE__ */ ta(Ss, e));
	},
	base64(e) {
		return this.check(/* @__PURE__ */ ca(ks, e));
	},
	base64url(e) {
		return this.check(/* @__PURE__ */ la(As, e));
	},
	xid(e) {
		return this.check(/* @__PURE__ */ na(Cs, e));
	},
	ksuid(e) {
		return this.check(/* @__PURE__ */ ra(ws, e));
	},
	ipv4(e) {
		return this.check(/* @__PURE__ */ ia(Ts, e));
	},
	ipv6(e) {
		return this.check(/* @__PURE__ */ aa(Es, e));
	},
	cidrv4(e) {
		return this.check(/* @__PURE__ */ oa(Ds, e));
	},
	cidrv6(e) {
		return this.check(/* @__PURE__ */ sa(Os, e));
	},
	e164(e) {
		return this.check(/* @__PURE__ */ ua(js, e));
	},
	datetime(e) {
		return this.check(/* @__PURE__ */ fa(us, e));
	},
	date(e) {
		return this.check(/* @__PURE__ */ pa(ds, e));
	},
	time(e) {
		return this.check(/* @__PURE__ */ ma(fs, e));
	},
	duration(e) {
		return this.check(/* @__PURE__ */ ha(ps, e));
	}
});
function L(e) {
	return /* @__PURE__ */ Ui(ls, e);
}
var R = /*@__PURE__*/ T("ZodStringFormat", (e, t) => {
	A.init(e, t), cs.init(e, t);
}), us = /*@__PURE__*/ T("ZodISODateTime", (e, t) => {
	or.init(e, t), R.init(e, t);
}), ds = /*@__PURE__*/ T("ZodISODate", (e, t) => {
	sr.init(e, t), R.init(e, t);
}), fs = /*@__PURE__*/ T("ZodISOTime", (e, t) => {
	cr.init(e, t), R.init(e, t);
}), ps = /*@__PURE__*/ T("ZodISODuration", (e, t) => {
	lr.init(e, t), R.init(e, t);
}), ms = /*@__PURE__*/ T("ZodEmail", (e, t) => {
	Wn.init(e, t), R.init(e, t);
}), hs = /*@__PURE__*/ T("ZodGUID", (e, t) => {
	Hn.init(e, t), R.init(e, t);
}), gs = /*@__PURE__*/ T("ZodUUID", (e, t) => {
	Un.init(e, t), R.init(e, t);
}), _s = /*@__PURE__*/ T("ZodURL", (e, t) => {
	Qn.init(e, t), R.init(e, t);
}), vs = /*@__PURE__*/ T("ZodEmoji", (e, t) => {
	$n.init(e, t), R.init(e, t);
}), ys = /*@__PURE__*/ T("ZodNanoID", (e, t) => {
	er.init(e, t), R.init(e, t);
}), bs = /*@__PURE__*/ T("ZodCUID", (e, t) => {
	tr.init(e, t), R.init(e, t);
}), xs = /*@__PURE__*/ T("ZodCUID2", (e, t) => {
	nr.init(e, t), R.init(e, t);
}), Ss = /*@__PURE__*/ T("ZodULID", (e, t) => {
	rr.init(e, t), R.init(e, t);
}), Cs = /*@__PURE__*/ T("ZodXID", (e, t) => {
	ir.init(e, t), R.init(e, t);
}), ws = /*@__PURE__*/ T("ZodKSUID", (e, t) => {
	ar.init(e, t), R.init(e, t);
}), Ts = /*@__PURE__*/ T("ZodIPv4", (e, t) => {
	ur.init(e, t), R.init(e, t);
}), Es = /*@__PURE__*/ T("ZodIPv6", (e, t) => {
	pr.init(e, t), R.init(e, t);
}), Ds = /*@__PURE__*/ T("ZodCIDRv4", (e, t) => {
	mr.init(e, t), R.init(e, t);
}), Os = /*@__PURE__*/ T("ZodCIDRv6", (e, t) => {
	gr.init(e, t), R.init(e, t);
}), ks = /*@__PURE__*/ T("ZodBase64", (e, t) => {
	yr.init(e, t), R.init(e, t);
}), As = /*@__PURE__*/ T("ZodBase64URL", (e, t) => {
	Sr.init(e, t), R.init(e, t);
}), js = /*@__PURE__*/ T("ZodE164", (e, t) => {
	Cr.init(e, t), R.init(e, t);
}), Ms = /*@__PURE__*/ T("ZodJWT", (e, t) => {
	Tr.init(e, t), R.init(e, t);
}), Ns = /*@__PURE__*/ T("ZodNumber", (e, t) => {
	Er.init(e, t), I.init(e, t), e._zod.processJSONSchema = (t, n, r) => yo(e, t, n, r), e.isFinite = !0;
}, /*@__PURE__*/ Xe({
	minValue: (e) => {
		let { minimum: t, exclusiveMinimum: n } = P(e);
		return Math.max(t ?? -1e400, n ?? -1e400);
	},
	maxValue: (e) => {
		let { maximum: t, exclusiveMaximum: n } = P(e);
		return Math.min(t ?? 1e400, n ?? 1e400);
	},
	isInt: (e) => {
		let { isInt: t, multipleOf: n } = P(e);
		return !!t || !!n?.some(Number.isSafeInteger);
	},
	format: (e) => P(e).format ?? null
}, {
	gt(e, t) {
		return this.check(/* @__PURE__ */ Sa(e, t));
	},
	gte(e, t) {
		return this.check(/* @__PURE__ */ Ca(e, t));
	},
	min(e, t) {
		return this.check(/* @__PURE__ */ Ca(e, t));
	},
	lt(e, t) {
		return this.check(/* @__PURE__ */ ba(e, t));
	},
	lte(e, t) {
		return this.check(/* @__PURE__ */ xa(e, t));
	},
	max(e, t) {
		return this.check(/* @__PURE__ */ xa(e, t));
	},
	int(e) {
		return this.check(Fs(e));
	},
	safe(e) {
		return this.check(Fs(e));
	},
	positive(e) {
		return this.check(/* @__PURE__ */ Sa(0, e));
	},
	nonnegative(e) {
		return this.check(/* @__PURE__ */ Ca(0, e));
	},
	negative(e) {
		return this.check(/* @__PURE__ */ ba(0, e));
	},
	nonpositive(e) {
		return this.check(/* @__PURE__ */ xa(0, e));
	},
	multipleOf(e, t) {
		return this.check(/* @__PURE__ */ wa(e, t));
	},
	step(e, t) {
		return this.check(/* @__PURE__ */ wa(e, t));
	},
	finite() {
		return this;
	}
})), Ps = /*@__PURE__*/ T("ZodNumberFormat", (e, t) => {
	Dr.init(e, t), Ns.init(e, t);
});
function Fs(e) {
	return /* @__PURE__ */ ga(Ps, e);
}
var Is = /*@__PURE__*/ T("ZodBoolean", (e, t) => {
	Or.init(e, t), I.init(e, t), e._zod.processJSONSchema = (t, n, r) => bo(e, t, n, r);
});
function z(e) {
	return /* @__PURE__ */ _a(Is, e);
}
var Ls = /*@__PURE__*/ T("ZodUnknown", (e, t) => {
	kr.init(e, t), I.init(e, t), e._zod.processJSONSchema = (e, t, n) => void 0;
});
function Rs() {
	return /* @__PURE__ */ va(Ls);
}
var zs = /*@__PURE__*/ T("ZodNever", (e, t) => {
	Ar.init(e, t), I.init(e, t), e._zod.processJSONSchema = (t, n, r) => xo(e, t, n, r);
});
function Bs(e) {
	return /* @__PURE__ */ ya(zs, e);
}
var Vs = /*@__PURE__*/ T("ZodArray", (e, t) => {
	ss(), Pr.init(e, t), I.init(e, t), e._zod.processJSONSchema = (t, n, r) => Eo(e, t, n, r), e.element = t.element;
}, {
	min(e, t) {
		return this.check(/* @__PURE__ */ Ea(e, t));
	},
	nonempty(e) {
		return this.check(/* @__PURE__ */ Ea(1, e));
	},
	max(e, t) {
		return this.check(/* @__PURE__ */ Ta(e, t));
	},
	length(e, t) {
		return this.check(/* @__PURE__ */ Da(e, t));
	},
	unwrap() {
		return this.element;
	}
});
function B(e, t) {
	return /* @__PURE__ */ Ba(Vs, e, t);
}
var Hs = /*@__PURE__*/ T("ZodObject", (e, t) => {
	ss(), Br.init(e, t), I.init(e, t), e._zod.processJSONSchema = (t, n, r) => Oo(e, t, n, r), nt(e, "shape", (e) => e._zod.def.shape, !1);
}, {
	keyof() {
		return H(Object.keys(this._zod.def.shape));
	},
	catchall(e) {
		return this.clone(y(this._zod.def, { catchall: e }));
	},
	passthrough() {
		return this.clone(y(this._zod.def, { catchall: Rs() }));
	},
	loose() {
		return this.clone(y(this._zod.def, { catchall: Rs() }));
	},
	strict() {
		return this.clone(y(this._zod.def, { catchall: Bs() }));
	},
	strip() {
		return this.clone(y(this._zod.def, { catchall: void 0 }));
	},
	extend(e) {
		return je(this, e);
	},
	safeExtend(e) {
		return Ne(this, e);
	},
	merge(e) {
		return Pe(this, e);
	},
	pick(e) {
		return Oe(this, e);
	},
	omit(e) {
		return Ae(this, e);
	},
	partial(...e) {
		return Fe(rc, this, e[0]);
	},
	exactPartial(...e) {
		return Fe(ac, this, e[0], "exactPartial");
	},
	required(...e) {
		return Ie(pc, this, e[0]);
	}
});
function V(e, t) {
	return new Hs({
		type: "object",
		shape: e,
		catchall: Bs(),
		...x(t)
	});
}
var Us = /*@__PURE__*/ T("ZodUnion", (e, t) => {
	Hr.init(e, t), I.init(e, t), e._zod.processJSONSchema = (t, n, r) => ko(e, t, n, r), e.options = t.options;
});
function Ws(e, t) {
	return new Us({
		type: "union",
		options: e,
		...x(t)
	});
}
var Gs = /*@__PURE__*/ T("ZodDiscriminatedUnion", (e, t) => {
	Us.init(e, t), Wr.init(e, t);
});
function Ks(e, t, n) {
	return new Gs({
		type: "union",
		options: t,
		discriminator: e,
		...x(n)
	});
}
var qs = /*@__PURE__*/ T("ZodIntersection", (e, t) => {
	Gr.init(e, t), I.init(e, t), e._zod.processJSONSchema = (t, n, r) => Ao(e, t, n, r);
});
function Js(e, t) {
	return new qs({
		type: "intersection",
		left: e,
		right: t
	});
}
var Ys = /*@__PURE__*/ T("ZodTuple", (e, t) => {
	ss(), Jr.init(e, t), I.init(e, t), e._zod.processJSONSchema = (t, n, r) => jo(e, t, n, r);
}, {
	rest(e) {
		return this.clone({
			...this._zod.def,
			rest: e
		});
	},
	partial() {
		let e = this._zod.def;
		if (e.checks?.length) throw Error(".partial() cannot be used on tuple schemas containing refinements");
		return this.clone({
			...e,
			items: e.items.map((e) => new rc({
				type: "optional",
				innerType: e
			}))
		});
	}
});
function Xs(e, t, n) {
	let r = t instanceof k;
	return new Ys({
		type: "tuple",
		items: e,
		rest: r ? t : null,
		...x(r ? n : t)
	});
}
var Zs = /*@__PURE__*/ T("ZodRecord", (e, t) => {
	ss(), Qr.init(e, t), I.init(e, t), e._zod.processJSONSchema = (t, n, r) => Fo(e, t, n, r), e.keyType = t.keyType, e.valueType = t.valueType;
});
function Qs(e, t, n) {
	return !t || !t._zod ? new Zs({
		type: "record",
		keyType: L(),
		valueType: e,
		...x(t)
	}) : new Zs({
		type: "record",
		keyType: e,
		valueType: t,
		...x(n)
	});
}
var $s = /*@__PURE__*/ T("ZodEnum", (e, t) => {
	$r.init(e, t), I.init(e, t), e._zod.processJSONSchema = (t, n, r) => So(e, t, n, r), e.enum = t.entries, e.options = [...e._zod.values];
	let n = new Set(Object.keys(t.entries));
	e.extract = (e, r) => {
		let i = {};
		for (let r of e) if (n.has(r)) i[r] = t.entries[r];
		else throw Error(`Key ${r} not found in enum`);
		return new $s({
			...t,
			checks: [],
			...x(r),
			entries: i
		});
	}, e.exclude = (e, r) => {
		let i = { ...t.entries };
		for (let t of e) if (n.has(t)) delete i[t];
		else throw Error(`Key ${t} not found in enum`);
		return new $s({
			...t,
			checks: [],
			...x(r),
			entries: i
		});
	};
});
function H(e, t) {
	return new $s({
		type: "enum",
		entries: Array.isArray(e) ? Object.fromEntries(e.map((e) => [e, e])) : e,
		...x(t)
	});
}
var ec = /*@__PURE__*/ T("ZodLiteral", (e, t) => {
	ei.init(e, t), I.init(e, t), e._zod.processJSONSchema = (t, n, r) => Co(e, t, n, r), e.values = new Set(t.values), Object.defineProperty(e, "value", { get() {
		if (t.values.length > 1) throw Error("This schema contains multiple valid literal values. Use `.values` instead.");
		return t.values[0];
	} });
});
function U(e, t) {
	return new ec({
		type: "literal",
		values: Array.isArray(e) ? e : [e],
		...x(t)
	});
}
var tc = /*@__PURE__*/ T("ZodTransform", (e, t) => {
	ss(), ti.init(e, t), I.init(e, t), e._zod.processJSONSchema = (t, n, r) => To(e, t, n, r), e._zod.parse = (n, r) => {
		if (r.direction === "backward") throw new ut(e.constructor.name);
		n.addIssue = (r) => {
			if (typeof r == "string") n.issues.push(Ke(r, n.value, t));
			else {
				let t = r;
				t.fatal && (t.continue = !1), t.code ??= "custom", "input" in t || (t.input = n.value), t.inst ??= e, n.issues.push(Ke(t));
			}
		};
		let i = t.transform(n.value, n);
		return i instanceof Promise ? i.then((e) => (n.value = e, n)) : (n.value = i, n);
	};
});
function nc(e) {
	return new tc({
		type: "transform",
		transform: e
	});
}
var rc = /*@__PURE__*/ T("ZodOptional", (e, t) => {
	ri.init(e, t), I.init(e, t), e._zod.processJSONSchema = (t, n, r) => Go(e, t, n, r), e.unwrap = () => e._zod.def.innerType;
});
function ic(e) {
	return new rc({
		type: "optional",
		innerType: e
	});
}
var ac = /*@__PURE__*/ T("ZodExactOptional", (e, t) => {
	ii.init(e, t), I.init(e, t), e._zod.processJSONSchema = (t, n, r) => Go(e, t, n, r), e.unwrap = () => e._zod.def.innerType;
});
function oc(e) {
	return new ac({
		type: "optional",
		innerType: e
	});
}
var sc = /*@__PURE__*/ T("ZodNullable", (e, t) => {
	ai.init(e, t), I.init(e, t), e._zod.processJSONSchema = (t, n, r) => Io(e, t, n, r), e.unwrap = () => e._zod.def.innerType;
});
function cc(e) {
	return new sc({
		type: "nullable",
		innerType: e
	});
}
var lc = /*@__PURE__*/ T("ZodDefault", (e, t) => {
	oi.init(e, t), I.init(e, t), e._zod.processJSONSchema = (t, n, r) => Bo(e, t, n, r), e.unwrap = () => e._zod.def.innerType, e.removeDefault = e.unwrap;
});
function uc(e, t) {
	return new lc({
		type: "default",
		innerType: e,
		get defaultValue() {
			return typeof t == "function" ? t() : xe(t);
		}
	});
}
var dc = /*@__PURE__*/ T("ZodPrefault", (e, t) => {
	ci.init(e, t), I.init(e, t), e._zod.processJSONSchema = (t, n, r) => Vo(e, t, n, r), e.unwrap = () => e._zod.def.innerType;
});
function fc(e, t) {
	return new dc({
		type: "prefault",
		innerType: e,
		get defaultValue() {
			return typeof t == "function" ? t() : xe(t);
		}
	});
}
var pc = /*@__PURE__*/ T("ZodNonOptional", (e, t) => {
	li.init(e, t), I.init(e, t), e._zod.processJSONSchema = (t, n, r) => Lo(e, t, n, r), e.unwrap = () => e._zod.def.innerType;
});
function mc(e, t) {
	return new pc({
		type: "nonoptional",
		innerType: e,
		...x(t)
	});
}
var hc = /*@__PURE__*/ T("ZodCatch", (e, t) => {
	fi.init(e, t), I.init(e, t), e._zod.processJSONSchema = (t, n, r) => Ho(e, t, n, r), e.unwrap = () => e._zod.def.innerType, e.removeCatch = e.unwrap;
});
function gc(e, t) {
	return new hc({
		type: "catch",
		innerType: e,
		catchValue: typeof t == "function" ? t : it(t)
	});
}
var _c = /*@__PURE__*/ T("ZodPipe", (e, t) => {
	pi.init(e, t), I.init(e, t), e._zod.processJSONSchema = (t, n, r) => Uo(e, t, n, r), e.in = t.in, e.out = t.out;
});
function vc(e, t) {
	return new _c({
		type: "pipe",
		in: e,
		out: t
	});
}
var yc = /*@__PURE__*/ T("ZodReadonly", (e, t) => {
	hi.init(e, t), I.init(e, t), e._zod.processJSONSchema = (t, n, r) => Wo(e, t, n, r), e.unwrap = () => e._zod.def.innerType;
});
function bc(e) {
	return new yc({
		type: "readonly",
		innerType: e
	});
}
var xc = /*@__PURE__*/ T("ZodCustom", (e, t) => {
	_i.init(e, t), I.init(e, t), e._zod.processJSONSchema = (t, n, r) => wo(e, t, n, r);
});
function Sc(e, t = {}) {
	return /* @__PURE__ */ Va(xc, e, t);
}
function Cc(e, t) {
	return /* @__PURE__ */ Ha(e, t);
}
// src/zod-setup.ts
D({ jitless: !0 });
// package.json
var wc = "0.1.4", Tc = (e) => ({
	ok: !1,
	problems: [`file: ${e}`]
});
function Ec(e) {
	if (e.length > 262144) return Tc("larger than 256 KB");
	let t;
	try {
		t = new TextDecoder("utf-8", {
			fatal: !0,
			ignoreBOM: !0
		}).decode(e);
	} catch {
		return Tc("not valid UTF-8 text");
	}
	let n;
	try {
		n = JSON.parse(t);
	} catch (e) {
		return Tc(`not valid JSON (${e.message})`);
	}
	let r;
	try {
		r = Dc(t);
	} catch {
		return Tc("nested more than 32 levels deep");
	}
	return r === null ? kc(n) ? Tc("contains invalid Unicode (a lone surrogate)") : {
		ok: !0,
		json: n
	} : Tc(`the key "${r}" appears twice in one object`);
}
function Dc(e) {
	let t = [];
	for (let n = 0; n < e.length; n++) {
		let r = e[n];
		if (r === "\"") {
			let r = n + 1;
			for (; e[r] !== "\"";) r += e[r] === "\\" ? 2 : 1;
			let i = r + 1;
			for (; i < e.length && " 	\n\r".includes(e[i]);) i++;
			let a = t[t.length - 1];
			if (e[i] === ":" && a) {
				let t = JSON.parse(e.slice(n, r + 1));
				if (a.has(t)) return t;
				a.add(t);
			}
			n = r;
		} else if (r === "{" || r === "[") {
			if (t.push(r === "{" ? /* @__PURE__ */ new Set() : null), t.length > 32) throw RangeError("nested too deeply");
		} else (r === "}" || r === "]") && t.pop();
	}
	return null;
}
var Oc = /[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/;
function kc(e) {
	return typeof e == "string" ? Oc.test(e) : Array.isArray(e) ? e.some(kc) : e && typeof e == "object" ? Object.entries(e).some(([e, t]) => Oc.test(e) || kc(t)) : !1;
}
// src/schema/text.ts
var Ac = /[\u007f-\u009f\u00ad\u034f\u061c\u115f-\u1160\u17b4-\u17b5\u180e\u200b-\u200f\u2028-\u202e\u2060-\u206f\u2800\u3164\ufeff\uffa0\ufff9-\ufffb]|[\u{e0000}-\u{e007f}]/u, W = (e) => !Ac.test(e);
H([
	"weather",
	"calendar",
	"countdown",
	"note",
	"battery",
	"media"
]);
var jc = H([
	"small",
	"detailed",
	"bold"
]), Mc = "no hidden or right-to-left control characters", Nc = (e) => L().max(e).regex(/^[^\u0000-\u001f]*$/, "no control characters").refine(W, Mc), Pc = L().min(1).max(40).regex(/^[^\u0000-\u001f ]([^\u0000-\u001f]*[^\u0000-\u001f ])?$/, "1 to 40 characters, no control characters, no space at either end").refine(W, Mc), Fc = L().regex(/^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/, "a date like 2027-06-30").refine((e) => {
	let [t, n, r] = e.split("-").map(Number), i = new Date(Date.UTC(t, n - 1, r));
	return i.getUTCMonth() === n - 1 && i.getUTCDate() === r;
}, "a date that exists on the calendar"), Ic = Ks("kind", [
	V({
		kind: U("weather"),
		look: jc,
		units: H(["c", "f"])
	}),
	V({
		kind: U("calendar"),
		look: jc,
		weekStart: H(["monday", "sunday"])
	}),
	V({
		kind: U("countdown"),
		look: jc,
		label: Pc,
		date: Fc
	}),
	V({
		kind: U("note"),
		look: jc,
		text: Nc(200)
	}),
	V({
		kind: U("battery"),
		look: jc
	}),
	V({
		kind: U("media"),
		look: jc
	})
]);
function Lc(e, t, n, r) {
	return V({
		...e,
		type: U("widget"),
		style: V({
			background: t,
			text: t,
			accent: t,
			radius: n,
			font: r
		}),
		props: Ic
	});
}
var Rc = {
	background: "color",
	text: "color",
	accent: "color",
	radius: "radius",
	font: "typography"
}, zc = L().regex(/^#[0-9a-f]{6}$/i, "a colour like #5fe3cf"), Bc = L().min(1).max(40).regex(/^[^\u0000-\u001f ]([^\u0000-\u001f]*[^\u0000-\u001f ])?$/, "1 to 40 characters, no control characters, no space at either end"), G = L().max(40).regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "lowercase words joined by dashes"), Vc = L().regex(/^\d+\.\d+\.\d+$/, "a version like 1.0.0"), K = (e, t) => Fs().min(e).max(t), Hc = (e) => !/^(con|prn|aux|nul|com[1-9\u00b9\u00b2\u00b3]|lpt[1-9\u00b9\u00b2\u00b3]|conin\$|conout\$)$/i.test(e.split(".")[0].trimEnd()), Uc = (e, t) => L().max(80).regex(RegExp(`^[a-z0-9][a-z0-9._-]*\\.(${e})$`, "i"), `a file name like ${t}`).refine(Hc, "a reserved Windows name"), Wc = Uc("jpe?g|png|webp", "midnight-city.jpg"), Gc = /^\{([a-z]+)\.([a-z0-9]+(?:-[a-z0-9]+)*)\}$/, Kc = Gc.source.slice(1, -1), q = L().regex(RegExp(`^(#[0-9a-fA-F]{6}|${Kc})$`), "a colour like #5fe3cf, or a token link like {color.accent}"), J = Ws([K(0, 48), L().regex(Gc, "a token link like {radius.md}")]), qc = H([
	"system",
	"rounded",
	"serif",
	"mono",
	"tech",
	"display",
	"handwritten",
	"condensed",
	"modern",
	"geometric"
]), Jc = [
	"display",
	"handwritten",
	"condensed",
	"modern",
	"geometric"
], Yc = Ws([qc, L().regex(Gc, "a token link like {typography.ui}")]), Xc = H([
	"cover",
	"contain",
	"center",
	"tile"
]), Zc = H([
	"top-left",
	"top-center",
	"top-right",
	"center-left",
	"center",
	"center-right",
	"bottom-left",
	"bottom-center",
	"bottom-right"
]), Qc = H(["above-windows", "desktop"]), $c = Ws([K(1, 1e4), U("auto")]), el = V({
	anchor: Zc,
	x: K(-1e4, 1e4),
	y: K(-1e4, 1e4),
	width: $c,
	height: $c
}), tl = (e) => W(e) && e.split("\\").slice(1).filter(Boolean).every((e) => Hc(e) && !/[ .]$/.test(e)), nl = L().max(260).regex(/^[a-z]:\\[^<>"|?*:\u0000-\u001f]+\.(exe|lnk)$/i, "a full path to an .exe or .lnk file").refine(tl, "a path with no device names (like nul or com1), no name ending in a space or dot, and no hidden characters"), rl = L().max(260).regex(/^\/[^\u0000-\u001f\u007f]*[^/\u0000-\u001f\u007f]\.app$/i, "a full path to an .app, like /Applications/Notes.app").refine((e) => W(e) && !e.split("/").some((e) => e === "..") && !e.split("/").slice(0, -1).some((e) => /\.app$/i.test(e)), "a path with no .. , no .app folder inside another and no hidden characters"), il = V({
	name: Bc.refine(W, "a name with no hidden characters"),
	path: L().max(260).superRefine((e, t) => {
		let n = (e.startsWith("/") ? rl : nl).safeParse(e);
		if (!n.success) for (let e of n.error.issues) t.addIssue({
			code: "custom",
			message: e.message
		});
	})
}), Y = {
	id: G,
	display: G,
	layer: Qc,
	frame: el
}, al = V({
	...Y,
	type: U("dock"),
	style: V({
		background: q,
		accent: q,
		radius: J
	}),
	props: V({
		iconSize: K(32, 80),
		autoHide: z(),
		pinned: B(il).max(24),
		magnify: K(110, 200).optional()
	})
}), ol = V({
	...Y,
	type: U("clock"),
	style: V({
		color: q,
		font: Yc
	}),
	props: V({
		hour12: z(),
		showDate: z(),
		face: H([
			"digital",
			"stacked",
			"analog",
			"ring"
		]).optional()
	})
}), sl = V({
	background: q,
	accent: q,
	radius: J
}), cl = H([
	"wifi",
	"bluetooth",
	"volume",
	"brightness",
	"night-light",
	"focus",
	"battery",
	"notifications",
	"language",
	"power"
]), ll = H([
	"start",
	"search",
	"apps",
	"tray",
	"clock"
]), ul = V({
	...Y,
	type: U("taskbar"),
	style: V({
		background: q,
		accent: q,
		text: q,
		radius: J
	}),
	props: V({
		position: H(["bottom", "top"]),
		height: K(32, 64),
		labels: z(),
		centered: z(),
		autoHide: z(),
		look: H(["bar", "pills"]).optional(),
		items: B(ll).max(5).refine((e) => new Set(e).size === e.length, "each item once").optional(),
		trayIcons: B(cl).max(10).refine((e) => new Set(e).size === e.length, "each icon once").optional()
	})
}), dl = H([
	"alt+space",
	"ctrl+space",
	"ctrl+alt+space",
	"win+shift+space"
]), fl = V({
	...Y,
	type: U("launcher"),
	style: V({
		background: q,
		accent: q,
		radius: J,
		font: Yc
	}),
	props: V({
		hotkey: dl,
		width: K(480, 900),
		results: K(4, 12),
		webSearch: z()
	})
}), pl = V({
	...Y,
	type: U("start"),
	style: sl,
	props: V({
		columns: K(3, 8),
		showRecent: z(),
		pinned: B(il).max(48)
	})
}), ml = [
	"notifications",
	"language",
	"power"
], hl = V({
	...Y,
	type: U("tray"),
	style: sl,
	props: V({
		toggles: B(cl).max(10).refine((e) => new Set(e).size === e.length, "each toggle once"),
		showMedia: z()
	})
}), gl = [
	"taskbar",
	"launcher",
	"start",
	"tray"
], _l = Lc(Y, q, J, Yc), vl = V({
	...Y,
	type: U("rail"),
	style: V({
		background: q,
		accent: q,
		text: q,
		radius: J
	}),
	props: V({
		side: H(["left", "right"]),
		width: K(36, 72),
		clock: z(),
		workspaces: K(0, 10),
		autoHide: z()
	})
}), yl = H([
	"overview",
	"media",
	"performance",
	"workspaces"
]), bl = H(["win+shift+d", "ctrl+alt+shift+d"]), xl = V({
	...Y,
	type: U("dashboard"),
	style: V({
		background: q,
		accent: q,
		text: q,
		radius: J,
		font: Yc
	}),
	props: V({
		edge: H([
			"top",
			"left",
			"right"
		]),
		tabs: B(yl).min(1).max(4).refine((e) => new Set(e).size === e.length, "each tab once"),
		hotkey: bl
	})
}), Sl = ["rail", "dashboard"], Cl = V({
	...Y,
	type: U("notifications"),
	style: V({
		background: q,
		accent: q,
		text: q,
		radius: J
	}),
	props: V({ showCalendar: z() })
}), wl = [
	"media",
	"volume",
	"battery"
], Tl = V({
	...Y,
	type: U("island"),
	style: V({
		background: q,
		accent: q,
		text: q
	}),
	props: V({
		shows: B(H(wl)).min(1).max(3).refine((e) => new Set(e).size === e.length, "each one once"),
		expandOnHover: z()
	})
}), El = ["notifications", "island"], Dl = Ks("type", [
	al,
	ol,
	ul,
	fl,
	pl,
	hl,
	_l,
	vl,
	xl,
	Cl,
	Tl
]), Ol = {
	background: "color",
	accent: "color",
	radius: "radius"
}, kl = {
	dock: { ...Ol },
	clock: {
		color: "color",
		font: "typography"
	},
	taskbar: {
		...Ol,
		text: "color"
	},
	launcher: {
		...Ol,
		font: "typography"
	},
	start: { ...Ol },
	tray: { ...Ol },
	widget: { ...Rc },
	rail: {
		...Ol,
		text: "color"
	},
	dashboard: {
		...Ol,
		text: "color",
		font: "typography"
	},
	notifications: {
		...Ol,
		text: "color"
	},
	island: {
		background: "color",
		accent: "color",
		text: "color"
	}
}, Al = V({
	id: H([
		"side",
		"main-notes",
		"stack",
		"three",
		"wide-centre",
		"grid",
		"focus"
	]),
	gap: Ws([
		U(0),
		U(8),
		U(16)
	])
}), jl = V({
	border: q,
	corners: H([
		"default",
		"round",
		"small",
		"square"
	])
}), Ml = V(Object.fromEntries([
	"arrow",
	"help",
	"working",
	"busy",
	"precision",
	"text",
	"unavailable",
	"resize-vertical",
	"resize-horizontal",
	"resize-diagonal-1",
	"resize-diagonal-2",
	"move",
	"link"
].map((e) => [e, G.optional()]))), Nl = V(Object.fromEntries([
	"click",
	"open",
	"close",
	"notify"
].map((e) => [e, G.optional()]))), Pl = V({
	corner: H([
		"top-left",
		"top-right",
		"bottom-left",
		"bottom-right"
	]),
	iconSize: K(32, 96),
	spacingX: K(0, 64),
	spacingY: K(0, 64),
	label: q,
	labelShadow: z(),
	tint: q,
	tintStrength: K(0, 60)
}), Fl = /\.(appinstaller|application|appref-ms|appx|appxbundle|bat|chm|cmd|com|cpl|diagcab|dll|exe|gadget|hta|inf|iso|jar|jnlp|js|jse|library-ms|lnk|msc|msi|msix|msixbundle|msp|pif|ps1|psc1|psm1|reg|scf|scr|sct|search-ms|settingcontent-ms|theme|themepack|url|vbe|vbs|vhd|vhdx|ws|wsc|wsf|wsh|xll)$/i, Il = (e) => L().max(e).regex(/^https:\/\/[a-z0-9-]+(\.[a-z0-9-]+)*(:\d{1,5})?(\/[^\s"<>\\^`{|}\u0000-\u001f]*)?$/i, "an https:// web address").refine(W, "an address with no hidden characters"), Ll = Ks("kind", [
	V({
		kind: U("app"),
		value: nl
	}),
	V({
		kind: U("folder"),
		value: L().max(260).regex(/^[a-z]:\\([^<>"|?*:\u0000-\u001f]*[^<>"|?*:\u0000-\u001f .])?$/i, "a full path to a folder, like C:\\Users").refine((e) => !Fl.test(e.replace(/\\+$/, "")), "a folder, not a file Windows would run").refine(tl, "a path with no device names (like nul or com1), no name ending in a space or dot, and no hidden characters")
	}),
	V({
		kind: U("link"),
		value: Il(2e3)
	}),
	V({
		kind: U("page"),
		value: G
	})
]), Rl = H([
	"ctrl+alt+shift+1",
	"ctrl+alt+shift+2",
	"ctrl+alt+shift+3",
	"ctrl+alt+shift+4",
	"ctrl+alt+shift+5",
	"ctrl+alt+shift+6",
	"ctrl+alt+shift+7",
	"ctrl+alt+shift+8",
	"ctrl+alt+shift+9"
]), zl = V({
	id: G,
	label: Bc.refine(W, "a name with no hidden characters"),
	target: Ll,
	icon: G.optional(),
	hotkey: Rl.optional(),
	col: K(0, 31),
	row: K(0, 31),
	enabled: z()
}), Bl = V({
	thickness: K(2, 24),
	color: q,
	radius: J
}), Vl = V({
	panels: H([
		"spring",
		"glide",
		"still"
	]),
	speed: H([
		"calm",
		"normal",
		"quick"
	])
}), Hl = H(["light", "dark"]), Ul = V({
	appearance: V({
		windows: Hl,
		apps: Hl
	}).optional(),
	accent: q.optional(),
	lockScreen: G.optional()
}).refine((e) => Object.values(e).some((e) => e !== void 0), "set at least one of appearance, accent or lockScreen, or leave system out"), Wl = V({
	creator: Bc.refine(W, "a name with no hidden characters").optional(),
	licence: H([
		"own-work",
		"cc0",
		"public-domain",
		"cc-by-4.0",
		"cc-by-sa-4.0",
		"cc-by-nc-4.0",
		"site-licence",
		"permission",
		"unknown"
	]).optional(),
	source: Il(300).optional()
}).refine((e) => Object.values(e).some((e) => e !== void 0), "give at least one of creator, licence or source, or leave credit out"), Gl = L().regex(/^[0-9a-f]{64}$/, "64 lowercase hex characters"), Kl = Ks("kind", [
	V({
		id: G,
		kind: U("image"),
		file: Wc,
		sha256: Gl,
		bytes: K(1, 5e7),
		credit: Wl.optional()
	}),
	V({
		id: G,
		kind: U("cursor"),
		file: Uc("cur|ani", "arrow.cur"),
		sha256: Gl,
		bytes: K(1, 1e6),
		credit: Wl.optional()
	}),
	V({
		id: G,
		kind: U("sound"),
		file: Uc("wav", "click.wav"),
		sha256: Gl,
		bytes: K(1, 2e6),
		credit: Wl.optional()
	}),
	V({
		id: G,
		kind: U("icon"),
		file: Uc("png|webp|ico", "folder.png"),
		sha256: Gl,
		bytes: K(1, 512e3),
		credit: Wl.optional()
	})
]), ql = (e) => Qs(L().max(32).regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "token names are lowercase words joined by dashes"), e).refine((e) => Object.keys(e).length <= 64, "at most 64 tokens in a group"), Jl = V({
	format: U("crackedui.theme"),
	schemaVersion: Ws([
		U(1),
		U(2),
		U(3),
		U(4),
		U(5),
		U(6),
		U(7),
		U(8)
	]),
	metadata: V({
		id: G,
		name: Bc,
		version: Vc,
		author: Bc.optional(),
		description: L().max(280).regex(/^[^\u0000-\u001f]*$/, "no control characters").optional(),
		remixOf: V({
			id: L().regex(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/, "a published theme's id"),
			name: Bc
		}).optional()
	}),
	compatibility: V({
		minimumAppVersion: Vc,
		minimumRuntimeVersion: Vc,
		platforms: B(H(["windows", "macos"])).min(1).refine((e) => new Set(e).size === e.length, "each platform once")
	}),
	designTokens: V({
		color: ql(zc),
		typography: ql(qc),
		radius: ql(K(0, 48))
	}),
	assets: B(Kl).max(64),
	displays: B(V({
		id: G,
		match: U("primary"),
		wallpaper: V({
			asset: G,
			fit: Xc
		})
	})).length(1, "exactly one display for now"),
	components: B(Dl).max(32),
	windows: jl.optional(),
	cursor: Ml.optional(),
	sounds: Nl.optional(),
	desktop: Pl.optional(),
	shortcuts: B(zl).max(48).optional(),
	edge: Bl.optional(),
	motion: Vl.optional(),
	layout: Al.optional(),
	system: Ul.optional()
});
Object.keys(Jl.shape);
var Yl = (e) => e.components.some((e) => gl.includes(e.type)) || e.assets.some((e) => e.kind !== "image") || !!(e.windows || e.cursor || e.sounds), Xl = (e) => !!(e.desktop || e.shortcuts) || e.assets.some((e) => e.kind === "icon") || e.components.some((e) => e.type === "widget" || e.type === "tray" && e.props.toggles.some((e) => ml.includes(e)) || e.type === "taskbar" && e.props.look === "pills" || "font" in e.style && Jc.includes(e.style.font)) || Object.values(e.designTokens?.typography ?? {}).some((e) => Jc.includes(e)), Zl = (e) => !!(e.edge || e.motion) || e.components.some((e) => Sl.includes(e.type) || e.type === "taskbar" && (e.props.items !== void 0 || e.props.trayIcons !== void 0)), Ql = (e) => !!e.compatibility?.platforms.includes("macos"), $l = (e) => !!e.layout || e.components.some((e) => El.includes(e.type) || e.type === "clock" && e.props.face !== void 0 || e.type === "dock" && e.props.magnify !== void 0), eu = (e) => !!e.system, tu = (e) => !!e.metadata.remixOf || e.assets.some((e) => e.credit), nu = (e, t) => Object.prototype.hasOwnProperty.call(e, t);
function ru(e, t) {
	let n = (e, n) => t.addIssue({
		code: "custom",
		path: e,
		message: n
	}), r = (e) => e.findIndex((t, n) => e.indexOf(t) !== n), i = r(e.assets.map((e) => e.id));
	i >= 0 && n([
		"assets",
		i,
		"id"
	], "this asset id is used twice");
	let a = r(e.components.map((e) => e.id));
	a >= 0 && n([
		"components",
		a,
		"id"
	], "this component id is used twice");
	let o = (t) => e.assets.find((e) => e.id === t)?.kind;
	e.displays.forEach((e, t) => {
		let r = o(e.wallpaper.asset);
		r ? r !== "image" && n([
			"displays",
			t,
			"wallpaper",
			"asset"
		], `"${e.wallpaper.asset}" is a ${r}, not a picture`) : n([
			"displays",
			t,
			"wallpaper",
			"asset"
		], `no asset called "${e.wallpaper.asset}"`);
	}), e.schemaVersion === 1 && Yl(e) && n(["schemaVersion"], "this theme uses theme format 2 parts, so schemaVersion must be 2"), e.schemaVersion < 3 && Xl(e) && n(["schemaVersion"], "this theme uses theme format 3 parts, so schemaVersion must be 3"), e.schemaVersion < 4 && Zl(e) && n(["schemaVersion"], "this theme uses theme format 4 parts, so schemaVersion must be 4"), e.schemaVersion < 5 && Ql(e) && n(["schemaVersion"], "this theme lists macos, a theme format 5 platform, so schemaVersion must be 5"), e.schemaVersion < 6 && $l(e) && n(["schemaVersion"], "this theme uses theme format 6 parts, so schemaVersion must be 6"), e.schemaVersion < 7 && eu(e) && n(["schemaVersion"], "this theme sets Windows' own look, a theme format 7 part, so schemaVersion must be 7"), e.schemaVersion < 8 && tu(e) && n(["schemaVersion"], "this theme uses credit or remixOf, theme format 8 parts, so schemaVersion must be 8");
	for (let t of [
		...gl,
		...Sl,
		...El
	]) e.components.filter((e) => e.type === t).length > 1 && n(["components"], `a theme has at most one ${t}`);
	let s = (t, r) => {
		for (let [i, a] of Object.entries(e[t] ?? {})) {
			if (a === void 0) continue;
			let e = o(a);
			e ? e !== r && n([t, i], `"${a}" is a ${e}, not a ${r}`) : n([t, i], `no asset called "${a}"`);
		}
	};
	s("cursor", "cursor"), s("sounds", "sound");
	let c = (t, r) => {
		let i = r === void 0 ? null : Gc.exec(r);
		i && i[1] !== "color" ? n(t, `links to ${r}, but ${t[t.length - 1]} needs a color token`) : i && !nu(e.designTokens.color, i[2]) && n(t, `there's no token called ${r}`);
	};
	c(["windows", "border"], e.windows?.border), c(["desktop", "label"], e.desktop?.label), c(["desktop", "tint"], e.desktop?.tint), c(["edge", "color"], e.edge?.color), c(["system", "accent"], e.system?.accent);
	let l = e.system?.lockScreen, u = l === void 0 ? null : o(l) ?? "missing";
	u === "missing" ? n(["system", "lockScreen"], `no asset called "${l}"`) : u && u !== "image" && n(["system", "lockScreen"], `"${l}" is a ${u}, not a picture`);
	let d = typeof e.edge?.radius == "string" ? Gc.exec(e.edge.radius) : null;
	d && d[1] !== "radius" ? n(["edge", "radius"], `links to ${e.edge.radius}, but radius needs a radius token`) : d && !nu(e.designTokens.radius, d[2]) && n(["edge", "radius"], `there's no token called ${e.edge.radius}`);
	let f = e.shortcuts ?? [], p = r(f.map((e) => e.id));
	p >= 0 && n([
		"shortcuts",
		p,
		"id"
	], "this shortcut id is used twice");
	let m = r(f.flatMap((e) => e.hotkey ? [e.hotkey] : []));
	m >= 0 && n(["shortcuts"], `two shortcuts use ${f.filter((e) => e.hotkey)[m].hotkey}`);
	let h = r(f.map((e) => `${e.col},${e.row}`));
	h >= 0 && n(["shortcuts", h], "two shortcuts are in the same place on the grid"), f.forEach((e, t) => {
		if (e.icon === void 0) return;
		let r = o(e.icon);
		r ? r !== "icon" && n([
			"shortcuts",
			t,
			"icon"
		], `"${e.icon}" is a ${r}, not an icon`) : n([
			"shortcuts",
			t,
			"icon"
		], `no asset called "${e.icon}"`);
	}), e.components.filter((e) => e.type === "widget").length > 8 && n(["components"], "at most 8 widgets"), e.components.forEach((t, r) => {
		e.displays.some((e) => e.id === t.display) || n([
			"components",
			r,
			"display"
		], `no display called "${t.display}"`);
		for (let [i, a] of Object.entries(t.style)) {
			let o = typeof a == "string" ? Gc.exec(a) : null;
			if (!o) continue;
			let s = kl[t.type][i];
			o[1] === s ? nu(e.designTokens[s], o[2]) || n([
				"components",
				r,
				"style",
				i
			], `there's no token called ${a}`) : n([
				"components",
				r,
				"style",
				i
			], `links to ${a}, but ${i} needs a ${s} token`);
		}
	});
}
var iu = Jl.superRefine(ru), au = (e, t) => {
	let [n, r] = [e, t].map((e) => e.split(".").map(Number));
	for (let e = 0; e < 3; e++) if (n[e] !== r[e]) return n[e] > r[e];
	return !1;
};
function ou(e) {
	if (!e || typeof e != "object" || Array.isArray(e)) return "file: not a theme (expected a JSON object)";
	let t = e;
	if (t.format !== "crackedui.theme") return "format: not a QloudUI theme (expected \"crackedui.theme\")";
	if (typeof t.schemaVersion == "number" && t.schemaVersion > 8) return `schemaVersion: made for a newer QloudUI (theme format ${t.schemaVersion}). Update QloudUI to open it.`;
	let n = t.compatibility && typeof t.compatibility == "object" ? t.compatibility.minimumAppVersion : void 0;
	return typeof n == "string" && /^\d+\.\d+\.\d+$/.test(n) && au(n, "0.1.4") ? `compatibility.minimumAppVersion: needs QloudUI ${n} or newer (this is ${wc})` : null;
}
function su(e) {
	let t = ou(e);
	if (t) return {
		ok: !1,
		problems: [t]
	};
	let n = iu.safeParse(e);
	return n.success ? {
		ok: !0,
		theme: n.data
	} : {
		ok: !1,
		problems: n.error.issues.map((e) => `${e.path.join(".") || "file"}: ${e.message}`)
	};
}
var cu = Object.values(/* @__PURE__ */ Object.assign({
	"../../resources/default-themes/arena.json": e,
	"../../resources/default-themes/catppuccin-mocha.json": t,
	"../../resources/default-themes/cloud-nine.json": n,
	"../../resources/default-themes/cumulus.json": r,
	"../../resources/default-themes/ink-paper.json": i,
	"../../resources/default-themes/lofi-room.json": a,
	"../../resources/default-themes/midnight-city.json": o,
	"../../resources/default-themes/study-os.json": s
})).map((e) => iu.parse(e));
Object.values(/* @__PURE__ */ Object.assign({
	"../../resources/premium-themes/aero-dream.json": c,
	"../../resources/premium-themes/attic-rain.json": l,
	"../../resources/premium-themes/aura-glow.json": u,
	"../../resources/premium-themes/desk-grid.json": d,
	"../../resources/premium-themes/dune-hour.json": f,
	"../../resources/premium-themes/glasshouse.json": p,
	"../../resources/premium-themes/ice-cave.json": m,
	"../../resources/premium-themes/kyoto-rain.json": h,
	"../../resources/premium-themes/liquid-chrome.json": g,
	"../../resources/premium-themes/night-orbit.json": ee,
	"../../resources/premium-themes/pixel-night.json": te
})).map((e) => iu.parse(e));
// src/import-words.ts
var lu = 40, X = "Nothing in it was run.", uu = {
	metadata: "its name and details",
	designTokens: "its colours, fonts and sizes",
	displays: "its wallpaper and screen",
	components: "the parts of its desktop",
	assets: "its list of files",
	windows: "its window style",
	cursor: "its cursor",
	sounds: "its sounds",
	desktop: "its desktop icons",
	shortcuts: "its shortcuts",
	edge: "its edge shell",
	motion: "its motion",
	layout: "its window layout",
	system: "its Windows look",
	widgets: "its widgets",
	compatibility: "its version details",
	schemaVersion: "its version details",
	file: "the file's top level"
};
function du(e) {
	let t = e[0] ?? "", n = (e) => e.test(t);
	if (n(/^file: larger than/)) return `It's larger than 256 KB, so it can't be a theme file. ${X}`;
	if (n(/^file: not valid UTF-8/)) return `Its text isn't saved as UTF-8, the only kind a theme file can be. ${X}`;
	if (n(/^file: not valid JSON/)) return `Its text isn't laid out the way a theme is. It may be cut off or damaged. ${X}`;
	if (n(/^file: nested more than/)) return `It's built in a way no theme is, so it wasn't read any further. ${X}`;
	if (n(/^file: the key .* appears twice/)) return `It gives the same setting twice, so which one counts isn't clear. ${X}`;
	if (n(/^file: contains invalid Unicode/)) return `Some of its text has broken characters. ${X}`;
	if (n(/^(file: not a theme|format:)/)) return `It isn't a QloudUI theme. ${X}`;
	if (n(/^schemaVersion: made for a newer/)) return "It was made for a newer QloudUI. Update QloudUI to open it.";
	let r = /^compatibility\.minimumAppVersion: needs QloudUI (\S+) or newer/.exec(t);
	if (r) return `It needs QloudUI ${r[1]} or newer. Update QloudUI to open it.`;
	let i = [...new Set(e.map((e) => uu[e.split(/[.:]/)[0]] ?? uu.file))], a = i.length > 1 ? `${i.slice(0, -1).join(", ")} and ${i[i.length - 1]}` : i[0], o = /^([^:\s]+): /.exec(t)?.[1];
	return `It has settings this app can't read, in ${a}${o && o !== "file" ? `, starting with ${o}` : ""}, so it can't be opened. ${X}`;
}
function fu(e) {
	let t = e.slice(0, lu);
	return /[\uD800-\uDBFF]$/.test(t) && (t = t.slice(0, -1)), t.trimEnd();
}
function pu(e) {
	if (!e.length) return {
		ok: !1,
		say: `It's empty. ${X}`
	};
	if (e[0] === 239 && e[1] === 187 && e[2] === 191) return {
		ok: !1,
		say: `It starts with a hidden mark some editors add (a byte-order mark), which a theme file can't have. Save it as UTF-8 without one. ${X}`
	};
	let t = Ec(e);
	if (!t.ok) return {
		ok: !1,
		say: du(t.problems)
	};
	let n = [], r = t.json?.metadata;
	r && typeof r.name == "string" && r.name.length > lu && (r.name = fu(r.name), n.push(`Its name was longer than ${lu} characters, so it's kept as "${r.name}".`));
	let i = su(t.json);
	return i.ok ? {
		ok: !0,
		theme: i.theme,
		notes: n
	} : {
		ok: !1,
		say: du(i.problems)
	};
}
// src/limits.ts
var mu = 5e7, hu = Uint32Array.from({ length: 256 }, (e, t) => {
	let n = t;
	for (let e = 0; e < 8; e++) n = n & 1 ? 0xedb88320 ^ n >>> 1 : n >>> 1;
	return n >>> 0;
});
function gu(e) {
	let t = 0xffffffff;
	for (let n = 0; n < e.length; n++) t = hu[(t ^ e[n]) & 255] ^ t >>> 8;
	return (t ^ 0xffffffff) >>> 0;
}
var _u = 33;
function vu(e) {
	let t = new TextEncoder(), n = [], r = [], i = 0;
	for (let a of e) {
		let e = t.encode(a.name), o = gu(a.data), s = new Uint8Array(30 + e.length), c = new DataView(s.buffer);
		c.setUint32(0, 67324752, !0), c.setUint16(4, 20, !0), c.setUint16(12, _u, !0), c.setUint32(14, o, !0), c.setUint32(18, a.data.length, !0), c.setUint32(22, a.data.length, !0), c.setUint16(26, e.length, !0), s.set(e, 30);
		let l = new Uint8Array(46 + e.length), u = new DataView(l.buffer);
		u.setUint32(0, 33639248, !0), u.setUint16(4, 20, !0), u.setUint16(6, 20, !0), u.setUint16(14, _u, !0), u.setUint32(16, o, !0), u.setUint32(20, a.data.length, !0), u.setUint32(24, a.data.length, !0), u.setUint16(28, e.length, !0), u.setUint32(42, i, !0), l.set(e, 46), n.push(s, a.data), r.push(l), i += s.length + a.data.length;
	}
	let a = r.reduce((e, t) => e + t.length, 0), o = /* @__PURE__ */ new Uint8Array(22), s = new DataView(o.buffer);
	s.setUint32(0, 0x6054b50, !0), s.setUint16(8, e.length, !0), s.setUint16(10, e.length, !0), s.setUint32(12, a, !0), s.setUint32(16, i, !0);
	let c = new Uint8Array(i + a + 22), l = 0;
	for (let e of [
		...n,
		...r,
		o
	]) c.set(e, l), l += e.length;
	return c;
}
// src/open-bundle.ts
var yu = mu, bu = {
	cursor: 1e6,
	sound: 2e6,
	icon: 512e3
}, xu = "setup.json", Su = cu.map((e) => ({
	name: e.metadata.name,
	asset: e.assets.find((t) => t.id === e.displays[0].wallpaper.asset)
})), Cu = 64e6, wu = 66, Tu = /^[a-z0-9-]+\.[a-z0-9]+$/, Eu = (e) => e.kind === "image" ? yu : bu[e.kind], Du = new Set(Su.map((e) => e.asset.sha256)), Ou = (e) => e.assets.filter((e) => !Du.has(e.sha256));
function ku(e) {
	let t = new DataView(e.buffer, e.byteOffset, e.byteLength), n = -1;
	for (let r = e.length - 22; r >= Math.max(0, e.length - 22 - 65535); r--) if (t.getUint32(r, !0) === 0x6054b50) {
		n = r;
		break;
	}
	if (n < 0) return "damaged";
	let r = t.getUint16(n + 10, !0), i = t.getUint32(n + 12, !0), a = t.getUint32(n + 16, !0);
	if (r > wu) return `has ${r} files inside. A theme carries at most 64`;
	if (a + i > n) return "damaged";
	let o = [], s = new TextDecoder("utf-8", { fatal: !0 });
	for (let i = 0, c = a; i < r; i++) {
		if (c + 46 > n || t.getUint32(c, !0) !== 33639248) return "damaged";
		let r = t.getUint16(c + 8, !0), i = t.getUint16(c + 10, !0), l = t.getUint32(c + 16, !0), u = t.getUint32(c + 20, !0), d = t.getUint32(c + 24, !0), f = t.getUint16(c + 28, !0), p = t.getUint16(c + 30, !0), m = t.getUint16(c + 32, !0), h = t.getUint32(c + 42, !0), g;
		try {
			g = s.decode(e.subarray(c + 46, c + 46 + f));
		} catch {
			return "damaged";
		}
		if (r & 1) return `has a locked (encrypted) file inside, ${g}`;
		if (!Tu.test(g)) return `has a file named "${[...g].slice(0, 60).join("")}" inside. A theme's files have plain names and no folders`;
		if (i !== 0 && i !== 8) return `packs ${g} in a way this app can't read`;
		if (o.some((e) => e.name === g)) return `has ${g} inside twice`;
		if (h + 30 > e.length || t.getUint32(h, !0) !== 67324752) return "damaged";
		let ee = h + 30 + t.getUint16(h + 26, !0) + t.getUint16(h + 28, !0);
		if (ee + u > a) return "damaged";
		o.push({
			name: g,
			method: i,
			crc: l,
			size: d,
			data: e.subarray(ee, ee + u)
		}), c += 46 + f + p + m;
	}
	return o;
}
async function Au(e) {
	if (e.method === 0) return e.data.length === e.size && gu(e.data) === e.crc ? e.data : null;
	let t = 0, n = new ReadableStream({ pull(n) {
		t >= e.data.length ? n.close() : n.enqueue(e.data.subarray(t, t += 16384));
	} }).pipeThrough(new DecompressionStream("deflate-raw")).getReader(), r = [], i = 0;
	try {
		for (;;) {
			let { done: t, value: a } = await n.read();
			if (t) break;
			if (i += a.length, i > e.size) return await n.cancel().catch(() => {}), null;
			r.push(a);
		}
	} catch {
		return null;
	}
	if (i !== e.size) return null;
	let a = new Uint8Array(i), o = 0;
	for (let e of r) a.set(e, o), o += e.length;
	return gu(a) === e.crc ? a : null;
}
var ju = (e) => [...new Uint8Array(e)].map((e) => e.toString(16).padStart(2, "0")).join(""), Mu = (e) => e >= 1e6 ? `${(e / 1e6).toFixed(1).replace(/\.0$/, "")} MB` : `${Math.max(1, Math.round(e / 1e3))} KB`;
async function Nu(e, t, n) {
	if (e.length > 64e6) return {
		ok: !1,
		say: `is ${Mu(e.length)}. A theme with its files can be up to ${Mu(Cu)}`
	};
	let r = ku(e);
	if (typeof r == "string") return {
		ok: !1,
		say: r === "damaged" ? "is damaged, or isn't a QloudUI theme" : r
	};
	let i = r.reduce((e, t) => e + t.size, 0), a = n ?? 64e6;
	if (n && r.some((e) => e.method !== 0)) return {
		ok: !1,
		say: "was packed by another program. Submit it from the app"
	};
	if (i > a) return {
		ok: !1,
		say: `would unpack to ${Mu(i)}. A theme with its files can be up to ${Mu(a)}`
	};
	let o = r.find((e) => e.name === "theme.json");
	if (!o) return {
		ok: !1,
		say: "has no theme.json inside, so it isn't a QloudUI theme"
	};
	if (o.size > 262144) return {
		ok: !1,
		say: "has a theme.json larger than 256 KB"
	};
	let s = await Au(o);
	if (!s) return {
		ok: !1,
		say: "has a damaged theme.json"
	};
	let c = pu(s);
	if (!c.ok) return {
		ok: !1,
		say: `has a theme inside with a problem. ${c.say.replace(/\.$/, "")}`
	};
	let l = new Map(Ou(c.theme).map((e) => [e.file, e])), u = [], d;
	for (let e of r) {
		if (e === o) continue;
		if (t && e.name === "setup.json") {
			let n = e.size <= 5e6 ? await Au(e) : null, r = n && t(n);
			if (!r) return {
				ok: !1,
				say: `has a damaged ${xu} inside`
			};
			d = r;
			continue;
		}
		let n = l.get(e.name);
		if (!n) return {
			ok: !1,
			say: `has ${e.name} inside, which the theme doesn't use`
		};
		if (e.size > Eu(n)) return {
			ok: !1,
			say: `has ${e.name} inside at ${Mu(e.size)}. ${{
				image: "Pictures",
				cursor: "Cursors",
				sound: "Sounds",
				icon: "Icons"
			}[n.kind]} can be up to ${Mu(Eu(n))}`
		};
		let r = await Au(e), i = {
			ok: !1,
			say: `has ${e.name} inside, which was changed after the theme was made, so nothing was added`
		};
		if (!r || r.length !== n.bytes) return r ? i : {
			ok: !1,
			say: `has a damaged ${e.name} inside`
		};
		if (ju(await crypto.subtle.digest("SHA-256", r)) !== n.sha256) return i;
		u.push({
			asset: n,
			bytes: r
		});
	}
	return {
		ok: !0,
		theme: c.theme,
		themeBytes: s,
		files: u,
		notes: c.notes,
		...d && { setup: d }
	};
}
// src/inside.ts
var Pu = {
	wallpaper: "Wallpaper",
	dock: "Dock",
	clock: "Clock",
	taskbar: "Taskbar",
	launcher: "Launcher",
	start: "Start panel",
	tray: "Quick settings",
	windows: "Window style",
	cursor: "Cursor",
	sounds: "Sounds",
	desktop: "Desktop",
	shortcuts: "Desktop shortcuts",
	widget: "Widgets",
	rail: "Side rail",
	dashboard: "Dashboard",
	edge: "Screen frame",
	motion: "Motion",
	notifications: "Notification panel",
	island: "Island",
	layout: "Window layout",
	system: "Windows look"
};
function Fu(e) {
	let t = /* @__PURE__ */ new Set(["wallpaper", ...e.components.map((e) => e.type)]);
	return e.windows && t.add("windows"), e.cursor && Object.values(e.cursor).some(Boolean) && t.add("cursor"), e.sounds && Object.values(e.sounds).some(Boolean) && t.add("sounds"), e.desktop && t.add("desktop"), e.edge && t.add("edge"), e.motion && t.add("motion"), e.layout && t.add("layout"), e.system && t.add("system"), e.shortcuts?.length && t.add("shortcuts"), Object.keys(Pu).filter((e) => t.has(e));
}
var Iu = (e) => ({
	parts: Fu(e),
	platforms: e.compatibility.platforms,
	version: /^(\d{1,5}\.){2}\d{1,5}$/.test(e.metadata.version) ? e.metadata.version : null,
	format: e.schemaVersion
}), Lu = {
	IHDR: 13,
	PLTE: 768,
	tRNS: 256,
	gAMA: 4,
	cHRM: 32,
	sRGB: 1,
	sBIT: 4,
	cICP: 4
}, Ru = {
	WEBP: {
		is: "webp",
		most: {
			VP8X: 10,
			ALPH: 1e400,
			"VP8 ": 1e400,
			VP8L: 1e400
		}
	},
	WAVE: {
		is: "wav",
		most: {
			"fmt ": 40,
			fact: 4,
			data: 1e400
		}
	},
	ACON: {
		is: "ani",
		most: {
			anih: 36,
			rate: 4096,
			"seq ": 4096,
			LIST: 1e400
		}
	}
}, zu = [
	219,
	192,
	193,
	194,
	196,
	218,
	221
], Bu = 2e4;
function Vu(e) {
	let t = new DataView(e.buffer, e.byteOffset, e.byteLength), n = (t, n) => String.fromCharCode(...e.subarray(t, t + n)), r = [], i = /* @__PURE__ */ new Set(), a = (e, t, n) => n <= (e[t] ?? -1) && !i.has(t) && !!i.add(t), o = 0;
	try {
		if (e[0] === 255 && e[1] === 216 && e[2] === 255) for (let e = 2;;) {
			if (t.getUint8(e) !== 255 || ++o > Bu) return null;
			let s = t.getUint8(e + 1);
			if (s === 255) {
				e++;
				continue;
			}
			if (s === 217) return i.has("size") && i.has("scan") ? {
				is: "jpg",
				end: e + 2,
				extra: r
			} : null;
			if (s === 1 || s >= 208 && s <= 216) return null;
			let c = 2 + t.getUint16(e + 2);
			if (s >= 192 && s <= 194) {
				if (c !== 10 + 3 * t.getUint8(e + 9) || i.has("size")) return null;
				i.add("size");
			}
			if (zu.includes(s) || s === 224 && n(e + 4, 5) === "JFIF\0" && a({ JFIF: 18 }, "JFIF", c) || s === 238 && n(e + 4, 5) === "Adobe" && a({ Adobe: 16 }, "Adobe", c) || r.push([e, e + c]), s === 218 && c !== 8 + 2 * t.getUint8(e + 4)) return null;
			if (e += c, s === 218) for (i.add("scan"); t.getUint8(e) !== 255 || t.getUint8(e + 1) === 0 || t.getUint8(e + 1) >= 208 && t.getUint8(e + 1) <= 215;) e++;
		}
		if (n(0, 8) === "PNG\r\n\n") {
			if (n(12, 4) !== "IHDR" || t.getUint32(8) !== 13) return null;
			for (let s = 8;;) {
				let c = t.getUint32(s), l = n(s + 4, 4), u = s;
				if (++o > Bu) return null;
				if (s += 12 + c, t.getUint8(s - 1), l === "IEND") return i.has("IDAT") && c === 0 ? {
					is: "png",
					end: s,
					extra: r
				} : null;
				if (l === "IDAT") {
					if (!i.has(l) && ((e[u + 8] & 15) != 8 || t.getUint16(u + 8) % 31)) return null;
					i.add(l);
				} else a(Lu, l, c) || r.push([u, s]);
			}
		}
		if (n(0, 4) === "RIFF") {
			let s = Ru[n(8, 4)], c = t.getUint32(4, !0), l = 8 + c + (c % 2 && e.length > 8 + c ? 1 : 0);
			if (!s || l > e.length) return null;
			for (let i = 12; i < 8 + c;) {
				let c = n(i, 4), u = t.getUint32(i + 4, !0), d = Math.min(i + 8 + u + u % 2, l);
				if (i + 8 + u > l || ++o > Bu) return null;
				if (c === "LIST" && n(i + 8, 4) !== "fram" || !a(s.most, c, u)) r.push([i, d]), i = d;
				else {
					if (c === "LIST") for (let r = i + 12; r < i + 8 + u;) {
						let a = t.getUint32(r + 4, !0), o = n(r, 4) === "icon" && r + 8 + a <= i + 8 + u ? Vu(e.subarray(r + 8, r + 8 + a)) : null;
						if (!o || o.is !== "cur" && o.is !== "ico" || o.end !== a || o.extra.length) return null;
						r += 8 + a + a % 2;
					}
					if (c === "VP8L" && e[i + 8] !== 47 || c === "VP8 " && (e[i + 11] !== 157 || e[i + 12] !== 1 || e[i + 13] !== 42)) return null;
					i = d;
				}
			}
			return (s.is === "webp" ? i.has("VP8 ") !== i.has("VP8L") : s.is === "wav" ? i.has("fmt ") && i.has("data") : i.has("anih") && i.has("LIST")) ? {
				is: s.is,
				end: l,
				extra: r
			} : null;
		}
		let s = t.getUint16(2, !0), c = t.getUint16(4, !0);
		if (t.getUint16(0, !0) === 0 && (s === 1 || s === 2) && c > 0) {
			let n = Array.from({ length: c }, (e, n) => [t.getUint32(6 + 16 * n + 12, !0), t.getUint32(6 + 16 * n + 8, !0)]).sort((e, t) => e[0] - t[0]), i = 6 + 16 * c;
			for (let [r, a] of n) {
				if (r !== i || (i += a) > e.length) return null;
				if (t.getUint32(r) === 0x89504e47) {
					let t = Vu(e.subarray(r, i));
					if (!t || t.end !== a || t.extra.length) return null;
				} else if (t.getUint32(r, !0) !== 40 || a < Hu(t, r)) return null;
			}
			return {
				is: s === 1 ? "ico" : "cur",
				end: i,
				extra: r
			};
		}
	} catch {}
	return null;
}
function Hu(e, t) {
	let n = e.getInt32(t + 4, !0), r = Math.abs(e.getInt32(t + 8, !0)) / 2, i = e.getUint16(t + 14, !0);
	return n > 0 && r >= 1 && i > 0 ? 40 + Math.ceil(n * i / 32) * 4 * r : 1e400;
}
var Uu = 5242880, Wu = L().max(40).regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "lowercase words joined by dashes"), Gu = L().regex(/^\d+\.\d+\.\d+$/, "a version like 1.0.0"), Z = (e, t) => Fs().min(e).max(t), Ku = "no hidden or right-to-left control characters", qu = (e) => L().min(1).max(e).regex(/^[^\u0000-\u001f]*$/, "no control characters").refine(W, Ku).refine((e) => !/:\/\/|\\|\.\.\//.test(e), "no web addresses or paths"), Ju = L().regex(/^[0-9a-f]{64}$/, "64 lowercase hex characters"), Yu = (e) => {
	let [t, n, r] = e.split("-").map(Number), i = new Date(Date.UTC(t, n - 1, r));
	return i.getUTCMonth() === n - 1 && i.getUTCDate() === r;
}, Xu = H([
	"theme",
	"dock",
	"taskbar",
	"widget",
	"island",
	"start",
	"launcher",
	"plugin",
	"cursor",
	"icons",
	"sound",
	"motion",
	"wallpaper"
]), Zu = [
	"cpu",
	"memory",
	"network",
	"battery",
	"volume",
	"disk"
], Qu = H([
	"time",
	"date",
	"media",
	"weather",
	"calendar",
	"countdown",
	...Zu
]), $u = H(Zu), ed = Ws([H([
	"accent",
	"text",
	"surface",
	"muted"
]), L().regex(/^#[0-9a-f]{6}$/i, "a colour like #5fe3cf")]), td = [
	"dot",
	"bolt",
	"wave",
	"star",
	"chevron"
], nd = [
	"grain",
	"lines",
	"dots",
	"glow",
	"stripes",
	"grid",
	"rings",
	"waves",
	"checks"
], rd = [
	"circle",
	"square",
	"diamond",
	"triangle",
	"cross",
	"ring"
], Q = {
	at: Xs([
		Z(0, 2e3),
		Z(0, 2e3),
		Z(1, 2e3),
		Z(1, 2e3)
	]),
	color: ed.optional(),
	opacity: Z(10, 100).optional(),
	motion: H([
		"pulse",
		"drift",
		"sweep",
		"bob",
		"spin"
	]).optional(),
	radius: H([
		"none",
		"sm",
		"md",
		"pill"
	]).optional()
}, id = Ks("block", [
	V({
		block: U("text"),
		...Q,
		reading: Qu.optional(),
		text: qu(24).optional(),
		size: H([
			"sm",
			"md",
			"lg"
		]).optional()
	}).refine((e) => e.reading === void 0 != (e.text === void 0), "give either a reading or a text, not both"),
	V({
		block: U("icon"),
		...Q,
		icon: H(td)
	}),
	V({
		block: U("ring"),
		...Q,
		reading: $u.optional()
	}),
	V({
		block: U("bar"),
		...Q,
		reading: $u.optional()
	}),
	V({
		block: U("graph"),
		...Q,
		reading: $u
	}),
	V({
		block: U("waveform"),
		...Q,
		reading: H(["volume", "media"]).optional()
	}),
	V({
		block: U("picture"),
		...Q,
		art: H(nd)
	}),
	V({
		block: U("list"),
		...Q,
		rows: B(Qu).min(1).max(4)
	}),
	V({
		block: U("button"),
		...Q,
		label: qu(16)
	}),
	V({
		block: U("shape"),
		...Q,
		shape: H(rd),
		outline: z().optional()
	}),
	V({
		block: U("gradient"),
		...Q,
		to: ed,
		angle: Z(0, 359)
	})
]), ad = V({
	box: V({
		w: Z(40, 2e3),
		h: Z(20, 2e3),
		radius: H([
			"sm",
			"md",
			"lg",
			"pill"
		]),
		plate: H([
			"glass",
			"solid",
			"none"
		]).optional(),
		shape: H([
			"round",
			"arch",
			"drop",
			"leaf",
			"tab"
		]).optional(),
		border: V({
			w: Z(1, 3),
			color: ed
		}).optional(),
		shadow: H([
			"none",
			"soft",
			"lift",
			"hard"
		]).optional(),
		place: H(["left"]).optional()
	}),
	blocks: B(id).max(24)
}).superRefine((e, t) => e.blocks.forEach((n, r) => {
	let [i, a, o, s] = n.at;
	(i + o > e.box.w || a + s > e.box.h) && t.addIssue({
		code: "custom",
		path: [
			"blocks",
			r,
			"at"
		],
		message: "this block reaches outside the box"
	});
})), od = [
	"dock",
	"taskbar",
	"widget",
	"island",
	"start",
	"launcher"
], $ = L().regex(/^#[0-9a-f]{6}$/i, "a colour like #5fe3cf"), sd = V({
	accent: $,
	text: $,
	surface: $
}), cd = {
	format: U(1),
	name: qu(40)
}, ld = [
	"timer",
	"todo",
	"photos"
], ud = V({
	...cd,
	kind: H(od),
	look: ad,
	palette: sd.optional(),
	app: H(ld).optional(),
	minutes: Xs([Z(1, 120), Z(1, 60)]).optional()
}).refine((e) => e.look.box.place === void 0 || e.kind === "taskbar", {
	path: [
		"look",
		"box",
		"place"
	],
	message: "only a taskbar can stand on the left"
}).refine((e) => e.app === void 0 || e.kind === "widget", {
	path: ["app"],
	message: "only a widget can be a timer or a to-do card"
}).refine((e) => e.minutes === void 0 || e.app === "timer", {
	path: ["minutes"],
	message: "minutes are for a timer"
}), dd = V({
	angle: Z(0, 359),
	stops: B(V({
		at: Z(0, 100),
		color: $
	})).min(2).max(4),
	glow: V({
		x: Z(0, 100),
		y: Z(0, 100),
		r: Z(10, 100),
		color: $,
		opacity: Z(10, 100)
	}).optional(),
	grain: Z(0, 40).optional(),
	strokes: B(V({
		x: Z(0, 100),
		y: Z(0, 100),
		len: Z(5, 120),
		thick: Z(1, 40),
		angle: Z(0, 359),
		opacity: Z(5, 100),
		color: $
	})).max(8).optional(),
	seal: V({
		x: Z(0, 100),
		y: Z(0, 100),
		size: Z(1, 12),
		color: $,
		opacity: Z(10, 100)
	}).optional(),
	layers: B(V({
		kind: H([
			"peaks",
			"hills",
			"dunes"
		]),
		y: Z(0, 100),
		amp: Z(1, 60),
		detail: Z(1, 8),
		seed: Z(0, 9999),
		color: $,
		to: $.optional(),
		opacity: Z(10, 100)
	})).max(6).optional(),
	sun: V({
		x: Z(0, 100),
		y: Z(0, 100),
		size: Z(1, 40),
		color: $,
		opacity: Z(10, 100),
		halo: Z(0, 100).optional()
	}).optional(),
	stars: V({
		count: Z(10, 400),
		seed: Z(0, 9999),
		top: Z(5, 100),
		color: $,
		opacity: Z(10, 100)
	}).optional()
}), fd = V({
	...cd,
	kind: U("theme"),
	palette: sd,
	parts: V({
		dock: ad.optional(),
		taskbar: ad.optional(),
		island: ad.optional(),
		start: ad.optional(),
		launcher: ad.optional()
	}),
	scenes: B(dd).min(6).max(12).optional()
}).refine((e) => Object.keys(e.parts).length >= 2, {
	path: ["parts"],
	message: "a theme gives looks to at least two parts"
}).refine((e) => Object.keys(e.parts).every((t) => t === "taskbar" || e.parts[t]?.box.place === void 0), {
	path: ["parts"],
	message: "only a taskbar can stand on the left"
}), pd = L().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "a time like 07:30"), md = Ks("type", [
	V({
		type: U("time"),
		from: pd,
		to: pd,
		days: B(Fs().min(0).max(6)).min(1).max(7).optional()
	}).refine((e) => e.from !== e.to, { message: "from and to are different times" }).refine((e) => !e.days || new Set(e.days).size === e.days.length, { message: "each day once" }),
	V({ type: U("switch") }),
	V({
		type: U("sun"),
		while: H(["up", "down"])
	}),
	V({
		type: U("battery"),
		below: Z(5, 100)
	}),
	V({ type: U("fullscreen") }),
	V({
		type: U("hotkey"),
		keys: H([
			"ctrl+alt+1",
			"ctrl+alt+2",
			"ctrl+alt+3",
			"ctrl+alt+4",
			"ctrl+alt+5",
			"ctrl+alt+6",
			"ctrl+alt+7",
			"ctrl+alt+8",
			"ctrl+alt+9"
		])
	})
]), hd = [
	"24h",
	"seconds",
	"week",
	"short",
	"utc",
	"new-york",
	"tokyo",
	"sydney"
], gd = Ws([z(), U("toggle")]), _d = H(["light", "dark"]), vd = Ks("do", [
	V({
		do: U("scheme"),
		then: H([
			"light",
			"dark",
			"toggle"
		]),
		otherwise: _d.optional()
	}),
	V({
		do: U("wallpaper-timetable"),
		then: z(),
		otherwise: z().optional()
	}),
	V({
		do: U("hide-widgets"),
		then: gd,
		otherwise: z().optional()
	}),
	V({
		do: U("quiet"),
		then: z(),
		otherwise: z().optional()
	}),
	V({
		do: U("bar-size"),
		then: H([
			"tiny",
			"small",
			"normal",
			"large"
		]),
		otherwise: H([
			"tiny",
			"small",
			"normal",
			"large"
		]).optional()
	}),
	V({
		do: U("bar-labels"),
		then: z(),
		otherwise: z().optional()
	}),
	V({
		do: U("bar-clock"),
		then: H(hd),
		otherwise: H(hd).optional()
	}),
	V({
		do: U("bar-material"),
		then: H([
			"clear",
			"frosted",
			"tinted",
			"solid"
		]),
		otherwise: H([
			"clear",
			"frosted",
			"tinted",
			"solid"
		]).optional()
	}),
	V({
		do: U("scroll-volume"),
		then: z(),
		otherwise: z().optional()
	}),
	V({
		do: U("middle-click-close"),
		then: z(),
		otherwise: z().optional()
	}),
	V({
		do: U("running-marks"),
		then: H([
			"dot",
			"bar",
			"underline",
			"glow"
		]),
		otherwise: H([
			"dot",
			"bar",
			"underline",
			"glow"
		]).optional()
	}),
	V({
		do: U("keep-awake"),
		then: gd,
		otherwise: z().optional()
	}),
	V({
		do: U("wallpaper-rotate"),
		then: H([
			"5",
			"15",
			"60",
			"shuffle"
		]),
		otherwise: H([
			"5",
			"15",
			"60",
			"shuffle"
		]).optional()
	}),
	V({
		do: U("volume"),
		then: Z(0, 100),
		otherwise: Z(0, 100).optional()
	}),
	V({
		do: U("mute"),
		then: gd,
		otherwise: z().optional()
	}),
	V({
		do: U("open-app"),
		then: Z(1, 3)
	})
]), yd = [
	"volume",
	"mute",
	"open-app"
], bd = (e) => yd.includes(e), xd = [
	"scheme",
	"hide-widgets",
	"keep-awake",
	"mute",
	"volume",
	"open-app"
], Sd = V({
	...cd,
	kind: U("plugin"),
	when: md,
	do: B(vd).min(1).max(4)
}).refine((e) => new Set(e.do.map((e) => e.do)).size === e.do.length, {
	path: ["do"],
	message: "each thing is done once"
}).refine((e) => e.when.type === "time" || e.when.type === "sun" || e.when.type === "battery" || e.when.type === "fullscreen" || e.do.every((e) => !("otherwise" in e) || e.otherwise === void 0), {
	path: ["do"],
	message: "only a trigger with an outside has an otherwise"
}).refine((e) => e.when.type === "hotkey" || e.do.every((e) => e.then !== "toggle"), {
	path: ["do"],
	message: "toggle is for a hotkey"
}).refine((e) => e.when.type !== "hotkey" || e.do.every((e) => xd.includes(e.do)), {
	path: ["do"],
	message: "a hotkey can do one thing: switch the look, widgets, keep awake, mute, volume or open an app"
}).refine((e) => e.when.type !== "switch" || e.do.every((e) => !bd(e.do)), {
	path: ["do"],
	message: "a switch holds things; volume, mute and open-app happen once"
}), Cd = V({
	...cd,
	kind: U("wallpaper"),
	scenes: B(dd).min(6).max(12)
}), wd = /* @__PURE__ */ "modern-black.soft-white.studio-black.rgb-flow.neon-glow.pixel-3d.galaxy.cat-paw.liquid-chrome.koi-pond.sakura.wildfire.diamond.sumi-ink.liquid-glass.northern-lights.thunder.glitch.synthwave.firefly-forest.paint-splash.stained-glass.embroidery.clockwork.holo-sticker.pop-art.balloon.disco.jellyfish.butterfly.day-and-night.boba.snow-globe".split("."), Td = Ks("kind", [
	ud,
	fd,
	Sd,
	Cd,
	V({
		...cd,
		kind: U("cursor"),
		pack: H(wd)
	})
]), Ed = L().max(120).regex(/^[a-z]+\/[a-z0-9]+(-[a-z0-9]+)*\/\d+\.\d+\.\d+\/(item\.json|preview\.webp)$/, "a path like dock/dock-harbor/1.0.0/item.json");
B(V({
	id: Wu,
	kind: Xu,
	name: qu(40),
	line: qu(120),
	tags: B(L().max(24).regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "lowercase words")).max(8),
	preview: Ed.nullable(),
	file: Ed,
	bytes: Z(1, Uu),
	sha256: Ju,
	version: Gu,
	min_app: Gu,
	systems: B(H(["windows", "mac"])).min(1).max(2),
	popular: Z(0, 1e9),
	added: L().regex(/^\d{4}-\d{2}-\d{2}$/).refine(Yu, "a day on the calendar"),
	disabled: z()
}).superRefine((e, t) => {
	e.file !== `${e.kind}/${e.id}/${e.version}/item.json` && t.addIssue({
		code: "custom",
		path: ["file"],
		message: "the file must sit at <kind>/<id>/<version>/item.json"
	}), e.preview !== null && e.preview !== `${e.kind}/${e.id}/${e.version}/preview.webp` && t.addIssue({
		code: "custom",
		path: ["preview"],
		message: "the preview must sit at <kind>/<id>/<version>/preview.webp"
	});
})).max(500);
function Dd(e) {
	if (e.length > 20480) return {
		ok: !1,
		problems: ["file: larger than 20 KB"]
	};
	let t = Ec(e);
	if (!t.ok) return t;
	let n = Td.safeParse(t.json);
	return n.success ? {
		ok: !0,
		item: n.data
	} : {
		ok: !1,
		problems: n.error.issues.map((e) => `${e.path.join(".") || "file"}: ${e.message}`)
	};
}
// src/picture-size.ts
function Od(e) {
	let t = (t, n) => String.fromCharCode(...e.subarray(t, n));
	return e[0] === 255 && e[1] === 216 && e[2] === 255 ? "image/jpeg" : t(0, 8) === "PNG\r\n\n" ? "image/png" : t(0, 4) === "RIFF" && t(8, 12) === "WEBP" ? "image/webp" : null;
}
function kd(e, t) {
	let n = (t) => e[t] ?? 0, r = (e) => n(e) << 8 | n(e + 1), i = (t, n) => String.fromCharCode(...e.subarray(t, n));
	if (t === "image/png") return i(12, 16) === "IHDR" ? {
		width: (r(16) << 16 | r(18)) >>> 0,
		height: (r(20) << 16 | r(22)) >>> 0
	} : null;
	if (t === "image/webp") {
		let e = i(12, 16);
		return e === "VP8 " ? {
			width: (n(26) | n(27) << 8) & 16383,
			height: (n(28) | n(29) << 8) & 16383
		} : e === "VP8L" ? {
			width: 1 + ((n(22) & 63) << 8 | n(21)),
			height: 1 + ((n(24) & 15) << 10 | n(23) << 2 | (n(22) & 192) >> 6)
		} : e === "VP8X" ? {
			width: 1 + (n(24) | n(25) << 8 | n(26) << 16),
			height: 1 + (n(27) | n(28) << 8 | n(29) << 16)
		} : null;
	}
	for (let t = 2; t + 9 < e.length;) {
		if (n(t) !== 255) return null;
		let e = n(t + 1);
		if (e === 255) t++;
		else if (e === 216 || e === 1 || e >= 208 && e <= 215) t += 2;
		else {
			if (e >= 192 && e <= 207 && e !== 196 && e !== 200 && e !== 204) return {
				width: r(t + 7),
				height: r(t + 5)
			};
			t += 2 + r(t + 2);
		}
	}
	return null;
}
// src/submission-check.ts
var Ad = [
	"theme",
	"dock",
	"taskbar",
	"widget",
	"island",
	"start",
	"launcher",
	"plugin",
	"wallpaper"
], jd = 1e6, Md = 300, Nd = 21e6, Pd = [
	[/[^\s@]{1,64}@[^\s@.]{1,63}\.[^\s@]{1,63}|(?:^|[\s(:])@[a-z0-9_.]{3,}/i, (e) => `“${e}” is a contact or an account name. Your own name is shown next to it already.`],
	[/* @__PURE__ */ RegExp("\\b(?:https?|ftp):\\S*|\\bwww\\.\\S+|\\b[a-z0-9-]{2,}(?:\\.[a-z0-9-]{2,})*\\.(?:com|net|org|info|biz|io|gg|shop|store|xyz|site|online|app|dev|link|live|club|top|art|design|studio|tv|co|uk|de|fr|es|eu|ru|cn|bd|ly|ee|ai|cc|gl|page|website|tech|su|vip)\\b(?:/\\S*)?|\\b[a-z0-9-]+\\.[a-z]{2,}/\\S+", "i"), (e) => `“${e}” is a web address. Links aren't allowed.`],
	[/\+\d[\d\s().-]{7,}\d|\b(?:insta(?:gram)?|snap(?:chat)?|tik ?tok|discord|twitter|e-?mail|phone)\s*[:=]\s*\S+|\b[a-z][\w.]+#\d{4}\b/i, (e) => `“${e}” is a way to reach someone. Your own name is shown next to it already.`],
	[/\b(?:us\$|usd|eur|gbp|btc)\s?\d[\d.,]*|[$€£¥₹₿]\s?\d[\d.,]*|\b\d[\d.,]*\s?(?:[$€£¥₹₿]|(?:usd|eur|euros?|dollars?|gbp|btc)\b)/i, (e) => `“${e}” is a price. Everything on the Marketplace is free.`],
	[/\b(?:for sale|buy (?:now|it|my|me|this|the)|shop now|order now|purchase|discount|coupon|promo(?: ?code)?|\d+ ?% off|paid version|full version|pro version|premium version|unlock(?:s)? (?:the )?(?:full|pro|premium)|subscription|affiliate)\b/i, (e) => `“${e}” sounds like something for sale. Everything on the Marketplace is free.`],
	[/\b(?:donat(?:e|ions?)|patreon|ko-?fi|buymeacoffee|paypal|cash ?app|venmo|onlyfans|telegram|whatsapp|subscribe|sponsor(?:ed)?|giveaway|advert(?:isement)?|follow (?:me|us)|dm (?:me|us)|check out my|join (?:my|our)|visit (?:my|our))\b/i, (e) => `“${e}” sounds like an advert. Nothing on the Marketplace may promote something else.`]
], Fd = /<\s*script|<\?php|javascript:|\bpowershell\b|\bcmd(?:\.exe)?\s*\/c|\bwscript\b|\bcreateobject\s*\(|\binvoke-(?:expression|webrequest)\b|\brundll32\b|\bmshta\b|#!\s*\/(?:usr\/)?bin\/|eicar-standard-antivirus-test-file/i, Id = (e) => e.normalize("NFKD").replace(/[\p{Default_Ignorable_Code_Point}\p{M}\p{Cf}]|(?!\s)\p{Cc}/gu, "").replace(/\s+/g, " "), Ld = {
	ԛ: "q",
	ӏ: "l",
	і: "i",
	ι: "i",
	о: "o",
	ο: "o",
	ս: "u",
	υ: "u",
	ԁ: "d",
	с: "c",
	а: "a",
	α: "a",
	е: "e",
	к: "k",
	κ: "k"
}, Rd = (e) => {
	let t = [...Id(e).toLowerCase()].map((e) => Ld[e] ?? e).join("");
	return /\bofficial\b/.test(t) || /q[li1][o0]ud|cloudui|crackedui/.test(t.replace(/[^a-z0-9]/g, ""));
};
function zd(e, t) {
	if (!W(e)) return `${t} has hidden characters in it. Type it again.`;
	let n = Id(e);
	if (Fd.test(n)) return `${t} has text that looks like code (“${n.match(Fd)[0].trim().slice(0, 40)}”). Take it out.`;
	for (let [e, r] of Pd) {
		let i = n.match(e);
		if (i) return `${t}: ${r(i[0].trim().slice(0, 40))}`;
	}
	return null;
}
var Bd = (e) => "licence" in e && e.licence !== "own-work", Vd = (e, t = "") => typeof e == "string" ? [e] : e && typeof e == "object" ? Object.entries(e).flatMap(([n, r]) => t === "credit" && n === "source" && Bd(e) ? [] : Vd(r, n)) : [];
function Hd(e, t, n, r) {
	let i = [
		zd(e, "Its name"),
		Rd(e) ? "Its name sounds like it's from QloudUI. Give it a name of its own." : null,
		zd(t, "The line about it"),
		zd(n, "What's new")
	], a = /* @__PURE__ */ new Set([e]);
	for (let e of Vd(r)) if (!a.has(e)) {
		a.add(e);
		let t = zd(e, "A text inside it");
		t && i.push(t);
	}
	return i.filter((e) => e !== null);
}
var Ud = {
	image: [
		"jpg",
		"png",
		"webp"
	],
	cursor: ["cur", "ani"],
	sound: ["wav"],
	icon: [
		"png",
		"webp",
		"ico"
	]
}, Wd = {
	image: "a picture",
	cursor: "a cursor",
	sound: "a sound",
	icon: "an icon"
}, Gd = [
	"elf",
	"elf",
	"Ïúíþ\x07\0\0",
	"Ïúíþ\f\0\0",
	"pk\n\0",
	"pk\0",
	"pk-\0",
	"this program cannot be run",
	"this program must be run"
], Kd = [
	"<script",
	"<?php",
	"javascript:",
	"powershell",
	"cmd.exe",
	"cmd /c",
	"wscript.",
	"createobject(",
	"invoke-expression",
	"invoke-webrequest",
	"rundll32",
	"#!/bin/",
	"#!/usr/bin/",
	"eicar-standard-antivirus-test-file"
], qd = [];
for (let [e, t] of [["program", Gd], ["script", Kd]]) for (let n of t) {
	let t = [...n].map((e) => e.charCodeAt(0)), r = t[0];
	for (let n of /* @__PURE__ */ new Set([r, r >= 97 && r <= 122 ? r - 32 : r])) (qd[n] ??= []).push({
		bytes: t,
		is: e
	});
}
var Jd = (e) => e >= 65 && e <= 90 ? e + 32 : e;
function Yd(e) {
	let t = new DataView(e.buffer, e.byteOffset, e.byteLength);
	for (let n = 0; n < e.length; n++) {
		let r = e[n], i = qd[r];
		if (i) for (let { bytes: t, is: r } of i) {
			let i = 1;
			for (; i < t.length && Jd(e[n + i]) === t[i];) i++;
			if (i === t.length) return r;
		}
		if (r === 77 && e[n + 1] === 90 && n + 64 <= e.length) {
			let r = n + t.getUint32(n + 60, !0);
			if (r + 4 <= e.length && t.getUint32(r) === 0x50450000) return "program";
		}
	}
	return null;
}
function Xd(e, t, n) {
	let r = Vu(n);
	if (!r || !Ud[t].includes(r.is)) return `${e} isn't really ${Wd[t]}.`;
	if (r.end !== n.length) return `${e} has something hidden after its end. Save it again in any picture or sound editor.`;
	if (r.extra.length) return `${e} carries something besides ${Wd[t]}. Submit it from the app, which takes that out.`;
	let i = Yd(n);
	return i && `${e} has a ${i} hidden inside.`;
}
function Zd(e) {
	let t = e.components.reduce((e, t) => e + (t.type === "dock" || t.type === "start" ? t.props.pinned.length : 0), 0), n = (e.shortcuts ?? []).filter((e) => e.target.kind !== "page").length;
	return [t && "It pins apps. A shared theme can't start programs on someone's computer.", n && "It has shortcuts to an app, a folder or a web page. A shared theme can't open those on someone's computer."].filter((e) => typeof e == "string");
}
var Qd = async (e) => ju(await crypto.subtle.digest("SHA-256", e)), $d = new TextEncoder();
function ef(e, t) {
	let n = kd(e, "image/jpeg");
	return !n || !t ? "Its preview picture can't be read." : Math.max(n.width, n.height) > 1920 ? "Its preview picture is bigger than Full HD." : Math.abs(n.width / n.height - t.width / t.height) > .01 * (t.width / t.height) ? "Its preview picture isn't the same shape as the picture." : null;
}
async function tf(e) {
	let t = (...e) => ({
		ok: !1,
		problems: [...new Set(e)].slice(0, 8)
	});
	if (!Ad.includes(e.kind)) return t("This kind of thing can't be published yet.");
	if ([...e.about].length > 300 || !W(e.about)) return t("The line about it can be up to 300 characters, with no hidden ones.");
	let n = e.note ?? "";
	if ([...n].length > 300 || !W(n)) return t("What's new can be up to 300 characters, with no hidden ones.");
	let r = e.maker.trim(), i = zd(r, "Your profile name") ?? (Rd(r) ? "Your profile name sounds like it's from QloudUI. Change it on your Profile first." : null);
	if (i) return t(i);
	let a = e.picture && (e.picture.length > 1e6 ? "Its preview picture is too big." : Xd("Its preview picture", "image", e.picture) ?? (Vu(e.picture).is === "jpg" ? null : "Its preview picture isn't a JPEG."));
	if (e.kind === "wallpaper") {
		let r = Od(e.file), i = r && kd(e.file, r), o = (e.name ?? "").trim(), s = Xd("The picture", "image", e.file), c = [
			s,
			!s && (!i || Math.min(i.width, i.height) < 1080 || Math.max(i.width, i.height) < 1920) ? "The picture is smaller than Full HD (1920 x 1080). A wallpaper needs at least that." : null,
			i && (i.width > 16384 || i.height > 16384 || i.width * i.height > 1e8) ? "The picture is too big to open on most computers." : null,
			o ? null : "Give it a name.",
			...Hd(o, e.about, n, null),
			e.picture ? a ?? ef(e.picture, i) : "It needs its preview picture.",
			e.look ? e.look.length > 1e6 || Vu(e.look)?.is !== "jpg" ? "Its clean preview isn't a JPEG of 1 MB or less." : Xd("Its clean preview", "image", e.look) ?? ef(e.look, i) : null
		].filter((e) => typeof e == "string");
		return c.length ? t(...c) : {
			ok: !0,
			name: o,
			file: e.file,
			ext: Vu(e.file).is,
			sha256: await Qd(e.file),
			facts: {
				parts: ["wallpaper"],
				platforms: ["windows", "macos"],
				version: null,
				format: null
			}
		};
	}
	if (e.kind !== "theme") {
		let r = Dd(e.file);
		if (!r.ok) return t("The file has settings QloudUI doesn't know, so it can't be published. Make it again with Qloudy or in the app.");
		if (r.item.kind !== e.kind) return t("The file isn't the kind you picked.");
		let i = [...Hd(r.item.name, e.about, n, r.item), a].filter((e) => typeof e == "string");
		if (i.length) return t(...i);
		let o = $d.encode(JSON.stringify(r.item));
		return {
			ok: !0,
			name: r.item.name,
			file: o,
			ext: "json",
			sha256: await Qd(o),
			facts: {
				parts: r.item.kind === "plugin" ? [] : [r.item.kind],
				platforms: ["windows"],
				version: null,
				format: null
			}
		};
	}
	let o = await Nu(e.file, void 0, Nd);
	if (!o.ok) return t(`The theme ${o.say}.`);
	let s = o.theme, c = new Set(o.files.map((e) => e.asset)), l = Ou(s).filter((e) => !c.has(e)).map((e) => `It uses ${e.file}, which isn't in the file.`), u = cu.some((e) => e.metadata.name.toLowerCase() === Id(s.metadata.name).trim().toLowerCase()) ? `${s.metadata.name} is the name of a theme QloudUI made. Save yours under a name of its own first.` : null, d = [...l, ...Zd(s)];
	if (d.length) return t(...d);
	let f = [
		u,
		...Hd(s.metadata.name, e.about, n, s),
		...o.files.map((e) => Xd(e.asset.file, e.asset.kind, e.bytes)),
		a
	].filter((e) => typeof e == "string");
	if (f.length) return t(...f);
	let p = su({
		...s,
		metadata: {
			...s.metadata,
			author: r
		}
	});
	if (!p.ok) return t("Your profile name can't go into the theme. Change it on your Profile first.");
	let m = p.theme, h = vu([{
		name: "theme.json",
		data: $d.encode(JSON.stringify(m))
	}, ...o.files.map((e) => ({
		name: e.asset.file,
		data: e.bytes
	}))]);
	return {
		ok: !0,
		name: s.metadata.name,
		file: h,
		ext: "crackedui",
		sha256: await Qd(h),
		facts: Iu(m)
	};
}
export { Ad as KINDS, Md as MAX_ABOUT, jd as MAX_COVER, Nd as MAX_HELD, tf as checkSubmission, zd as wordsProblem };
