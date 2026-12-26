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
				width: 364,
				height: 170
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
				y: 358,
				width: 170,
				height: 170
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
				width: 170,
				height: 170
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
				y: -282,
				width: 170,
				height: 170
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
				width: 170,
				height: 170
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
				y: 386,
				width: 364,
				height: 170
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
				width: 170,
				height: 170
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
	schemaVersion: 10,
	metadata: {
		id: "aero-dream",
		name: "Aero Dream",
		description: "Turquoise sea, white wind turbines and glass bubbles, in the glossy style of the early 2000s. White sticker widgets, a pixel clock and a bar made of floating pills.",
		version: "2.0.0",
		author: "QloudUI"
	},
	compatibility: {
		minimumAppVersion: "0.1.0",
		minimumRuntimeVersion: "0.1.0",
		platforms: ["windows", "macos"]
	},
	designTokens: {
		color: {
			accent: "#1fa6e0",
			background: "#0b3d73",
			surface: "#f4fbff",
			text: "#0b3d73"
		},
		typography: { ui: "poppins" },
		radius: { md: 22 }
	},
	assets: [
		{
			id: "wall",
			kind: "image",
			file: "aero-dream.jpg",
			sha256: "d09be6319fbfc0a7c4e42e523cb694c20d86bd878c76215fa37ad8e75cfb4ae2",
			bytes: 144604
		},
		{
			id: "sea",
			kind: "image",
			file: "aero-dream-sea.webp",
			sha256: "95b65437f3a9b269088124ea8663b429f9d921877b75b993124e96251a1c650e",
			bytes: 12754
		},
		{
			id: "blob",
			kind: "image",
			file: "aero-dream-blob.webp",
			sha256: "28f65e5d36441981ae6b30b963411c851b69d29e249d4d43298a055bcee5355f",
			bytes: 17634
		},
		{
			id: "bubble",
			kind: "image",
			file: "aero-dream-bubble.webp",
			sha256: "aa14efe4ce8f6fcbd87eae7b3d763a80ba22c842a49d64424f183c4aa86a6a5d",
			bytes: 19406
		},
		{
			id: "clover",
			kind: "image",
			file: "aero-dream-clover.webp",
			sha256: "55a4accd14e29bfb9246d585653aea880e7bf9d784c649f726dbe82df0d4065a",
			bytes: 32218
		},
		{
			id: "star",
			kind: "image",
			file: "aero-dream-star.webp",
			sha256: "784ddc4de941d642ee9e81b5fb252de21c44780c8fcc05a87a217a03732ae2eb",
			bytes: 18474
		}
	],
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
			id: "taskbar",
			type: "taskbar",
			display: "main",
			layer: "above-windows",
			frame: {
				anchor: "top-center",
				x: 0,
				y: 0,
				width: "auto",
				height: 40
			},
			style: {
				background: "{color.surface}",
				accent: "{color.accent}",
				text: "{color.text}",
				radius: "{radius.md}"
			},
			props: {
				position: "top",
				height: 40,
				labels: !1,
				centered: !1,
				autoHide: !1,
				look: "pills",
				items: [
					"start",
					"search",
					"apps",
					"tray",
					"clock"
				]
			}
		},
		{
			id: "dock",
			type: "dock",
			display: "main",
			layer: "above-windows",
			frame: {
				anchor: "bottom-center",
				x: 0,
				y: -14,
				width: "auto",
				height: 68
			},
			style: {
				background: "{color.surface}",
				accent: "{color.accent}",
				radius: "{radius.md}"
			},
			props: {
				iconSize: 44,
				autoHide: !1,
				pinned: [],
				magnify: 150
			}
		},
		{
			id: "clock",
			type: "clock",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "bottom-right",
				x: -56,
				y: -150,
				width: 240,
				height: 96
			},
			style: {
				color: "{color.text}",
				font: "pixel"
			},
			props: {
				hour12: !1,
				showDate: !0
			}
		},
		{
			id: "month",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-right",
				x: -48,
				y: 110,
				width: 136,
				height: 136
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}",
				face: "pop"
			},
			props: {
				kind: "calendar",
				look: "small",
				weekStart: "monday"
			}
		},
		{
			id: "note",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-right",
				x: -196,
				y: 110,
				width: 136,
				height: 136
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}",
				face: "pop"
			},
			props: {
				kind: "note",
				look: "small",
				text: "Low tide at four. Bring the kite."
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
				width: 600,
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
				width: 600,
				results: 6,
				webSearch: !1
			}
		},
		{
			id: "start",
			type: "start",
			display: "main",
			layer: "above-windows",
			frame: {
				anchor: "bottom-center",
				x: 0,
				y: -64,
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
					"power"
				],
				showMedia: !1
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
				text: "{color.text}",
				radius: "{radius.md}"
			},
			props: { showCalendar: !0 }
		},
		{
			id: "pic-sea",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "bottom-right",
				x: -330,
				y: -110,
				width: 136,
				height: 136
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "picture",
				look: "small",
				asset: "sea",
				shape: "frame",
				tilt: -3
			}
		},
		{
			id: "pic-blob",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "bottom-right",
				x: -480,
				y: -120,
				width: 84,
				height: 84
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "picture",
				look: "small",
				asset: "blob",
				shape: "round"
			}
		},
		{
			id: "pic-bubble",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-right",
				x: -22,
				y: 232,
				width: 96,
				height: 96
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "picture",
				look: "small",
				asset: "bubble",
				shape: "sticker"
			}
		},
		{
			id: "pic-clover",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-right",
				x: -210,
				y: 240,
				width: 70,
				height: 70
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "picture",
				look: "small",
				asset: "clover",
				shape: "sticker",
				tilt: 10
			}
		},
		{
			id: "pic-star",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "bottom-right",
				x: -30,
				y: -250,
				width: 60,
				height: 58
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "picture",
				look: "small",
				asset: "star",
				shape: "sticker",
				tilt: -12
			}
		}
	],
	motion: {
		panels: "spring",
		speed: "normal"
	}
}, l = {
	format: "crackedui.theme",
	schemaVersion: 10,
	metadata: {
		id: "attic-rain",
		name: "Attic Rain",
		description: "A painted attic studio on a rainy night. An amber LCD clock, a calendar and a note sit round the desk lamp, and the ginger cat sleeps through all of it.",
		version: "2.0.0",
		author: "QloudUI"
	},
	compatibility: {
		minimumAppVersion: "0.1.0",
		minimumRuntimeVersion: "0.1.0",
		platforms: ["windows", "macos"]
	},
	designTokens: {
		color: {
			accent: "#ffb066",
			background: "#1b1420",
			surface: "#2a2030",
			text: "#fff1e2"
		},
		typography: { ui: "rounded" },
		radius: { md: 16 }
	},
	assets: [
		{
			id: "wall",
			kind: "image",
			file: "attic-rain.jpg",
			sha256: "06886d8b0e0b4424c5a58c26306717fe3c8713ed04b152f2527a4c212d80f18c",
			bytes: 207942
		},
		{
			id: "street",
			kind: "image",
			file: "attic-rain-street.webp",
			sha256: "a98b97d88431232471e1ca6dc884086d80c664ac9d5979c6f2b8ab56bb09e1ca",
			bytes: 37778
		},
		{
			id: "catface",
			kind: "image",
			file: "attic-rain-catface.webp",
			sha256: "135cf379b2fe97e42bc69bd06b7694baa05644db9a6038aa39e5323d6e666fe2",
			bytes: 36340
		},
		{
			id: "cassette",
			kind: "image",
			file: "attic-rain-cassette.webp",
			sha256: "5f2c5dd707fe2e8c32c71dfc7fe930adb7d43e5f11bcf023246f4ab889a67c9e",
			bytes: 35720
		},
		{
			id: "mug",
			kind: "image",
			file: "attic-rain-mug.webp",
			sha256: "932e401d5df8bb0b492ac2a7c47d34973c5235c5be125a055359448e7493094a",
			bytes: 21618
		},
		{
			id: "plant",
			kind: "image",
			file: "attic-rain-plant.webp",
			sha256: "58794ffd69d2fc30a9144a2301932253efe116633febcbafc99bd8b8e2d2ad1d",
			bytes: 51702
		}
	],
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
			id: "clock",
			type: "clock",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-left",
				x: 40,
				y: 44,
				width: 240,
				height: 96
			},
			style: {
				color: "{color.accent}",
				font: "{typography.ui}"
			},
			props: {
				hour12: !1,
				showDate: !0,
				face: "lcd"
			}
		},
		{
			id: "month",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-left",
				x: 40,
				y: 170,
				width: 136,
				height: 136
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "calendar",
				look: "small",
				weekStart: "monday"
			}
		},
		{
			id: "note",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-right",
				x: -40,
				y: 44,
				width: 136,
				height: 136
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "note",
				look: "small",
				text: "Tea's gone cold again."
			}
		},
		{
			id: "dock",
			type: "dock",
			display: "main",
			layer: "above-windows",
			frame: {
				anchor: "bottom-center",
				x: 0,
				y: -14,
				width: "auto",
				height: 66
			},
			style: {
				background: "{color.surface}",
				accent: "{color.accent}",
				radius: "{radius.md}"
			},
			props: {
				iconSize: 42,
				autoHide: !1,
				pinned: [],
				magnify: 135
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
				width: 600,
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
				width: 600,
				results: 6,
				webSearch: !1
			}
		},
		{
			id: "start",
			type: "start",
			display: "main",
			layer: "above-windows",
			frame: {
				anchor: "bottom-center",
				x: 0,
				y: -64,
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
					"power"
				],
				showMedia: !1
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
				text: "{color.text}",
				radius: "{radius.md}"
			},
			props: { showCalendar: !0 }
		},
		{
			id: "island",
			type: "island",
			display: "main",
			layer: "above-windows",
			frame: {
				anchor: "top-center",
				x: 0,
				y: 8,
				width: "auto",
				height: 36
			},
			style: {
				background: "{color.surface}",
				accent: "{color.accent}",
				text: "{color.text}"
			},
			props: {
				shows: ["volume", "battery"],
				expandOnHover: !0
			}
		},
		{
			id: "pic-street",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-right",
				x: -40,
				y: 196,
				width: 104,
				height: 104
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "picture",
				look: "small",
				asset: "street",
				shape: "frame",
				tilt: 3
			}
		},
		{
			id: "pic-catface",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-right",
				x: -40,
				y: 312,
				width: 104,
				height: 104
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "picture",
				look: "small",
				asset: "catface",
				shape: "frame",
				tilt: -3
			}
		},
		{
			id: "pic-cassette",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-left",
				x: 190,
				y: 172,
				width: 104,
				height: 81
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "picture",
				look: "small",
				asset: "cassette",
				shape: "sticker",
				tilt: -8
			}
		},
		{
			id: "pic-mug",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-right",
				x: -150,
				y: 150,
				width: 60,
				height: 53
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "picture",
				look: "small",
				asset: "mug",
				shape: "sticker",
				tilt: 6
			}
		},
		{
			id: "pic-plant",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-right",
				x: -156,
				y: 300,
				width: 70,
				height: 68
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "picture",
				look: "small",
				asset: "plant",
				shape: "sticker"
			}
		}
	],
	motion: {
		panels: "glide",
		speed: "calm"
	}
}, u = {
	format: "crackedui.theme",
	schemaVersion: 10,
	metadata: {
		id: "blue-hour",
		name: "Blue Hour",
		description: "A moth-winged figure under the moon, painted in deep blue. Three pale pictures hang in the dark beside it, with an analog clock and a serif note.",
		version: "2.0.0",
		author: "QloudUI"
	},
	compatibility: {
		minimumAppVersion: "0.1.0",
		minimumRuntimeVersion: "0.1.0",
		platforms: ["windows", "macos"]
	},
	designTokens: {
		color: {
			accent: "#9fb4e6",
			background: "#0a1020",
			surface: "#121a2e",
			text: "#dfe6f5"
		},
		typography: { ui: "display" },
		radius: { md: 20 }
	},
	assets: [
		{
			id: "wall",
			kind: "image",
			file: "blue-hour.jpg",
			sha256: "8f41bfe643cbfb236f6c8e6f28e15f5529a305b3745091776aad7f219cf5292c",
			bytes: 73277
		},
		{
			id: "lilies",
			kind: "image",
			file: "blue-hour-lilies.webp",
			sha256: "92263fe3938bd8ce803024e71426b2b71b92adce3beb8277d1ddd308ed7447fd",
			bytes: 19982
		},
		{
			id: "window",
			kind: "image",
			file: "blue-hour-window.webp",
			sha256: "b4b4acfa448be9760001fe907f093d9ccea2f89497f004927dd726ad409711de",
			bytes: 13888
		},
		{
			id: "hand",
			kind: "image",
			file: "blue-hour-hand.webp",
			sha256: "955cbdb9a86744d73cf3566300957b396bc5384d1b5af03ee17a5b8dcab7f40a",
			bytes: 14816
		},
		{
			id: "moth",
			kind: "image",
			file: "blue-hour-moth.webp",
			sha256: "0293535d238be62a9858e3e62013e35b468eff0480f5f03f60771621ea55a4a2",
			bytes: 18592
		},
		{
			id: "mothcut",
			kind: "image",
			file: "blue-hour-mothcut.webp",
			sha256: "c063a481123cc40842c0fbbe26d31548ccd4e872d90c6f07ab8fb65436e11db3",
			bytes: 21254
		},
		{
			id: "candle",
			kind: "image",
			file: "blue-hour-candle.webp",
			sha256: "d6ccce4e9a18bf5fe0d96349f1f6128f747ca685dd78cb5796c62de893ec6eab",
			bytes: 15786
		},
		{
			id: "stars",
			kind: "image",
			file: "blue-hour-stars.webp",
			sha256: "3e214e0fcf86c48f732b9ce17271bc96d24a4de5b7f680eb0172bb4c52064b38",
			bytes: 24024
		}
	],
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
			id: "clock",
			type: "clock",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-right",
				x: -56,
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
				face: "analog"
			}
		},
		{
			id: "month",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "bottom-left",
				x: 56,
				y: -120,
				width: 136,
				height: 136
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "calendar",
				look: "small",
				weekStart: "monday"
			}
		},
		{
			id: "note",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "bottom-left",
				x: 204,
				y: -120,
				width: 136,
				height: 136
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "note",
				look: "small",
				text: "The moths came back tonight."
			}
		},
		{
			id: "dock",
			type: "dock",
			display: "main",
			layer: "above-windows",
			frame: {
				anchor: "bottom-center",
				x: 0,
				y: -14,
				width: "auto",
				height: 66
			},
			style: {
				background: "{color.surface}",
				accent: "{color.accent}",
				radius: "{radius.md}"
			},
			props: {
				iconSize: 42,
				autoHide: !1,
				pinned: [],
				magnify: 135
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
				width: 600,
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
				width: 600,
				results: 6,
				webSearch: !1
			}
		},
		{
			id: "start",
			type: "start",
			display: "main",
			layer: "above-windows",
			frame: {
				anchor: "bottom-center",
				x: 0,
				y: -64,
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
					"power"
				],
				showMedia: !1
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
				text: "{color.text}",
				radius: "{radius.md}"
			},
			props: { showCalendar: !0 }
		},
		{
			id: "island",
			type: "island",
			display: "main",
			layer: "above-windows",
			frame: {
				anchor: "top-center",
				x: 0,
				y: 8,
				width: "auto",
				height: 36
			},
			style: {
				background: "{color.surface}",
				accent: "{color.accent}",
				text: "{color.text}"
			},
			props: {
				shows: ["volume", "battery"],
				expandOnHover: !0
			}
		},
		{
			id: "pic-lilies",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-left",
				x: 64,
				y: 84,
				width: 150,
				height: 196
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "picture",
				look: "small",
				asset: "lilies",
				shape: "frame"
			}
		},
		{
			id: "pic-window",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-left",
				x: 232,
				y: 112,
				width: 128,
				height: 168
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "picture",
				look: "small",
				asset: "window",
				shape: "frame"
			}
		},
		{
			id: "pic-hand",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-left",
				x: 64,
				y: 298,
				width: 150,
				height: 150
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "picture",
				look: "small",
				asset: "hand",
				shape: "frame"
			}
		},
		{
			id: "pic-moth",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-left",
				x: 232,
				y: 298,
				width: 128,
				height: 128
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "picture",
				look: "small",
				asset: "moth",
				shape: "frame"
			}
		},
		{
			id: "pic-mothcut",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-left",
				x: 520,
				y: 250,
				width: 96,
				height: 47
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "picture",
				look: "small",
				asset: "mothcut",
				shape: "sticker",
				tilt: -12
			}
		},
		{
			id: "pic-candle",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "bottom-left",
				x: 362,
				y: -120,
				width: 50,
				height: 92
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "picture",
				look: "small",
				asset: "candle",
				shape: "sticker"
			}
		},
		{
			id: "pic-stars",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-left",
				x: 380,
				y: 60,
				width: 64,
				height: 66
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "picture",
				look: "small",
				asset: "stars",
				shape: "sticker"
			}
		}
	],
	motion: {
		panels: "glide",
		speed: "calm"
	}
}, d = {
	format: "crackedui.theme",
	schemaVersion: 10,
	metadata: {
		id: "cherry-counter",
		name: "Cherry Counter",
		description: "A quiet morning at the counter, before anyone orders. Your pictures hang on the mint wall like the specials.",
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
			accent: "#b3202e",
			background: "#bfe3d0",
			surface: "#fff8ea",
			text: "#5a1820"
		},
		typography: { ui: "bebas" },
		radius: { md: 18 }
	},
	assets: [
		{
			id: "wall",
			kind: "image",
			file: "cherry-counter.jpg",
			sha256: "2fa04007afe758002bd98b83ffcd7a68bb6267a4f082e0030ff44576570832b3",
			bytes: 155382
		},
		{
			id: "shake",
			kind: "image",
			file: "cherry-counter-shake.webp",
			sha256: "58d99cf90fd7dccc0eb273810b9f34b5d391f472a2d2615cdfdf1c296e5e1873",
			bytes: 9458
		},
		{
			id: "cherries",
			kind: "image",
			file: "cherry-counter-cherries.webp",
			sha256: "f2536b2aa671f95d5668500c40ea4bcd8d00c40f71e04d06a0ee323ab6c41842",
			bytes: 29228
		},
		{
			id: "pancakes",
			kind: "image",
			file: "cherry-counter-pancakes.webp",
			sha256: "ce861a83f0c530a53e06e68b8fa7b17768f8a23d8af58fb7857996bec6c6dbd7",
			bytes: 21364
		},
		{
			id: "doughnut",
			kind: "image",
			file: "cherry-counter-doughnut.webp",
			sha256: "3eeee30b01e1d3189e86ab129db0f5198f292e1401a7215ac9f9670bc0599713",
			bytes: 14392
		},
		{
			id: "cup",
			kind: "image",
			file: "cherry-counter-cup.webp",
			sha256: "a2ee494804b99c72b04fe8a0ee5deeb658729a448b4ed6bc54d14b196376ffc4",
			bytes: 13552
		}
	],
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
			id: "taskbar",
			type: "taskbar",
			display: "main",
			layer: "above-windows",
			frame: {
				anchor: "top-center",
				x: 0,
				y: 0,
				width: "auto",
				height: 42
			},
			style: {
				background: "{color.surface}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				text: "{color.text}"
			},
			props: {
				position: "top",
				height: 42,
				labels: !1,
				centered: !1,
				autoHide: !1,
				look: "pills",
				items: [
					"start",
					"search",
					"apps",
					"tray",
					"clock"
				]
			}
		},
		{
			id: "dock",
			type: "dock",
			display: "main",
			layer: "above-windows",
			frame: {
				anchor: "bottom-center",
				x: 0,
				y: -14,
				width: "auto",
				height: 68
			},
			style: {
				background: "{color.surface}",
				accent: "{color.accent}",
				radius: "{radius.md}"
			},
			props: {
				iconSize: 44,
				autoHide: !1,
				pinned: [],
				magnify: 150
			}
		},
		{
			id: "clock",
			type: "clock",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-center",
				x: 0,
				y: 68,
				width: 260,
				height: 124
			},
			style: {
				color: "#7a1420",
				font: "{typography.ui}"
			},
			props: {
				hour12: !1,
				showDate: !0,
				face: "stacked"
			}
		},
		{
			id: "month",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-left",
				x: 64,
				y: 66,
				width: 150,
				height: 150
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "calendar",
				look: "small",
				weekStart: "monday"
			}
		},
		{
			id: "note",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-right",
				x: -64,
				y: 66,
				width: 150,
				height: 150
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "note",
				look: "small",
				text: "Today's pie is cherry. It always is."
			}
		},
		{
			id: "cities",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-center",
				x: 0,
				y: 220,
				width: 284,
				height: 133
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "worldclock",
				look: "detailed",
				zones: [
					"Europe/Rome",
					"Asia/Tokyo",
					"America/New_York",
					"Australia/Sydney"
				]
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
				width: 600,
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
				width: 600,
				results: 6,
				webSearch: !1
			}
		},
		{
			id: "start",
			type: "start",
			display: "main",
			layer: "above-windows",
			frame: {
				anchor: "bottom-center",
				x: 0,
				y: -64,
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
					"power"
				],
				showMedia: !1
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
			id: "pic-shake",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-left",
				x: 226,
				y: 66,
				width: 150,
				height: 150
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "picture",
				look: "small",
				asset: "shake",
				shape: "frame"
			}
		},
		{
			id: "pic-cherries",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-left",
				x: 350,
				y: 184,
				width: 60,
				height: 63
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "picture",
				look: "small",
				asset: "cherries",
				shape: "sticker",
				tilt: 6
			}
		},
		{
			id: "pic-pancakes",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-right",
				x: -226,
				y: 66,
				width: 150,
				height: 150
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "picture",
				look: "small",
				asset: "pancakes",
				shape: "frame"
			}
		},
		{
			id: "pic-doughnut",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-right",
				x: -44,
				y: 190,
				width: 62,
				height: 46
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "picture",
				look: "small",
				asset: "doughnut",
				shape: "sticker"
			}
		},
		{
			id: "pic-cup",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-center",
				x: 112,
				y: 122,
				width: 47,
				height: 102
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "picture",
				look: "small",
				asset: "cup",
				shape: "sticker"
			}
		}
	],
	motion: {
		panels: "spring",
		speed: "normal"
	}
}, f = {
	format: "crackedui.theme",
	schemaVersion: 10,
	metadata: {
		id: "chrome-rose",
		name: "Chrome Rose",
		description: "One metal rose under a hard flash. Everything around it is black or silver, except for a single deep pink.",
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
			accent: "#ec4a88",
			background: "#050505",
			surface: "#17171b",
			text: "#f4f4f7"
		},
		typography: { ui: "modern" },
		radius: { md: 28 }
	},
	assets: [
		{
			id: "wall",
			kind: "image",
			file: "chrome-rose.jpg",
			sha256: "bbf3ff33881c88658d214986bc399947c889259b0a4adb72b1c714addad33c8f",
			bytes: 64503
		},
		{
			id: "satin",
			kind: "image",
			file: "chrome-rose-satin.webp",
			sha256: "a499a76cc9c30d04fbcc2f3c9f8509871afb7ff8638cd3e67804220c0dddb41a",
			bytes: 10168
		},
		{
			id: "chain",
			kind: "image",
			file: "chrome-rose-chain.webp",
			sha256: "90004cdf168cff4c1ed535fe38b153419c97e355fe05805a496e8d2841e545a3",
			bytes: 22248
		},
		{
			id: "pearl",
			kind: "image",
			file: "chrome-rose-pearl.webp",
			sha256: "37f5b21fc62adc96cb817f7a0d0c937f15685cf755094a1c242aaaa87e00db5e",
			bytes: 2830
		},
		{
			id: "star",
			kind: "image",
			file: "chrome-rose-star.webp",
			sha256: "541025c4ea094fc9627cb1dbdf5413b16b16b00a3e1425117ab3bf8c738af390",
			bytes: 21474
		},
		{
			id: "bow",
			kind: "image",
			file: "chrome-rose-bow.webp",
			sha256: "dfda814a556eea6c33c420853ecb1be19bba690563f3b3001f7b834bb28875ee",
			bytes: 36822
		}
	],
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
			id: "taskbar",
			type: "taskbar",
			display: "main",
			layer: "above-windows",
			frame: {
				anchor: "top-center",
				x: 0,
				y: 0,
				width: "auto",
				height: 42
			},
			style: {
				background: "{color.surface}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				text: "{color.text}"
			},
			props: {
				position: "top",
				height: 42,
				labels: !1,
				centered: !1,
				autoHide: !1,
				look: "pills",
				items: [
					"start",
					"search",
					"apps",
					"tray",
					"clock"
				]
			}
		},
		{
			id: "dock",
			type: "dock",
			display: "main",
			layer: "above-windows",
			frame: {
				anchor: "bottom-center",
				x: 0,
				y: -14,
				width: "auto",
				height: 68
			},
			style: {
				background: "{color.surface}",
				accent: "{color.accent}",
				radius: "{radius.md}"
			},
			props: {
				iconSize: 44,
				autoHide: !1,
				pinned: [],
				magnify: 150
			}
		},
		{
			id: "clock",
			type: "clock",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-left",
				x: 64,
				y: 72,
				width: 236,
				height: 124
			},
			style: {
				color: "{color.text}",
				font: "{typography.ui}"
			},
			props: {
				hour12: !1,
				showDate: !0,
				face: "lcd"
			}
		},
		{
			id: "cities",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-left",
				x: 312,
				y: 76,
				width: 264,
				height: 123
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "worldclock",
				look: "detailed",
				zones: [
					"Europe/Rome",
					"Asia/Tokyo",
					"America/New_York",
					"Australia/Sydney"
				]
			}
		},
		{
			id: "month",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "bottom-left",
				x: 64,
				y: -100,
				width: 148,
				height: 148
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "calendar",
				look: "small",
				weekStart: "monday"
			}
		},
		{
			id: "note",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "bottom-left",
				x: 224,
				y: -100,
				width: 148,
				height: 148
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "#b3154f",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "note",
				look: "small",
				text: "This one never needs water."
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
				width: 600,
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
				width: 600,
				results: 6,
				webSearch: !1
			}
		},
		{
			id: "start",
			type: "start",
			display: "main",
			layer: "above-windows",
			frame: {
				anchor: "bottom-center",
				x: 0,
				y: -64,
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
					"power"
				],
				showMedia: !1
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
			id: "pic-satin",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-left",
				x: 64,
				y: 234,
				width: 146,
				height: 146
			},
			style: {
				background: "#3a3a41",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "picture",
				look: "small",
				asset: "satin",
				shape: "frame"
			}
		},
		{
			id: "pic-chain",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-left",
				x: 224,
				y: 234,
				width: 146,
				height: 146
			},
			style: {
				background: "#3a3a41",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "picture",
				look: "small",
				asset: "chain",
				shape: "frame"
			}
		},
		{
			id: "pic-pearl",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-left",
				x: 384,
				y: 234,
				width: 146,
				height: 146
			},
			style: {
				background: "#3a3a41",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "picture",
				look: "small",
				asset: "pearl",
				shape: "frame"
			}
		},
		{
			id: "pic-star",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-left",
				x: 346,
				y: 216,
				width: 54,
				height: 53
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "picture",
				look: "small",
				asset: "star",
				shape: "sticker",
				tilt: -12
			}
		},
		{
			id: "pic-bow",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "bottom-left",
				x: 326,
				y: -212,
				width: 80,
				height: 72
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "picture",
				look: "small",
				asset: "bow",
				shape: "sticker",
				tilt: 10
			}
		}
	],
	motion: {
		panels: "spring",
		speed: "quick"
	}
}, p = {
	format: "crackedui.theme",
	schemaVersion: 10,
	metadata: {
		id: "cloud-laundry",
		name: "Cloud Laundry",
		description: "Someone washed the clouds and hung them out to dry. Your calendar gets its own peg.",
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
			accent: "#cf6248",
			background: "#cfe6f3",
			surface: "#fffaf3",
			text: "#43506b"
		},
		typography: { ui: "poppins" },
		radius: { md: 28 }
	},
	assets: [
		{
			id: "wall",
			kind: "image",
			file: "cloud-laundry.jpg",
			sha256: "434c72cdb319329dc030fcbd4b905a4b8cfc015eb8abca1e60cb3ad92933413c",
			bytes: 53867
		},
		{
			id: "rope",
			kind: "image",
			file: "cloud-laundry-rope.webp",
			sha256: "9095c408a3d7de2747db1806b3a9eb807db5336b6e7c1ffe72b4024ae482da0a",
			bytes: 10102
		},
		{
			id: "ropeb",
			kind: "image",
			file: "cloud-laundry-ropeb.webp",
			sha256: "f5ffa6004ee4a2e977bc5315209b3766e35303b70946914e8445ac0b96c7613d",
			bytes: 10514
		},
		{
			id: "peg",
			kind: "image",
			file: "cloud-laundry-peg.webp",
			sha256: "1c96865c825ed4cd3fc6d376a3b4e9a00ee988a970baeb288b0da79a20d7c5cd",
			bytes: 13398
		},
		{
			id: "cottage",
			kind: "image",
			file: "cloud-laundry-cottage.webp",
			sha256: "317dd0eee3d90bb8a26356345d8172c1ee6a33768469e2ee0cd511cd5abe44ad",
			bytes: 5840
		},
		{
			id: "balloon",
			kind: "image",
			file: "cloud-laundry-balloon.webp",
			sha256: "c1fcf1ae21ce30e6dedaff49c9f86b465a960f63e15d851d72bb22acb2961e34",
			bytes: 6492
		},
		{
			id: "sock",
			kind: "image",
			file: "cloud-laundry-sock.webp",
			sha256: "978f74d3e1a74940221842e7bb57b4ef343dba1d0a8a06faa064ecb8740cca48",
			bytes: 20922
		},
		{
			id: "sun",
			kind: "image",
			file: "cloud-laundry-sun.webp",
			sha256: "2a099fc34a595fd094bdefd897e5c039d3b6110836da4107b97f9ae9cffd3ca4",
			bytes: 25432
		}
	],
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
			id: "taskbar",
			type: "taskbar",
			display: "main",
			layer: "above-windows",
			frame: {
				anchor: "top-center",
				x: 0,
				y: 0,
				width: "auto",
				height: 42
			},
			style: {
				background: "{color.surface}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				text: "{color.text}"
			},
			props: {
				position: "top",
				height: 42,
				labels: !1,
				centered: !1,
				autoHide: !1,
				look: "pills",
				items: [
					"start",
					"search",
					"apps",
					"tray",
					"clock"
				]
			}
		},
		{
			id: "dock",
			type: "dock",
			display: "main",
			layer: "above-windows",
			frame: {
				anchor: "bottom-center",
				x: 0,
				y: -14,
				width: "auto",
				height: 68
			},
			style: {
				background: "{color.surface}",
				accent: "{color.accent}",
				radius: "{radius.md}"
			},
			props: {
				iconSize: 44,
				autoHide: !1,
				pinned: [],
				magnify: 150
			}
		},
		{
			id: "clock",
			type: "clock",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "bottom-center",
				x: 0,
				y: -176,
				width: 250,
				height: 120
			},
			style: {
				color: "#4f5f80",
				font: "{typography.ui}"
			},
			props: {
				hour12: !1,
				showDate: !0,
				face: "ring"
			}
		},
		{
			id: "month",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "bottom-left",
				x: 120,
				y: -150,
				width: 148,
				height: 148
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "calendar",
				look: "small",
				weekStart: "monday"
			}
		},
		{
			id: "note",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "bottom-left",
				x: 280,
				y: -150,
				width: 148,
				height: 148
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "note",
				look: "small",
				text: "Hung out two clouds. Dry by noon."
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
				width: 600,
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
				width: 600,
				results: 6,
				webSearch: !1
			}
		},
		{
			id: "start",
			type: "start",
			display: "main",
			layer: "above-windows",
			frame: {
				anchor: "bottom-center",
				x: 0,
				y: -64,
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
					"power"
				],
				showMedia: !1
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
			id: "pic-rope",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "bottom-left",
				x: 0,
				y: -297,
				width: 413,
				height: 35
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "picture",
				look: "small",
				asset: "rope",
				shape: "sticker"
			}
		},
		{
			id: "pic-ropeb",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "bottom-right",
				x: 0,
				y: -297,
				width: 413,
				height: 35
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "picture",
				look: "small",
				asset: "ropeb",
				shape: "sticker"
			}
		},
		{
			id: "pic-peg-1",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "bottom-left",
				x: 234,
				y: -272,
				width: 20,
				height: 71
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "picture",
				look: "small",
				asset: "peg",
				shape: "sticker"
			}
		},
		{
			id: "pic-peg-2",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "bottom-left",
				x: 396,
				y: -272,
				width: 20,
				height: 71
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "picture",
				look: "small",
				asset: "peg",
				shape: "sticker"
			}
		},
		{
			id: "pic-cottage",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "bottom-right",
				x: -120,
				y: -150,
				width: 148,
				height: 148
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "picture",
				look: "small",
				asset: "cottage",
				shape: "frame"
			}
		},
		{
			id: "pic-balloon",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "bottom-right",
				x: -280,
				y: -150,
				width: 148,
				height: 148
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "picture",
				look: "small",
				asset: "balloon",
				shape: "frame"
			}
		},
		{
			id: "pic-peg-3",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "bottom-right",
				x: -184,
				y: -272,
				width: 20,
				height: 71
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "picture",
				look: "small",
				asset: "peg",
				shape: "sticker"
			}
		},
		{
			id: "pic-peg-4",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "bottom-right",
				x: -344,
				y: -272,
				width: 20,
				height: 71
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "picture",
				look: "small",
				asset: "peg",
				shape: "sticker"
			}
		},
		{
			id: "pic-sock",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "bottom-left",
				x: 398,
				y: -124,
				width: 52,
				height: 75
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "picture",
				look: "small",
				asset: "sock",
				shape: "sticker",
				tilt: 10
			}
		},
		{
			id: "pic-sun",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "bottom-right",
				x: -96,
				y: -128,
				width: 58,
				height: 58
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "picture",
				look: "small",
				asset: "sun",
				shape: "sticker",
				tilt: 8
			}
		}
	],
	motion: {
		panels: "spring",
		speed: "normal"
	}
}, m = {
	format: "crackedui.theme",
	schemaVersion: 10,
	metadata: {
		id: "cobalt-console",
		name: "Cobalt Console",
		description: "A cobalt and white poster of a fallen statue among mountains. A thin white line frames the screen, and a row of readouts in a coder's type runs along the bottom.",
		version: "2.0.0",
		author: "QloudUI"
	},
	compatibility: {
		minimumAppVersion: "0.1.0",
		minimumRuntimeVersion: "0.1.0",
		platforms: ["windows", "macos"]
	},
	designTokens: {
		color: {
			accent: "#ffffff",
			background: "#1b33b8",
			surface: "#14268f",
			text: "#f2f4ff",
			mist: "#9db0ff"
		},
		typography: { ui: "jetbrains" },
		radius: { md: 2 }
	},
	assets: [
		{
			id: "wall",
			kind: "image",
			file: "cobalt-console.jpg",
			sha256: "6809a32611af504e4bdd52f3fd64d2bf7d487c00ec4d4217720cb4185514fbcf",
			bytes: 261588
		},
		{
			id: "eye",
			kind: "image",
			file: "cobalt-console-eye.webp",
			sha256: "19aa4c8f1844574558d7e2479b9ce309a39b6acf8ea18ab56cd37dd87c4626bd",
			bytes: 107046
		},
		{
			id: "peak",
			kind: "image",
			file: "cobalt-console-peak.webp",
			sha256: "0185087ab10889b49c8e23ad39f879525c43013c2b12601e64dc97e21428a3e4",
			bytes: 66960
		},
		{
			id: "marks",
			kind: "image",
			file: "cobalt-console-marks.webp",
			sha256: "d7f0c2cae46a0a849a5305c36f38bb8314308227a9e930e26b237e9e461c8477",
			bytes: 26788
		},
		{
			id: "seal",
			kind: "image",
			file: "cobalt-console-seal.webp",
			sha256: "d02602582f0c8d02770ce24d7abeb9b43962f2ce40767bc378087887dc98f98a",
			bytes: 89664
		},
		{
			id: "bars",
			kind: "image",
			file: "cobalt-console-bars.webp",
			sha256: "5b91310e6da0302d8c7fb5f0017d14cc7523a9627153e6e9c97dd02bd16a4718",
			bytes: 20164
		}
	],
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
			id: "taskbar",
			type: "taskbar",
			display: "main",
			layer: "above-windows",
			frame: {
				anchor: "top-center",
				x: 0,
				y: 0,
				width: "auto",
				height: 32
			},
			style: {
				background: "{color.surface}",
				accent: "{color.accent}",
				text: "{color.text}",
				radius: "{radius.md}"
			},
			props: {
				position: "top",
				height: 32,
				labels: !1,
				centered: !1,
				autoHide: !1,
				look: "bar",
				items: [
					"start",
					"apps",
					"tray",
					"clock"
				]
			}
		},
		{
			id: "clock",
			type: "clock",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-left",
				x: 206,
				y: 150,
				width: 240,
				height: 96
			},
			style: {
				color: "{color.background}",
				font: "{typography.ui}"
			},
			props: {
				hour12: !1,
				showDate: !0,
				face: "stacked"
			}
		},
		{
			id: "cities",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "bottom-left",
				x: 56,
				y: -40,
				width: 291,
				height: 136
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "worldclock",
				look: "detailed",
				zones: [
					"Europe/Rome",
					"Asia/Tokyo",
					"America/New_York",
					"UTC"
				]
			}
		},
		{
			id: "month",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "bottom-left",
				x: 364,
				y: -40,
				width: 136,
				height: 136
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "calendar",
				look: "small",
				weekStart: "monday"
			}
		},
		{
			id: "log",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "bottom-left",
				x: 516,
				y: -40,
				width: 291,
				height: 136
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.mist}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "note",
				look: "detailed",
				text: "03:12 wind from the north. 03:40 all quiet on the ridge."
			}
		},
		{
			id: "dock",
			type: "dock",
			display: "main",
			layer: "above-windows",
			frame: {
				anchor: "bottom-center",
				x: 452,
				y: -76,
				width: "auto",
				height: 64
			},
			style: {
				background: "{color.surface}",
				accent: "{color.accent}",
				radius: "{radius.md}"
			},
			props: {
				iconSize: 40,
				autoHide: !1,
				pinned: [],
				magnify: 120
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
				width: 600,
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
				width: 600,
				results: 6,
				webSearch: !1
			}
		},
		{
			id: "start",
			type: "start",
			display: "main",
			layer: "above-windows",
			frame: {
				anchor: "bottom-center",
				x: 0,
				y: -64,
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
					"power"
				],
				showMedia: !1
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
				text: "{color.text}",
				radius: "{radius.md}"
			},
			props: { showCalendar: !0 }
		},
		{
			id: "pic-eye",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "bottom-left",
				x: 824,
				y: -40,
				width: 126,
				height: 136
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "picture",
				look: "small",
				asset: "eye",
				shape: "frame"
			}
		},
		{
			id: "pic-peak",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-right",
				x: -110,
				y: 64,
				width: 104,
				height: 104
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "picture",
				look: "small",
				asset: "peak",
				shape: "frame"
			}
		},
		{
			id: "pic-marks",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-right",
				x: -44,
				y: 64,
				width: 44,
				height: 131
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "picture",
				look: "small",
				asset: "marks",
				shape: "sticker"
			}
		},
		{
			id: "pic-seal",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-left",
				x: 556,
				y: 76,
				width: 70,
				height: 70
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "picture",
				look: "small",
				asset: "seal",
				shape: "sticker"
			}
		},
		{
			id: "pic-bars",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-left",
				x: 548,
				y: 166,
				width: 88,
				height: 55
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "picture",
				look: "small",
				asset: "bars",
				shape: "sticker"
			}
		}
	],
	edge: {
		thickness: 2,
		color: "{color.accent}",
		radius: 0
	},
	motion: {
		panels: "still",
		speed: "quick"
	}
}, h = {
	format: "crackedui.theme",
	schemaVersion: 10,
	metadata: {
		id: "corner-shop",
		name: "Corner Shop",
		description: "The only light on a rainy street. A tabby runs the place, and the oranges came in this morning.",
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
			accent: "#ffb45c",
			background: "#0c2430",
			surface: "#123240",
			text: "#f7ecd8"
		},
		typography: { ui: "dmsans" },
		radius: { md: 14 }
	},
	assets: [
		{
			id: "wall",
			kind: "image",
			file: "corner-shop.jpg",
			sha256: "20f5062b17ef1e6cd782bd72e46c22a7693aae00a1ef19db41a1ec839c12834e",
			bytes: 174267
		},
		{
			id: "tabby",
			kind: "image",
			file: "corner-shop-tabby.webp",
			sha256: "53db94a8024bd912e64782807dfd2c194c8858495b2da967102b59957b64bfb5",
			bytes: 20572
		},
		{
			id: "noodles",
			kind: "image",
			file: "corner-shop-noodles.webp",
			sha256: "257e6845003155e1bb91253a97d0a8c3ef22dbc89eeeff10529604cb42642216",
			bytes: 38280
		},
		{
			id: "puddle",
			kind: "image",
			file: "corner-shop-puddle.webp",
			sha256: "f416b2d09d569490483ef1928e32f60d591c54a3b4d3664ce69c180c00b0ba3c",
			bytes: 42562
		},
		{
			id: "window",
			kind: "image",
			file: "corner-shop-window.webp",
			sha256: "f0e6d761f3df1b41700dba74f515ebda102f6f373a03ca4a712ca38674355b29",
			bytes: 28886
		},
		{
			id: "orange",
			kind: "image",
			file: "corner-shop-orange.webp",
			sha256: "17ff88de95ac6658c0089f0b48ea9afdf2c558cfbd1c319ecc7530f82e610f03",
			bytes: 20584
		},
		{
			id: "umbrella",
			kind: "image",
			file: "corner-shop-umbrella.webp",
			sha256: "2453550fed1c348b3232bb4566194b08c959e169c7da673b6bb265a43e2417cf",
			bytes: 15534
		}
	],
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
			id: "taskbar",
			type: "taskbar",
			display: "main",
			layer: "above-windows",
			frame: {
				anchor: "top-center",
				x: 0,
				y: 0,
				width: "auto",
				height: 38
			},
			style: {
				background: "{color.surface}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				text: "{color.text}"
			},
			props: {
				position: "top",
				height: 38,
				labels: !1,
				centered: !1,
				autoHide: !1,
				look: "bar",
				items: [
					"start",
					"search",
					"apps",
					"tray",
					"clock"
				]
			}
		},
		{
			id: "dock",
			type: "dock",
			display: "main",
			layer: "above-windows",
			frame: {
				anchor: "bottom-center",
				x: 0,
				y: -14,
				width: "auto",
				height: 66
			},
			style: {
				background: "{color.surface}",
				accent: "{color.accent}",
				radius: "{radius.md}"
			},
			props: {
				iconSize: 42,
				autoHide: !1,
				pinned: [],
				magnify: 140
			}
		},
		{
			id: "clock",
			type: "clock",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-right",
				x: -64,
				y: 58,
				width: 236,
				height: 120
			},
			style: {
				color: "#ffc97a",
				font: "{typography.ui}"
			},
			props: {
				hour12: !1,
				showDate: !0,
				face: "lcd"
			}
		},
		{
			id: "note",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-right",
				x: -64,
				y: 204,
				width: 148,
				height: 148
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "#a65312",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "note",
				look: "small",
				text: "Open until the rain stops. Take an orange."
			}
		},
		{
			id: "month",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-right",
				x: -224,
				y: 204,
				width: 148,
				height: 148
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "calendar",
				look: "small",
				weekStart: "monday"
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
				width: 600,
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
				width: 600,
				results: 6,
				webSearch: !1
			}
		},
		{
			id: "start",
			type: "start",
			display: "main",
			layer: "above-windows",
			frame: {
				anchor: "bottom-center",
				x: 0,
				y: -64,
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
				y: 44,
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
					"power"
				],
				showMedia: !1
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
				y: 44,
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
			id: "pic-tabby",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-right",
				x: -262,
				y: 108,
				width: 60,
				height: 105
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "picture",
				look: "small",
				asset: "tabby",
				shape: "sticker"
			}
		},
		{
			id: "pic-noodles",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "bottom-right",
				x: -64,
				y: -100,
				width: 148,
				height: 148
			},
			style: {
				background: "#2c5566",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "picture",
				look: "small",
				asset: "noodles",
				shape: "frame"
			}
		},
		{
			id: "pic-puddle",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "bottom-right",
				x: -224,
				y: -100,
				width: 148,
				height: 148
			},
			style: {
				background: "#2c5566",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "picture",
				look: "small",
				asset: "puddle",
				shape: "frame"
			}
		},
		{
			id: "pic-window",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "bottom-right",
				x: -384,
				y: -100,
				width: 148,
				height: 148
			},
			style: {
				background: "#2c5566",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "picture",
				look: "small",
				asset: "window",
				shape: "frame"
			}
		},
		{
			id: "pic-orange",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "bottom-right",
				x: -42,
				y: -84,
				width: 48,
				height: 46
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "picture",
				look: "small",
				asset: "orange",
				shape: "sticker"
			}
		},
		{
			id: "pic-umbrella",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "bottom-right",
				x: -514,
				y: -102,
				width: 84,
				height: 106
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "picture",
				look: "small",
				asset: "umbrella",
				shape: "sticker"
			}
		}
	],
	motion: {
		panels: "glide",
		speed: "quick"
	}
}, g = {
	format: "crackedui.theme",
	schemaVersion: 10,
	metadata: {
		id: "desk-grid",
		name: "Desk Grid",
		description: "A graphite mat with five trays and an amber edge. The clock and the month share the big tray, a note and four cities take the small ones, and the dock sits in the bottom strip.",
		version: "2.0.0",
		author: "QloudUI"
	},
	compatibility: {
		minimumAppVersion: "0.1.0",
		minimumRuntimeVersion: "0.1.0",
		platforms: ["windows", "macos"]
	},
	designTokens: {
		color: {
			accent: "#d9935a",
			background: "#1c1d20",
			surface: "#2b2c30",
			text: "#f1ede7"
		},
		typography: { ui: "condensed" },
		radius: { md: 12 }
	},
	assets: [
		{
			id: "wall",
			kind: "image",
			file: "desk-grid.jpg",
			sha256: "57e3184211349ff35d1c5f55e1303953b55dd047e2512db8ec6cd516c6b44516",
			bytes: 92531
		},
		{
			id: "succulent",
			kind: "image",
			file: "desk-grid-succulent.webp",
			sha256: "0886f863af70e01993ff8dd0621efcd9f6122c86f19a92806006a29deb552861",
			bytes: 42524
		},
		{
			id: "coffee",
			kind: "image",
			file: "desk-grid-coffee.webp",
			sha256: "152830ae71c403cef209d376a38936a68a49da54a941e2be2d4682c562426094",
			bytes: 25626
		},
		{
			id: "keys",
			kind: "image",
			file: "desk-grid-keys.webp",
			sha256: "63b30e92fb40b71ca494e4834264dc88bec5f884a75f29274fba45815b27e50b",
			bytes: 28852
		},
		{
			id: "notebook",
			kind: "image",
			file: "desk-grid-notebook.webp",
			sha256: "91186e4c26229791866af796b327b315a361e1c74802c20290054c690a8e8b2c",
			bytes: 14474
		},
		{
			id: "sticky",
			kind: "image",
			file: "desk-grid-sticky.webp",
			sha256: "1061e0294687d0a8a7ec036a0f0561d4001f9237c703b2dee97a4a1e1b0f5744",
			bytes: 10854
		},
		{
			id: "clip",
			kind: "image",
			file: "desk-grid-clip.webp",
			sha256: "0f1a2d0416f489096bbbfca891e99d94b44cd6ca605d58b1e7cbe04eab3fb4a8",
			bytes: 18032
		},
		{
			id: "pencil",
			kind: "image",
			file: "desk-grid-pencil.webp",
			sha256: "02a02a3007166b376cfef9beb013c4f888570d55c84b7e4015484e32b06f82d1",
			bytes: 5346
		},
		{
			id: "tape",
			kind: "image",
			file: "desk-grid-tape.webp",
			sha256: "30e1962d7b868f697478e9c76482f6344f56425c3d0d7fefd07ff7ec68c60327",
			bytes: 14178
		}
	],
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
			id: "clock",
			type: "clock",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-left",
				x: 96,
				y: 96,
				width: 240,
				height: 96
			},
			style: {
				color: "{color.text}",
				font: "bebas"
			},
			props: {
				hour12: !1,
				showDate: !0,
				face: "stacked"
			}
		},
		{
			id: "month",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-left",
				x: 486,
				y: 110,
				width: 364,
				height: 170
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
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
			id: "note",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-left",
				x: 168,
				y: 401,
				width: 153,
				height: 153
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "note",
				look: "small",
				text: "Ship the draft by Friday."
			}
		},
		{
			id: "cities",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-left",
				x: 509,
				y: 396,
				width: 346,
				height: 162
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "worldclock",
				look: "detailed",
				zones: [
					"Europe/Rome",
					"Europe/London",
					"America/New_York",
					"Asia/Tokyo"
				]
			}
		},
		{
			id: "dock",
			type: "dock",
			display: "main",
			layer: "above-windows",
			frame: {
				anchor: "bottom-center",
				x: -175,
				y: -39,
				width: "auto",
				height: 68
			},
			style: {
				background: "{color.surface}",
				accent: "{color.accent}",
				radius: "{radius.md}"
			},
			props: {
				iconSize: 44,
				autoHide: !1,
				pinned: [],
				magnify: 130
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
				width: 600,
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
				width: 600,
				results: 6,
				webSearch: !1
			}
		},
		{
			id: "start",
			type: "start",
			display: "main",
			layer: "above-windows",
			frame: {
				anchor: "bottom-center",
				x: 0,
				y: -64,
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
					"power"
				],
				showMedia: !1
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
				text: "{color.text}",
				radius: "{radius.md}"
			},
			props: { showCalendar: !0 }
		},
		{
			id: "pic-succulent",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-right",
				x: -66,
				y: 70,
				width: 262,
				height: 190
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "picture",
				look: "small",
				asset: "succulent",
				shape: "frame"
			}
		},
		{
			id: "pic-coffee",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-right",
				x: -206,
				y: 280,
				width: 122,
				height: 122
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "picture",
				look: "small",
				asset: "coffee",
				shape: "frame"
			}
		},
		{
			id: "pic-keys",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-right",
				x: -66,
				y: 280,
				width: 122,
				height: 122
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "picture",
				look: "small",
				asset: "keys",
				shape: "frame"
			}
		},
		{
			id: "pic-notebook",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-right",
				x: -66,
				y: 422,
				width: 262,
				height: 150
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "picture",
				look: "small",
				asset: "notebook",
				shape: "frame"
			}
		},
		{
			id: "pic-sticky",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-left",
				x: 300,
				y: 116,
				width: 110,
				height: 108
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "picture",
				look: "small",
				asset: "sticky",
				shape: "sticker",
				tilt: 4
			}
		},
		{
			id: "pic-clip",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-left",
				x: 420,
				y: 60,
				width: 22,
				height: 78
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "picture",
				look: "small",
				asset: "clip",
				shape: "sticker",
				tilt: 14
			}
		},
		{
			id: "pic-pencil",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-right",
				x: -180,
				y: 588,
				width: 10,
				height: 100
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "picture",
				look: "small",
				asset: "pencil",
				shape: "sticker",
				tilt: -8
			}
		},
		{
			id: "pic-tape",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-right",
				x: -150,
				y: 262,
				width: 96,
				height: 34
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "picture",
				look: "small",
				asset: "tape",
				shape: "sticker",
				tilt: -5
			}
		}
	],
	motion: {
		panels: "still",
		speed: "quick"
	}
}, ee = {
	format: "crackedui.theme",
	schemaVersion: 10,
	metadata: {
		id: "frost-lab",
		name: "Frost Lab",
		description: "A peony kept in clear ice, dead centre. Everything else stands back and keeps its distance.",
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
			accent: "#2f6f9f",
			background: "#dbe7f0",
			surface: "#f8fbfe",
			text: "#1f3a52"
		},
		typography: { ui: "inter" },
		radius: { md: 18 }
	},
	assets: [
		{
			id: "wall",
			kind: "image",
			file: "frost-lab.jpg",
			sha256: "6e2fed8ed001acbf6eac426c23efb36d448b9b5738fef1f8249c283a619a87b7",
			bytes: 67448
		},
		{
			id: "eucalyptus",
			kind: "image",
			file: "frost-lab-eucalyptus.webp",
			sha256: "a00cf7701cd3c4600381014b4cd05b45d538c6d5cb7c3a429dadeb43a84f9553",
			bytes: 30140
		},
		{
			id: "frost",
			kind: "image",
			file: "frost-lab-frost.webp",
			sha256: "c47f917e736029a7f06b686109966804ed7bbf3a09e0cac81523144539ac1f0f",
			bytes: 69002
		},
		{
			id: "berries",
			kind: "image",
			file: "frost-lab-berries.webp",
			sha256: "69fb6e1f758e5810c00146c444308169481d05069bcc36dc9d80244a1b805ca5",
			bytes: 22344
		},
		{
			id: "flake",
			kind: "image",
			file: "frost-lab-flake.webp",
			sha256: "895d2bead76dedd504c58a768c7d99ba10e8120e832774b15d052311afb8518f",
			bytes: 32272
		},
		{
			id: "bird",
			kind: "image",
			file: "frost-lab-bird.webp",
			sha256: "826b0ece4beccc946e993a3676ecdce2dbc95caf8e7b6de1f3cd265bb72787ef",
			bytes: 10756
		}
	],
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
			id: "taskbar",
			type: "taskbar",
			display: "main",
			layer: "above-windows",
			frame: {
				anchor: "top-center",
				x: 0,
				y: 0,
				width: "auto",
				height: 42
			},
			style: {
				background: "{color.surface}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				text: "{color.text}"
			},
			props: {
				position: "top",
				height: 42,
				labels: !1,
				centered: !1,
				autoHide: !1,
				look: "pills",
				items: [
					"start",
					"search",
					"apps",
					"tray",
					"clock"
				]
			}
		},
		{
			id: "dock",
			type: "dock",
			display: "main",
			layer: "above-windows",
			frame: {
				anchor: "bottom-center",
				x: 0,
				y: -14,
				width: "auto",
				height: 66
			},
			style: {
				background: "{color.surface}",
				accent: "{color.accent}",
				radius: "{radius.md}"
			},
			props: {
				iconSize: 42,
				autoHide: !1,
				pinned: [],
				magnify: 140
			}
		},
		{
			id: "clock",
			type: "clock",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-left",
				x: 64,
				y: 64,
				width: 240,
				height: 118
			},
			style: {
				color: "#0f2a42",
				font: "{typography.ui}"
			},
			props: {
				hour12: !1,
				showDate: !0,
				face: "ring"
			}
		},
		{
			id: "cities",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "bottom-left",
				x: 64,
				y: -100,
				width: 304,
				height: 142
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "worldclock",
				look: "detailed",
				zones: [
					"Europe/Rome",
					"Asia/Tokyo",
					"America/New_York",
					"Australia/Sydney"
				]
			}
		},
		{
			id: "month",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "bottom-right",
				x: -64,
				y: -100,
				width: 148,
				height: 148
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "calendar",
				look: "small",
				weekStart: "monday"
			}
		},
		{
			id: "note",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "bottom-right",
				x: -224,
				y: -100,
				width: 148,
				height: 148
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "note",
				look: "small",
				text: "Keep cold. Open in spring."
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
				width: 600,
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
				width: 600,
				results: 6,
				webSearch: !1
			}
		},
		{
			id: "start",
			type: "start",
			display: "main",
			layer: "above-windows",
			frame: {
				anchor: "bottom-center",
				x: 0,
				y: -64,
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
					"power"
				],
				showMedia: !1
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
			id: "pic-eucalyptus",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "bottom-left",
				x: 332,
				y: -76,
				width: 76,
				height: 76
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "picture",
				look: "small",
				asset: "eucalyptus",
				shape: "sticker",
				tilt: 12
			}
		},
		{
			id: "pic-frost",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-right",
				x: -64,
				y: 64,
				width: 148,
				height: 148
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "picture",
				look: "small",
				asset: "frost",
				shape: "frame"
			}
		},
		{
			id: "pic-berries",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-right",
				x: -224,
				y: 64,
				width: 148,
				height: 148
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "picture",
				look: "small",
				asset: "berries",
				shape: "frame"
			}
		},
		{
			id: "pic-flake",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-right",
				x: -344,
				y: 184,
				width: 54,
				height: 60
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "picture",
				look: "small",
				asset: "flake",
				shape: "sticker",
				tilt: 10
			}
		},
		{
			id: "pic-bird",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "bottom-right",
				x: -262,
				y: -242,
				width: 86,
				height: 58
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "picture",
				look: "small",
				asset: "bird",
				shape: "sticker"
			}
		}
	],
	motion: {
		panels: "glide",
		speed: "quick"
	}
}, te = {
	format: "crackedui.theme",
	schemaVersion: 10,
	metadata: {
		id: "garden-day",
		name: "Garden Day",
		description: "A painted garden path in morning sun. A green LCD clock, the month and a note sit among framed flowers, with a black cat watching from the grass.",
		version: "2.0.0",
		author: "QloudUI"
	},
	compatibility: {
		minimumAppVersion: "0.1.0",
		minimumRuntimeVersion: "0.1.0",
		platforms: ["windows", "macos"]
	},
	designTokens: {
		color: {
			accent: "#6aa33a",
			background: "#24401f",
			surface: "#eef5df",
			text: "#24401f"
		},
		typography: { ui: "rounded" },
		radius: { md: 18 }
	},
	assets: [
		{
			id: "wall",
			kind: "image",
			file: "garden-day.jpg",
			sha256: "f694b8b7d878e22f31825ac390e72ad0ffba96c6358b78f97679d6b329413cf3",
			bytes: 246640
		},
		{
			id: "lilies",
			kind: "image",
			file: "garden-day-lilies.webp",
			sha256: "897a6b2552e410b6ffd666f5ab34c3ce01d8e1499a36184ad3468532ceb2ef7b",
			bytes: 36546
		},
		{
			id: "cat",
			kind: "image",
			file: "garden-day-cat.webp",
			sha256: "9ef486e5908c2eb5c477e665585002f412f6716cc8e5a5c780a0db2a86a5da13",
			bytes: 31152
		},
		{
			id: "yellow",
			kind: "image",
			file: "garden-day-yellow.webp",
			sha256: "af765ceaf76e72d5e7adb6f0d7e9b6769d559d3ef8e9ab342ae7a94e8e9c8ccb",
			bytes: 19774
		},
		{
			id: "leaves",
			kind: "image",
			file: "garden-day-leaves.webp",
			sha256: "8c71bcf0380246854a4b480a2953926aeefc25f646cf66c076d8cb9a5e156e72",
			bytes: 34338
		},
		{
			id: "rose",
			kind: "image",
			file: "garden-day-rose.webp",
			sha256: "3bb5db3f0b193bf7e8ec3e8a3bd781068c7a0b822b4f880900876550114005b0",
			bytes: 31514
		},
		{
			id: "sprig",
			kind: "image",
			file: "garden-day-sprig.webp",
			sha256: "144b5eca71462e2cc8f648375c8beef9a7caa2e1af51c684afabb9f3b9df6d10",
			bytes: 31952
		},
		{
			id: "daisy",
			kind: "image",
			file: "garden-day-daisy.webp",
			sha256: "84bbb0c2c5350aa03f132fa5b88d64c71863d63e198c1bc63707b071cca997a5",
			bytes: 35924
		},
		{
			id: "peony",
			kind: "image",
			file: "garden-day-peony.webp",
			sha256: "a1d56cfbe4fe935b4e8fb2042d7dc786a8a5b7743deb3fc3f507e67320b37c00",
			bytes: 38144
		}
	],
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
			id: "clock",
			type: "clock",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-left",
				x: 48,
				y: 52,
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
				face: "lcd"
			}
		},
		{
			id: "month",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-left",
				x: 48,
				y: 176,
				width: 144,
				height: 144
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "calendar",
				look: "small",
				weekStart: "monday"
			}
		},
		{
			id: "note",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-right",
				x: -48,
				y: 300,
				width: 144,
				height: 144
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "note",
				look: "small",
				text: "Water the tomatoes before noon."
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
				height: 40
			},
			style: {
				background: "{color.surface}",
				accent: "{color.accent}",
				text: "{color.text}",
				radius: "{radius.md}"
			},
			props: {
				position: "top",
				height: 40,
				labels: !1,
				centered: !0,
				autoHide: !1,
				look: "bar",
				items: [
					"start",
					"apps",
					"clock"
				]
			}
		},
		{
			id: "dock",
			type: "dock",
			display: "main",
			layer: "above-windows",
			frame: {
				anchor: "bottom-center",
				x: 0,
				y: -14,
				width: "auto",
				height: 66
			},
			style: {
				background: "{color.surface}",
				accent: "{color.accent}",
				radius: "{radius.md}"
			},
			props: {
				iconSize: 42,
				autoHide: !1,
				pinned: [],
				magnify: 135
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
				width: 600,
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
				width: 600,
				results: 6,
				webSearch: !1
			}
		},
		{
			id: "start",
			type: "start",
			display: "main",
			layer: "above-windows",
			frame: {
				anchor: "bottom-center",
				x: 0,
				y: -64,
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
					"power"
				],
				showMedia: !1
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
				text: "{color.text}",
				radius: "{radius.md}"
			},
			props: { showCalendar: !0 }
		},
		{
			id: "pic-lilies",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-left",
				x: 208,
				y: 170,
				width: 145,
				height: 145
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "picture",
				look: "small",
				asset: "lilies",
				shape: "frame"
			}
		},
		{
			id: "pic-cat",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-left",
				x: 48,
				y: 330,
				width: 145,
				height: 145
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "picture",
				look: "small",
				asset: "cat",
				shape: "frame"
			}
		},
		{
			id: "pic-yellow",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-left",
				x: 208,
				y: 330,
				width: 145,
				height: 145
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "picture",
				look: "small",
				asset: "yellow",
				shape: "frame"
			}
		},
		{
			id: "pic-leaves",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-right",
				x: -208,
				y: 60,
				width: 145,
				height: 145
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "picture",
				look: "small",
				asset: "leaves",
				shape: "frame"
			}
		},
		{
			id: "pic-rose",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-left",
				x: 168,
				y: 296,
				width: 66,
				height: 64
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "picture",
				look: "small",
				asset: "rose",
				shape: "sticker",
				tilt: -10
			}
		},
		{
			id: "pic-sprig",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-left",
				x: 300,
				y: 56,
				width: 70,
				height: 74
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "picture",
				look: "small",
				asset: "sprig",
				shape: "sticker",
				tilt: 14
			}
		},
		{
			id: "pic-daisy",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-right",
				x: -30,
				y: 184,
				width: 70,
				height: 70
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "picture",
				look: "small",
				asset: "daisy",
				shape: "sticker",
				tilt: 8
			}
		},
		{
			id: "pic-peony",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-right",
				x: -318,
				y: 176,
				width: 66,
				height: 68
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "picture",
				look: "small",
				asset: "peony",
				shape: "sticker",
				tilt: -8
			}
		}
	],
	motion: {
		panels: "glide",
		speed: "normal"
	}
}, ne = {
	format: "crackedui.theme",
	schemaVersion: 10,
	metadata: {
		id: "hi-fi-hour",
		name: "Hi-Fi Hour",
		description: "One good record on a walnut cabinet, in warm lamp light. The clock stays quiet, but the note has opinions about side B.",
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
			accent: "#f0803a",
			background: "#3a2416",
			surface: "#4a2d1b",
			text: "#fdf0df"
		},
		typography: { ui: "geometric" },
		radius: { md: 8 }
	},
	assets: [
		{
			id: "wall",
			kind: "image",
			file: "hi-fi-hour.jpg",
			sha256: "227029da19b5de68a9d60f42aebed451f625cad8fae86e6bc09af95e39d364c5",
			bytes: 107590
		},
		{
			id: "record",
			kind: "image",
			file: "hi-fi-hour-record.webp",
			sha256: "9d663efe3e31343803da936ce596a79a8c59d8f65dcb857d8b4c2d08e5230196",
			bytes: 14406
		},
		{
			id: "valve",
			kind: "image",
			file: "hi-fi-hour-valve.webp",
			sha256: "9197f19ac6f0febe7934d05a4c88658b11e4f0bf0b073e97fa072881fa17f08d",
			bytes: 8212
		},
		{
			id: "knobs",
			kind: "image",
			file: "hi-fi-hour-knobs.webp",
			sha256: "a4dc19c698dc6d306ab700e0e4797fc359a60ba23619f1595fdc76eacc312a0d",
			bytes: 19134
		},
		{
			id: "tape",
			kind: "image",
			file: "hi-fi-hour-tape.webp",
			sha256: "ddf7b6ceacd08dd24c85c0e62ca6bcb051f5bde669c99edc21e3ddec8963ced7",
			bytes: 9562
		}
	],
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
			id: "taskbar",
			type: "taskbar",
			display: "main",
			layer: "above-windows",
			frame: {
				anchor: "top-center",
				x: 0,
				y: 0,
				width: "auto",
				height: 40
			},
			style: {
				background: "{color.surface}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				text: "{color.text}"
			},
			props: {
				position: "top",
				height: 40,
				labels: !1,
				centered: !1,
				autoHide: !1,
				look: "bar",
				items: [
					"start",
					"search",
					"apps",
					"tray",
					"clock"
				]
			}
		},
		{
			id: "dock",
			type: "dock",
			display: "main",
			layer: "above-windows",
			frame: {
				anchor: "bottom-center",
				x: 0,
				y: -14,
				width: "auto",
				height: 64
			},
			style: {
				background: "{color.surface}",
				accent: "{color.accent}",
				radius: "{radius.md}"
			},
			props: {
				iconSize: 42,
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
				x: 64,
				y: 58,
				width: 260,
				height: 130
			},
			style: {
				color: "#4a2413",
				font: "{typography.ui}"
			},
			props: {
				hour12: !1,
				showDate: !0,
				face: "stacked"
			}
		},
		{
			id: "month",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "bottom-left",
				x: 64,
				y: -100,
				width: 148,
				height: 148
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "calendar",
				look: "small",
				weekStart: "monday"
			}
		},
		{
			id: "note",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "bottom-left",
				x: 224,
				y: -100,
				width: 148,
				height: 148
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "#a83f17",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "note",
				look: "small",
				text: "Side B is better. Don't skip track four."
			}
		},
		{
			id: "cities",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-right",
				x: -64,
				y: 58,
				width: 290,
				height: 136
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "worldclock",
				look: "detailed",
				zones: [
					"Europe/Rome",
					"Asia/Tokyo",
					"America/New_York",
					"Australia/Sydney"
				]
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
				width: 600,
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
				width: 600,
				results: 6,
				webSearch: !1
			}
		},
		{
			id: "start",
			type: "start",
			display: "main",
			layer: "above-windows",
			frame: {
				anchor: "bottom-center",
				x: 0,
				y: -64,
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
				y: 46,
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
					"power"
				],
				showMedia: !1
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
				y: 46,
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
			id: "pic-record",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-left",
				x: 152,
				y: 222,
				width: 152,
				height: 152
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "picture",
				look: "small",
				asset: "record",
				shape: "sticker"
			}
		},
		{
			id: "pic-valve",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-left",
				x: 64,
				y: 222,
				width: 152,
				height: 152
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "picture",
				look: "small",
				asset: "valve",
				shape: "frame"
			}
		},
		{
			id: "pic-knobs",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-left",
				x: 316,
				y: 222,
				width: 108,
				height: 152
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "picture",
				look: "small",
				asset: "knobs",
				shape: "frame"
			}
		},
		{
			id: "pic-tape",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "bottom-left",
				x: 332,
				y: -66,
				width: 92,
				height: 58
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "picture",
				look: "small",
				asset: "tape",
				shape: "sticker",
				tilt: -8
			}
		}
	],
	motion: {
		panels: "glide",
		speed: "normal"
	}
}, re = {
	format: "crackedui.theme",
	schemaVersion: 10,
	metadata: {
		id: "ink-frame",
		name: "Ink Frame",
		description: "A crane among pines in ink on cream paper. A paper frame runs round the screen with a slim bar on the left, a dashboard drops from the top, and one red seal marks the page.",
		version: "2.0.0",
		author: "QloudUI"
	},
	compatibility: {
		minimumAppVersion: "0.1.0",
		minimumRuntimeVersion: "0.1.0",
		platforms: ["windows", "macos"]
	},
	designTokens: {
		color: {
			accent: "#b5372b",
			background: "#efe6d4",
			surface: "#f6efe0",
			text: "#2b2622"
		},
		typography: { ui: "dmsans" },
		radius: { md: 22 }
	},
	assets: [
		{
			id: "wall",
			kind: "image",
			file: "ink-frame.jpg",
			sha256: "7f073f4aaeb7cb0e14e16900960d60006b76bed8e94293fe7dedfd056482644c",
			bytes: 95520
		},
		{
			id: "cat",
			kind: "image",
			file: "ink-frame-cat.webp",
			sha256: "d3e792d32fed51bfebb94bcce5c9006ff07e768694dddc1fd6d56350db7d1799",
			bytes: 18440
		},
		{
			id: "mountains",
			kind: "image",
			file: "ink-frame-mountains.webp",
			sha256: "8c145b95df9272d24c6e619da5754f5c68eee806517dc938dd418437558d2982",
			bytes: 17384
		},
		{
			id: "bamboo",
			kind: "image",
			file: "ink-frame-bamboo.webp",
			sha256: "54c2f2690eac721da293840fb8ae0053f8afa09c7c10dd461c499609ed6fb125",
			bytes: 25292
		},
		{
			id: "maple",
			kind: "image",
			file: "ink-frame-maple.webp",
			sha256: "19068f814a8f197c381bdcafd946057d09f747fa827b33193092cbe5319e0124",
			bytes: 33274
		},
		{
			id: "crane",
			kind: "image",
			file: "ink-frame-crane.webp",
			sha256: "971ff554ba09f2c3c9847f7b74403c6c1877a976a0356e551ee5abc31fdd5b98",
			bytes: 35142
		}
	],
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
			id: "rail",
			type: "rail",
			display: "main",
			layer: "above-windows",
			frame: {
				anchor: "top-left",
				x: 0,
				y: 0,
				width: 48,
				height: "auto"
			},
			style: {
				background: "{color.surface}",
				accent: "{color.accent}",
				text: "{color.text}",
				radius: "{radius.md}"
			},
			props: {
				side: "left",
				width: 48,
				clock: !0,
				workspaces: 5,
				autoHide: !1
			}
		},
		{
			id: "dashboard",
			type: "dashboard",
			display: "main",
			layer: "above-windows",
			frame: {
				anchor: "top-center",
				x: 0,
				y: 0,
				width: 640,
				height: "auto"
			},
			style: {
				background: "{color.surface}",
				accent: "{color.accent}",
				text: "{color.text}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				edge: "top",
				tabs: [
					"overview",
					"performance",
					"workspaces"
				],
				hotkey: "win+shift+d"
			}
		},
		{
			id: "clock",
			type: "clock",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-left",
				x: 120,
				y: 96,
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
		},
		{
			id: "month",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-left",
				x: 120,
				y: 300,
				width: 144,
				height: 144
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "calendar",
				look: "small",
				weekStart: "monday"
			}
		},
		{
			id: "note",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-left",
				x: 280,
				y: 300,
				width: 144,
				height: 144
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "note",
				look: "small",
				text: "Rain by evening. Bring the washing in."
			}
		},
		{
			id: "dock",
			type: "dock",
			display: "main",
			layer: "above-windows",
			frame: {
				anchor: "bottom-center",
				x: 0,
				y: -16,
				width: "auto",
				height: 68
			},
			style: {
				background: "{color.surface}",
				accent: "{color.accent}",
				radius: "{radius.md}"
			},
			props: {
				iconSize: 44,
				autoHide: !1,
				pinned: [],
				magnify: 140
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
				width: 600,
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
				width: 600,
				results: 6,
				webSearch: !1
			}
		},
		{
			id: "start",
			type: "start",
			display: "main",
			layer: "above-windows",
			frame: {
				anchor: "bottom-center",
				x: 0,
				y: -64,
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
					"power"
				],
				showMedia: !1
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
				text: "{color.text}",
				radius: "{radius.md}"
			},
			props: { showCalendar: !0 }
		},
		{
			id: "island",
			type: "island",
			display: "main",
			layer: "above-windows",
			frame: {
				anchor: "top-center",
				x: 0,
				y: 8,
				width: "auto",
				height: 36
			},
			style: {
				background: "{color.surface}",
				accent: "{color.accent}",
				text: "{color.text}"
			},
			props: {
				shows: ["volume", "battery"],
				expandOnHover: !0
			}
		},
		{
			id: "pic-cat",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-left",
				x: 300,
				y: 92,
				width: 112,
				height: 112
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "picture",
				look: "small",
				asset: "cat",
				shape: "round"
			}
		},
		{
			id: "pic-mountains",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-left",
				x: 120,
				y: 470,
				width: 170,
				height: 120
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "picture",
				look: "small",
				asset: "mountains",
				shape: "frame"
			}
		},
		{
			id: "pic-bamboo",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-left",
				x: 306,
				y: 470,
				width: 120,
				height: 120
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "picture",
				look: "small",
				asset: "bamboo",
				shape: "frame"
			}
		},
		{
			id: "pic-maple",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-left",
				x: 424,
				y: 250,
				width: 52,
				height: 60
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "picture",
				look: "small",
				asset: "maple",
				shape: "sticker",
				tilt: 18
			}
		},
		{
			id: "pic-crane",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-left",
				x: 600,
				y: 150,
				width: 150,
				height: 138
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "picture",
				look: "small",
				asset: "crane",
				shape: "sticker",
				tilt: -6
			}
		}
	],
	edge: {
		thickness: 10,
		color: "{color.surface}",
		radius: 22
	},
	motion: {
		panels: "spring",
		speed: "normal"
	}
}, ie = {
	format: "crackedui.theme",
	schemaVersion: 10,
	metadata: {
		id: "lake-cabin",
		name: "Lake Cabin",
		description: "A cabin on still water just after dawn, with one window lit. Nobody has taken the boat out yet.",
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
			accent: "#2f6f6a",
			background: "#dfe9e4",
			surface: "#fbf7ef",
			text: "#1f3a3a"
		},
		typography: { ui: "montserrat" },
		radius: { md: 16 }
	},
	assets: [
		{
			id: "wall",
			kind: "image",
			file: "lake-cabin.jpg",
			sha256: "4488130fa59a669033b160811a2f2177a73c2bfeb472986dadbcfa17ea18bf24",
			bytes: 80167
		},
		{
			id: "duck",
			kind: "image",
			file: "lake-cabin-duck.webp",
			sha256: "f4b6ff177450f088c26d239e9220fc2029c7481ce7ba070f1764064475de9c93",
			bytes: 6704
		},
		{
			id: "pine",
			kind: "image",
			file: "lake-cabin-pine.webp",
			sha256: "f866dc8b9741fc8ff371616d06dddb64f357c7c43320b8104cdf4bff3c95e419",
			bytes: 37342
		},
		{
			id: "embers",
			kind: "image",
			file: "lake-cabin-embers.webp",
			sha256: "9a8b9037eef2d43316e704fa4cfc9883a47a232159601a94c60fc24d79df54bc",
			bytes: 24636
		},
		{
			id: "mug",
			kind: "image",
			file: "lake-cabin-mug.webp",
			sha256: "c62f880970bd643eb0d8c0e26d9ce339af46c1ca229719d43d7ee25e8054544e",
			bytes: 14014
		},
		{
			id: "cone",
			kind: "image",
			file: "lake-cabin-cone.webp",
			sha256: "8d25b7bfe65915a396bc252150bfe2a51754eed0c72a4867146ca0e5a8c16d37",
			bytes: 35292
		}
	],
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
			id: "taskbar",
			type: "taskbar",
			display: "main",
			layer: "above-windows",
			frame: {
				anchor: "top-center",
				x: 0,
				y: 0,
				width: "auto",
				height: 38
			},
			style: {
				background: "{color.surface}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				text: "{color.text}"
			},
			props: {
				position: "top",
				height: 38,
				labels: !1,
				centered: !1,
				autoHide: !1,
				look: "bar",
				items: [
					"start",
					"search",
					"apps",
					"tray",
					"clock"
				]
			}
		},
		{
			id: "dock",
			type: "dock",
			display: "main",
			layer: "above-windows",
			frame: {
				anchor: "bottom-center",
				x: 0,
				y: -14,
				width: "auto",
				height: 66
			},
			style: {
				background: "{color.surface}",
				accent: "{color.accent}",
				radius: "{radius.md}"
			},
			props: {
				iconSize: 42,
				autoHide: !1,
				pinned: [],
				magnify: 140
			}
		},
		{
			id: "clock",
			type: "clock",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-right",
				x: -64,
				y: 58,
				width: 270,
				height: 128
			},
			style: {
				color: "#24494a",
				font: "{typography.ui}"
			},
			props: {
				hour12: !1,
				showDate: !0,
				face: "stacked"
			}
		},
		{
			id: "month",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "bottom-right",
				x: -64,
				y: -100,
				width: 148,
				height: 148
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "calendar",
				look: "small",
				weekStart: "monday"
			}
		},
		{
			id: "note",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "bottom-right",
				x: -224,
				y: -100,
				width: 148,
				height: 148
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "note",
				look: "small",
				text: "Coffee first. The fish can wait."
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
				width: 600,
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
				width: 600,
				results: 6,
				webSearch: !1
			}
		},
		{
			id: "start",
			type: "start",
			display: "main",
			layer: "above-windows",
			frame: {
				anchor: "bottom-center",
				x: 0,
				y: -64,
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
				y: 44,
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
					"power"
				],
				showMedia: !1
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
				y: 44,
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
			id: "pic-duck",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-right",
				x: -64,
				y: 212,
				width: 148,
				height: 186
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "picture",
				look: "small",
				asset: "duck",
				shape: "frame"
			}
		},
		{
			id: "pic-pine",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-right",
				x: -224,
				y: 212,
				width: 148,
				height: 186
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "picture",
				look: "small",
				asset: "pine",
				shape: "frame"
			}
		},
		{
			id: "pic-embers",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "bottom-right",
				x: -384,
				y: -100,
				width: 148,
				height: 148
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "picture",
				look: "small",
				asset: "embers",
				shape: "frame"
			}
		},
		{
			id: "pic-mug",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "bottom-right",
				x: -420,
				y: -239,
				width: 62,
				height: 52
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "picture",
				look: "small",
				asset: "mug",
				shape: "sticker"
			}
		},
		{
			id: "pic-cone",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "bottom-right",
				x: -516,
				y: -96,
				width: 60,
				height: 69
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "picture",
				look: "small",
				asset: "cone",
				shape: "sticker"
			}
		}
	],
	motion: {
		panels: "glide",
		speed: "normal"
	}
}, ae = {
	format: "crackedui.theme",
	schemaVersion: 10,
	metadata: {
		id: "lantern-ferry",
		name: "Lantern Ferry",
		description: "The last boat of the evening waits among floating lanterns. A paper lamp hangs over your pictures, and the note knows the timetable.",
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
			accent: "#f0b35a",
			background: "#0b1538",
			surface: "#14224f",
			text: "#f3ead2"
		},
		typography: { ui: "rounded" },
		radius: { md: 20 }
	},
	assets: [
		{
			id: "wall",
			kind: "image",
			file: "lantern-ferry.jpg",
			sha256: "91c2c9c6e63f22cb261a33534a1da9175010c16260d72324111cf4028d252918",
			bytes: 100270
		},
		{
			id: "moon",
			kind: "image",
			file: "lantern-ferry-moon.webp",
			sha256: "853e44aff32677d9fc78b18eff6dc5c34dbae1d3deb099af3e50d41712d2e7ba",
			bytes: 24266
		},
		{
			id: "pond",
			kind: "image",
			file: "lantern-ferry-pond.webp",
			sha256: "611f5e4fb647fb8ce43bb1ca805d500378da659ade3696903942865682878529",
			bytes: 7810
		},
		{
			id: "hydrangea",
			kind: "image",
			file: "lantern-ferry-hydrangea.webp",
			sha256: "1135f656b8ff830b6bb7b6d0bb2d58c3e73116c6b167a5ef077acf3d1a65c628",
			bytes: 33278
		},
		{
			id: "lamp",
			kind: "image",
			file: "lantern-ferry-lamp.webp",
			sha256: "9f9c0cdecfdb3209562ca5e5e3202ad4602e8283ac2d2ed9e6ae296a43611308",
			bytes: 14518
		},
		{
			id: "boat",
			kind: "image",
			file: "lantern-ferry-boat.webp",
			sha256: "436e642d7ecbc89d43c88e2e0ee06dd46977d4fd98a2e05ea2a608669e58602c",
			bytes: 10860
		}
	],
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
			id: "taskbar",
			type: "taskbar",
			display: "main",
			layer: "above-windows",
			frame: {
				anchor: "top-center",
				x: 0,
				y: 0,
				width: "auto",
				height: 42
			},
			style: {
				background: "{color.surface}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				text: "{color.text}"
			},
			props: {
				position: "top",
				height: 42,
				labels: !1,
				centered: !1,
				autoHide: !1,
				look: "pills",
				items: [
					"start",
					"search",
					"apps",
					"tray",
					"clock"
				]
			}
		},
		{
			id: "dock",
			type: "dock",
			display: "main",
			layer: "above-windows",
			frame: {
				anchor: "bottom-center",
				x: 0,
				y: -14,
				width: "auto",
				height: 66
			},
			style: {
				background: "{color.surface}",
				accent: "{color.accent}",
				radius: "{radius.md}"
			},
			props: {
				iconSize: 42,
				autoHide: !1,
				pinned: [],
				magnify: 140
			}
		},
		{
			id: "clock",
			type: "clock",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-center",
				x: 0,
				y: 64,
				width: 260,
				height: 128
			},
			style: {
				color: "#fbeecb",
				font: "{typography.ui}"
			},
			props: {
				hour12: !1,
				showDate: !0,
				face: "stacked"
			}
		},
		{
			id: "note",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-right",
				x: -64,
				y: 70,
				width: 148,
				height: 148
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "#a8641c",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "note",
				look: "small",
				text: "Last ferry leaves when the lanterns go out."
			}
		},
		{
			id: "month",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-right",
				x: -224,
				y: 70,
				width: 148,
				height: 148
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "calendar",
				look: "small",
				weekStart: "monday"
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
				width: 600,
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
				width: 600,
				results: 6,
				webSearch: !1
			}
		},
		{
			id: "start",
			type: "start",
			display: "main",
			layer: "above-windows",
			frame: {
				anchor: "bottom-center",
				x: 0,
				y: -64,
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
					"power"
				],
				showMedia: !1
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
			id: "pic-moon",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-left",
				x: 64,
				y: 70,
				width: 146,
				height: 146
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "picture",
				look: "small",
				asset: "moon",
				shape: "frame"
			}
		},
		{
			id: "pic-pond",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-left",
				x: 222,
				y: 70,
				width: 146,
				height: 146
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "picture",
				look: "small",
				asset: "pond",
				shape: "frame"
			}
		},
		{
			id: "pic-hydrangea",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-left",
				x: 44,
				y: 176,
				width: 62,
				height: 57
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "picture",
				look: "small",
				asset: "hydrangea",
				shape: "sticker",
				tilt: -8
			}
		},
		{
			id: "pic-lamp",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-left",
				x: 190,
				y: 56,
				width: 50,
				height: 76
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "picture",
				look: "small",
				asset: "lamp",
				shape: "sticker"
			}
		},
		{
			id: "pic-boat",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-left",
				x: 318,
				y: 186,
				width: 74,
				height: 37
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "picture",
				look: "small",
				asset: "boat",
				shape: "sticker",
				tilt: -6
			}
		}
	],
	motion: {
		panels: "glide",
		speed: "normal"
	}
}, oe = {
	format: "crackedui.theme",
	schemaVersion: 10,
	metadata: {
		id: "lilac-letter",
		name: "Lilac Letter",
		description: "A letter you keep meaning to answer, on lilac paper. The middle of the desk stays free for your day.",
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
			accent: "#6d3fa0",
			background: "#e6dcf0",
			surface: "#fdfaff",
			text: "#3d2a57"
		},
		typography: { ui: "display" },
		radius: { md: 10 }
	},
	assets: [
		{
			id: "wall",
			kind: "image",
			file: "lilac-letter.jpg",
			sha256: "604fc329612f1d5f3fc25c994396ec682788279a88f232c8df4277496b6ccbba",
			bytes: 109066
		},
		{
			id: "pressed",
			kind: "image",
			file: "lilac-letter-pressed.webp",
			sha256: "58d017d769a52418231094f95e3d69d607ff41dcb6505c8362f3029c1b43ff74",
			bytes: 12564
		},
		{
			id: "letters",
			kind: "image",
			file: "lilac-letter-letters.webp",
			sha256: "1392b1d8bad5cf3c4cf008f443d482329a6eb58488b6d74193ea7d47141a4375",
			bytes: 9094
		},
		{
			id: "quill",
			kind: "image",
			file: "lilac-letter-quill.webp",
			sha256: "e912c21241c197733e7f2274264afe88d6de23e070a1b1a1fa414f113f17382e",
			bytes: 12074
		},
		{
			id: "key",
			kind: "image",
			file: "lilac-letter-key.webp",
			sha256: "bb7ca1c2df97cc7c50c7769680ea1b0d7c91d870f48f808df9bd26002b5f1427",
			bytes: 13488
		},
		{
			id: "pansy",
			kind: "image",
			file: "lilac-letter-pansy.webp",
			sha256: "a7c5b19d434032c99c5f2d7ce588ac5b50422756d9c8c6ef719c1aa39411f823",
			bytes: 24274
		}
	],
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
			id: "taskbar",
			type: "taskbar",
			display: "main",
			layer: "above-windows",
			frame: {
				anchor: "top-center",
				x: 0,
				y: 0,
				width: "auto",
				height: 38
			},
			style: {
				background: "{color.surface}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				text: "{color.text}"
			},
			props: {
				position: "top",
				height: 38,
				labels: !1,
				centered: !1,
				autoHide: !1,
				look: "bar",
				items: [
					"start",
					"search",
					"apps",
					"tray",
					"clock"
				]
			}
		},
		{
			id: "dock",
			type: "dock",
			display: "main",
			layer: "above-windows",
			frame: {
				anchor: "bottom-center",
				x: 0,
				y: -14,
				width: "auto",
				height: 66
			},
			style: {
				background: "{color.surface}",
				accent: "{color.accent}",
				radius: "{radius.md}"
			},
			props: {
				iconSize: 42,
				autoHide: !1,
				pinned: [],
				magnify: 135
			}
		},
		{
			id: "clock",
			type: "clock",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-left",
				x: 72,
				y: 62,
				width: 240,
				height: 128
			},
			style: {
				color: "#4a2f6d",
				font: "{typography.ui}"
			},
			props: {
				hour12: !1,
				showDate: !0,
				face: "analog"
			}
		},
		{
			id: "month",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "center",
				x: -80,
				y: -72,
				width: 148,
				height: 148
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "calendar",
				look: "small",
				weekStart: "monday"
			}
		},
		{
			id: "note",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "center",
				x: 80,
				y: -72,
				width: 148,
				height: 148
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "note",
				look: "small",
				text: "Write back when you can. No hurry."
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
				width: 600,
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
				width: 600,
				results: 6,
				webSearch: !1
			}
		},
		{
			id: "start",
			type: "start",
			display: "main",
			layer: "above-windows",
			frame: {
				anchor: "bottom-center",
				x: 0,
				y: -64,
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
				y: 44,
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
					"power"
				],
				showMedia: !1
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
				y: 44,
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
			id: "pic-pressed",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "center",
				x: -80,
				y: 88,
				width: 148,
				height: 148
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "picture",
				look: "small",
				asset: "pressed",
				shape: "frame"
			}
		},
		{
			id: "pic-letters",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "center",
				x: 80,
				y: 88,
				width: 148,
				height: 148
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "picture",
				look: "small",
				asset: "letters",
				shape: "frame"
			}
		},
		{
			id: "pic-quill",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "center",
				x: 176,
				y: -160,
				width: 104,
				height: 120
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "picture",
				look: "small",
				asset: "quill",
				shape: "sticker"
			}
		},
		{
			id: "pic-key",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "center",
				x: -156,
				y: 146,
				width: 26,
				height: 68
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "picture",
				look: "small",
				asset: "key",
				shape: "sticker",
				tilt: 16
			}
		},
		{
			id: "pic-pansy",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "center",
				x: 160,
				y: 156,
				width: 62,
				height: 69
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "picture",
				look: "small",
				asset: "pansy",
				shape: "sticker",
				tilt: 10
			}
		}
	],
	motion: {
		panels: "glide",
		speed: "normal"
	}
}, se = {
	format: "crackedui.theme",
	schemaVersion: 10,
	metadata: {
		id: "night-chart",
		name: "Night Chart",
		description: "A map of the sky, engraved in old gold on navy paper. The heron points north and the ship is still out there.",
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
			accent: "#dcb05e",
			background: "#171c3d",
			surface: "#2b3054",
			text: "#f3e4bd"
		},
		typography: { ui: "serif" },
		radius: { md: 3 }
	},
	assets: [
		{
			id: "wall",
			kind: "image",
			file: "night-chart.jpg",
			sha256: "29998b05ea0cbe724fd24ee487eefafdc6fc7178227983d395a416ce4f116e44",
			bytes: 128822
		},
		{
			id: "sun",
			kind: "image",
			file: "night-chart-sun.webp",
			sha256: "efde23fbe81d22c23d49f11b35287ed0ab155c10fadb8a9f88b08d0b8b930015",
			bytes: 69476
		},
		{
			id: "moon",
			kind: "image",
			file: "night-chart-moon.webp",
			sha256: "f214c47391e8f92023e74a015eb6742e8a517b2163ac13b8779d1874d34e07af",
			bytes: 46458
		},
		{
			id: "comet",
			kind: "image",
			file: "night-chart-comet.webp",
			sha256: "009d0570068820aa72ce93637d60b79df81f2d0e3d12092ccb7f8018568399e6",
			bytes: 24004
		},
		{
			id: "compass",
			kind: "image",
			file: "night-chart-compass.webp",
			sha256: "f3197104a1881055adaa84fbd3293eced31409572203a77392daf157eab9f7e5",
			bytes: 28324
		}
	],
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
			id: "taskbar",
			type: "taskbar",
			display: "main",
			layer: "above-windows",
			frame: {
				anchor: "top-center",
				x: 0,
				y: 0,
				width: "auto",
				height: 32
			},
			style: {
				background: "{color.surface}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				text: "{color.text}"
			},
			props: {
				position: "top",
				height: 32,
				labels: !1,
				centered: !1,
				autoHide: !1,
				look: "bar",
				items: [
					"start",
					"search",
					"apps",
					"tray",
					"clock"
				]
			}
		},
		{
			id: "dock",
			type: "dock",
			display: "main",
			layer: "above-windows",
			frame: {
				anchor: "bottom-center",
				x: 0,
				y: -14,
				width: "auto",
				height: 62
			},
			style: {
				background: "{color.surface}",
				accent: "{color.accent}",
				radius: "{radius.md}"
			},
			props: {
				iconSize: 40,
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
				x: 64,
				y: 60,
				width: 250,
				height: 130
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
		},
		{
			id: "cities",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-left",
				x: 330,
				y: 60,
				width: 264,
				height: 123
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "worldclock",
				look: "detailed",
				zones: [
					"Europe/Rome",
					"Asia/Tokyo",
					"America/New_York",
					"Australia/Sydney"
				]
			}
		},
		{
			id: "note",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "bottom-left",
				x: 64,
				y: -96,
				width: 148,
				height: 148
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "#80591a",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "note",
				look: "small",
				text: "Heron to the north, ship still out."
			}
		},
		{
			id: "month",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "bottom-left",
				x: 224,
				y: -96,
				width: 148,
				height: 148
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "calendar",
				look: "small",
				weekStart: "monday"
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
				width: 600,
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
				width: 600,
				results: 6,
				webSearch: !1
			}
		},
		{
			id: "start",
			type: "start",
			display: "main",
			layer: "above-windows",
			frame: {
				anchor: "bottom-center",
				x: 0,
				y: -64,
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
				y: 38,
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
					"power"
				],
				showMedia: !1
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
				y: 38,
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
			id: "pic-sun",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-left",
				x: 52,
				y: 222,
				width: 178,
				height: 178
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "picture",
				look: "small",
				asset: "sun",
				shape: "sticker"
			}
		},
		{
			id: "pic-moon",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-left",
				x: 252,
				y: 236,
				width: 148,
				height: 148
			},
			style: {
				background: "#2b3054",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "picture",
				look: "small",
				asset: "moon",
				shape: "frame"
			}
		},
		{
			id: "pic-comet",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-left",
				x: 412,
				y: 236,
				width: 148,
				height: 148
			},
			style: {
				background: "#2b3054",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "picture",
				look: "small",
				asset: "comet",
				shape: "frame"
			}
		},
		{
			id: "pic-compass",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "bottom-left",
				x: 350,
				y: -46,
				width: 80,
				height: 80
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "picture",
				look: "small",
				asset: "compass",
				shape: "sticker",
				tilt: 8
			}
		}
	],
	motion: {
		panels: "glide",
		speed: "normal"
	}
}, ce = {
	format: "crackedui.theme",
	schemaVersion: 10,
	metadata: {
		id: "night-garage",
		name: "Night Garage",
		description: "Something good is asleep under the dust cover. It is raining outside, and the cat will not move.",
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
			accent: "#e8a24a",
			background: "#0e0d10",
			surface: "#1d1a1d",
			text: "#f3e6d2"
		},
		typography: { ui: "condensed" },
		radius: { md: 6 }
	},
	assets: [
		{
			id: "wall",
			kind: "image",
			file: "night-garage.jpg",
			sha256: "9040c9ae37c6539f9d91394e1b67ef8e01a980cb795e0ac70fac8bc0f231f914",
			bytes: 126436
		},
		{
			id: "spanners",
			kind: "image",
			file: "night-garage-spanners.webp",
			sha256: "8780360a744eaf59aca9b583cbbac1c22ba801a6f1538ca1bf66a5cb815827fa",
			bytes: 23574
		},
		{
			id: "driving",
			kind: "image",
			file: "night-garage-driving.webp",
			sha256: "89fad932333471e9249a22a9f813fe599adda5122c61c369cc30304f80323db9",
			bytes: 22122
		},
		{
			id: "blackcat",
			kind: "image",
			file: "night-garage-blackcat.webp",
			sha256: "daceae3b6c2a60d9037878376aff5305e9804ea147f3649f10742f799cdcc0c4",
			bytes: 14248
		},
		{
			id: "oilcan",
			kind: "image",
			file: "night-garage-oilcan.webp",
			sha256: "bbca105a19e05b26ecb72c75a08c37c10ff686329755816a4238038aa28fc06d",
			bytes: 19150
		}
	],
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
			id: "taskbar",
			type: "taskbar",
			display: "main",
			layer: "above-windows",
			frame: {
				anchor: "top-center",
				x: 0,
				y: 0,
				width: "auto",
				height: 38
			},
			style: {
				background: "{color.surface}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				text: "{color.text}"
			},
			props: {
				position: "top",
				height: 38,
				labels: !1,
				centered: !1,
				autoHide: !1,
				look: "bar",
				items: [
					"start",
					"search",
					"apps",
					"tray",
					"clock"
				]
			}
		},
		{
			id: "dock",
			type: "dock",
			display: "main",
			layer: "above-windows",
			frame: {
				anchor: "bottom-center",
				x: 0,
				y: -14,
				width: "auto",
				height: 64
			},
			style: {
				background: "{color.surface}",
				accent: "{color.accent}",
				radius: "{radius.md}"
			},
			props: {
				iconSize: 42,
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
				x: 64,
				y: 56,
				width: 260,
				height: 128
			},
			style: {
				color: "#f0c98c",
				font: "{typography.ui}"
			},
			props: {
				hour12: !1,
				showDate: !0,
				face: "stacked"
			}
		},
		{
			id: "month",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-left",
				x: 64,
				y: 208,
				width: 138,
				height: 138
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "calendar",
				look: "small",
				weekStart: "monday"
			}
		},
		{
			id: "note",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-left",
				x: 214,
				y: 208,
				width: 138,
				height: 138
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "#96571a",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "note",
				look: "small",
				text: "Sunday: take the cover off. Maybe."
			}
		},
		{
			id: "cities",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-right",
				x: -64,
				y: 56,
				width: 290,
				height: 136
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "worldclock",
				look: "detailed",
				zones: [
					"Europe/Rome",
					"Asia/Tokyo",
					"America/New_York",
					"Australia/Sydney"
				]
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
				width: 600,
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
				width: 600,
				results: 6,
				webSearch: !1
			}
		},
		{
			id: "start",
			type: "start",
			display: "main",
			layer: "above-windows",
			frame: {
				anchor: "bottom-center",
				x: 0,
				y: -64,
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
				y: 44,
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
					"power"
				],
				showMedia: !1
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
				y: 44,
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
			id: "pic-spanners",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "bottom-right",
				x: -64,
				y: -100,
				width: 148,
				height: 148
			},
			style: {
				background: "#5a4024",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "picture",
				look: "small",
				asset: "spanners",
				shape: "frame"
			}
		},
		{
			id: "pic-driving",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "bottom-right",
				x: -224,
				y: -100,
				width: 148,
				height: 148
			},
			style: {
				background: "#5a4024",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "picture",
				look: "small",
				asset: "driving",
				shape: "frame"
			}
		},
		{
			id: "pic-blackcat",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "bottom-right",
				x: -108,
				y: -240,
				width: 58,
				height: 115
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "picture",
				look: "small",
				asset: "blackcat",
				shape: "sticker"
			}
		},
		{
			id: "pic-oilcan",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "bottom-right",
				x: -384,
				y: -100,
				width: 92,
				height: 81
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "picture",
				look: "small",
				asset: "oilcan",
				shape: "sticker"
			}
		}
	],
	motion: {
		panels: "glide",
		speed: "normal"
	}
}, le = {
	format: "crackedui.theme",
	schemaVersion: 10,
	metadata: {
		id: "pastel-pop",
		name: "Pastel Pop",
		description: "Soft clay shapes in pale blue, pink and teal. Every part is a pill in the same two colours, a small cloud keeps you company, and the bar floats.",
		version: "2.0.0",
		author: "QloudUI"
	},
	compatibility: {
		minimumAppVersion: "0.1.0",
		minimumRuntimeVersion: "0.1.0",
		platforms: ["windows", "macos"]
	},
	designTokens: {
		color: {
			accent: "#17525c",
			background: "#cfeef2",
			surface: "#e6f6f8",
			text: "#0f3b45"
		},
		typography: { ui: "poppins" },
		radius: { md: 28 }
	},
	assets: [
		{
			id: "wall",
			kind: "image",
			file: "pastel-pop.jpg",
			sha256: "791dcd6d5efb6ba80ab101da742a0ed2fb8047b6a4e6b70d690cbcfb3c420422",
			bytes: 44281
		},
		{
			id: "cloud",
			kind: "image",
			file: "pastel-pop-cloud.webp",
			sha256: "0087c523c84fe0b01ae89cf6773ed3a59352c7204d8fd6d6902bb9cdd9eeb247",
			bytes: 11924
		},
		{
			id: "sunrise",
			kind: "image",
			file: "pastel-pop-sunrise.webp",
			sha256: "85208ed04b9fe1a5e112cc2f53da8b8d8412515233d0245bc18a1e15127366e0",
			bytes: 7038
		},
		{
			id: "flowers",
			kind: "image",
			file: "pastel-pop-flowers.webp",
			sha256: "67408e9a7f63b5835c5610c5076932b71f95081114a9cfab5240d4b8839543e4",
			bytes: 21628
		},
		{
			id: "planet",
			kind: "image",
			file: "pastel-pop-planet.webp",
			sha256: "c4381188a321be8996967c2025ad2f559b478f4a1bc520ed61401d6d836ed97c",
			bytes: 7200
		},
		{
			id: "waves",
			kind: "image",
			file: "pastel-pop-waves.webp",
			sha256: "d2b746b7be1c194f961f1b8e6781ced7a0088ce97246143426b4ddcdc76c62c3",
			bytes: 17e3
		},
		{
			id: "star",
			kind: "image",
			file: "pastel-pop-star.webp",
			sha256: "c8fb1a945573f90f3dd2e294cff7a33d7265b60bb437b0a12aca6e5bdebd3e19",
			bytes: 16038
		},
		{
			id: "heart",
			kind: "image",
			file: "pastel-pop-heart.webp",
			sha256: "08d4927a619f5346b90d3d057d79fa113c795d87e1e9bad7e1a215469ed56398",
			bytes: 14006
		},
		{
			id: "rainbow",
			kind: "image",
			file: "pastel-pop-rainbow.webp",
			sha256: "100a5c99eb6eb1f27c601356a47bf446d3e1616e78c1dd947defb346d898281f",
			bytes: 17972
		}
	],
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
			id: "taskbar",
			type: "taskbar",
			display: "main",
			layer: "above-windows",
			frame: {
				anchor: "top-center",
				x: 0,
				y: 0,
				width: "auto",
				height: 42
			},
			style: {
				background: "{color.surface}",
				accent: "{color.accent}",
				text: "{color.text}",
				radius: "{radius.md}"
			},
			props: {
				position: "top",
				height: 42,
				labels: !1,
				centered: !1,
				autoHide: !1,
				look: "pills",
				items: [
					"start",
					"search",
					"apps",
					"tray",
					"clock"
				]
			}
		},
		{
			id: "dock",
			type: "dock",
			display: "main",
			layer: "above-windows",
			frame: {
				anchor: "bottom-center",
				x: 0,
				y: -14,
				width: "auto",
				height: 68
			},
			style: {
				background: "{color.surface}",
				accent: "{color.accent}",
				radius: "{radius.md}"
			},
			props: {
				iconSize: 44,
				autoHide: !1,
				pinned: [],
				magnify: 150
			}
		},
		{
			id: "clock",
			type: "clock",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-center",
				x: 0,
				y: 150,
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
			id: "month",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-left",
				x: 56,
				y: 250,
				width: 144,
				height: 144
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "calendar",
				look: "small",
				weekStart: "monday"
			}
		},
		{
			id: "note",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-left",
				x: 216,
				y: 250,
				width: 144,
				height: 144
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "note",
				look: "small",
				text: "Cloud says: drink some water."
			}
		},
		{
			id: "cities",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-right",
				x: -56,
				y: 250,
				width: 291,
				height: 136
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "worldclock",
				look: "detailed",
				zones: [
					"Europe/Rome",
					"Asia/Tokyo",
					"America/New_York",
					"Australia/Sydney"
				]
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
				results: 6,
				webSearch: !1
			}
		},
		{
			id: "start",
			type: "start",
			display: "main",
			layer: "above-windows",
			frame: {
				anchor: "bottom-center",
				x: 0,
				y: -64,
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
					"power"
				],
				showMedia: !1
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
				text: "{color.text}",
				radius: "{radius.md}"
			},
			props: { showCalendar: !0 }
		},
		{
			id: "pic-cloud",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-center",
				x: 0,
				y: 56,
				width: 132,
				height: 85
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "picture",
				look: "small",
				asset: "cloud",
				shape: "sticker"
			}
		},
		{
			id: "pic-sunrise",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-left",
				x: 56,
				y: 410,
				width: 120,
				height: 120
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "picture",
				look: "small",
				asset: "sunrise",
				shape: "frame",
				tilt: -3
			}
		},
		{
			id: "pic-flowers",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-left",
				x: 190,
				y: 418,
				width: 120,
				height: 120
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "picture",
				look: "small",
				asset: "flowers",
				shape: "frame",
				tilt: 4
			}
		},
		{
			id: "pic-planet",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-right",
				x: -56,
				y: 400,
				width: 120,
				height: 120
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "picture",
				look: "small",
				asset: "planet",
				shape: "frame",
				tilt: 3
			}
		},
		{
			id: "pic-waves",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-right",
				x: -190,
				y: 408,
				width: 120,
				height: 120
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "picture",
				look: "small",
				asset: "waves",
				shape: "frame",
				tilt: -4
			}
		},
		{
			id: "pic-star",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-left",
				x: 26,
				y: 214,
				width: 58,
				height: 56
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "picture",
				look: "small",
				asset: "star",
				shape: "sticker",
				tilt: -12
			}
		},
		{
			id: "pic-heart",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-right",
				x: -30,
				y: 196,
				width: 46,
				height: 64
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "picture",
				look: "small",
				asset: "heart",
				shape: "sticker",
				tilt: 8
			}
		},
		{
			id: "pic-rainbow",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "bottom-center",
				x: 0,
				y: -74,
				width: 128,
				height: 76
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "picture",
				look: "small",
				asset: "rainbow",
				shape: "sticker"
			}
		}
	],
	motion: {
		panels: "spring",
		speed: "normal"
	}
}, ue = {
	format: "crackedui.theme",
	schemaVersion: 10,
	metadata: {
		id: "pilot-seat",
		name: "Pilot Seat",
		description: "The view from the left-hand seat, somewhere above the clouds. Your pictures light up in the dashboard.",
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
			accent: "#f2a24b",
			background: "#0d1a1f",
			surface: "#14262c",
			text: "#f5e7cf"
		},
		typography: { ui: "jetbrains" },
		radius: { md: 6 }
	},
	assets: [
		{
			id: "wall",
			kind: "image",
			file: "pilot-seat.jpg",
			sha256: "c4dfe1109a7553af7130b585411a1247bc1a3908ab5591d8fca4b159e8ce95e3",
			bytes: 121528
		},
		{
			id: "patch",
			kind: "image",
			file: "pilot-seat-patch.webp",
			sha256: "53db3b0fab8fc922495008b1c2362fcd97c2e68d000f7002c7557fe815949654",
			bytes: 51976
		},
		{
			id: "planet",
			kind: "image",
			file: "pilot-seat-planet.webp",
			sha256: "934fff684063314c1938a8618ee613bb5b6d0cc6bd7e3046a43bbc6afe65c310",
			bytes: 9842
		},
		{
			id: "plant",
			kind: "image",
			file: "pilot-seat-plant.webp",
			sha256: "fcb8d2d36593600b7cd18c2ea11159248dc1eaabfb7cb471ef66ee8e797a4a7c",
			bytes: 17104
		},
		{
			id: "goggles",
			kind: "image",
			file: "pilot-seat-goggles.webp",
			sha256: "039693d42236077edb76041bcab04f1526ef3635bbc99c31b24aff2ab2c10e49",
			bytes: 20094
		},
		{
			id: "knitcat",
			kind: "image",
			file: "pilot-seat-knitcat.webp",
			sha256: "2fe2aac0bdd486cf241b0ad27ff0432ac3be9c8889f489771248f5cde07f4076",
			bytes: 31878
		}
	],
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
			id: "taskbar",
			type: "taskbar",
			display: "main",
			layer: "above-windows",
			frame: {
				anchor: "top-center",
				x: 0,
				y: 0,
				width: "auto",
				height: 32
			},
			style: {
				background: "{color.surface}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				text: "{color.text}"
			},
			props: {
				position: "top",
				height: 32,
				labels: !1,
				centered: !1,
				autoHide: !1,
				look: "bar",
				items: [
					"start",
					"search",
					"apps",
					"tray",
					"clock"
				]
			}
		},
		{
			id: "dock",
			type: "dock",
			display: "main",
			layer: "above-windows",
			frame: {
				anchor: "bottom-center",
				x: 0,
				y: -14,
				width: "auto",
				height: 58
			},
			style: {
				background: "{color.surface}",
				accent: "{color.accent}",
				radius: "{radius.md}"
			},
			props: {
				iconSize: 38,
				autoHide: !1,
				pinned: [],
				magnify: 125
			}
		},
		{
			id: "clock",
			type: "clock",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-left",
				x: 150,
				y: 56,
				width: 236,
				height: 120
			},
			style: {
				color: "#0b2026",
				font: "{typography.ui}"
			},
			props: {
				hour12: !1,
				showDate: !0,
				face: "lcd"
			}
		},
		{
			id: "cities",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-center",
				x: 0,
				y: 58,
				width: 264,
				height: 123
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "worldclock",
				look: "detailed",
				zones: [
					"Europe/Rome",
					"Asia/Tokyo",
					"America/New_York",
					"Australia/Sydney"
				]
			}
		},
		{
			id: "month",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-right",
				x: -150,
				y: 58,
				width: 140,
				height: 140
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "calendar",
				look: "small",
				weekStart: "monday"
			}
		},
		{
			id: "note",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-right",
				x: -302,
				y: 58,
				width: 140,
				height: 140
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "#a65f16",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "note",
				look: "small",
				text: "Autopilot on. Enjoy the view."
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
				width: 600,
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
				width: 600,
				results: 6,
				webSearch: !1
			}
		},
		{
			id: "start",
			type: "start",
			display: "main",
			layer: "above-windows",
			frame: {
				anchor: "bottom-center",
				x: 0,
				y: -64,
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
				y: 38,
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
					"power"
				],
				showMedia: !1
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
				y: 38,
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
			id: "pic-patch",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-right",
				x: -130,
				y: 176,
				width: 54,
				height: 55
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "picture",
				look: "small",
				asset: "patch",
				shape: "sticker",
				tilt: 8
			}
		},
		{
			id: "pic-planet",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "bottom-center",
				x: -65,
				y: -130,
				width: 120,
				height: 120
			},
			style: {
				background: "#8a5a24",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "picture",
				look: "small",
				asset: "planet",
				shape: "frame"
			}
		},
		{
			id: "pic-plant",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "bottom-center",
				x: 65,
				y: -130,
				width: 120,
				height: 120
			},
			style: {
				background: "#8a5a24",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "picture",
				look: "small",
				asset: "plant",
				shape: "frame"
			}
		},
		{
			id: "pic-goggles",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "bottom-center",
				x: -104,
				y: -228,
				width: 70,
				height: 40
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "picture",
				look: "small",
				asset: "goggles",
				shape: "sticker",
				tilt: -8
			}
		},
		{
			id: "pic-knitcat",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "bottom-center",
				x: 88,
				y: -241,
				width: 58,
				height: 79
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "picture",
				look: "small",
				asset: "knitcat",
				shape: "sticker"
			}
		}
	],
	motion: {
		panels: "glide",
		speed: "quick"
	}
}, de = {
	format: "crackedui.theme",
	schemaVersion: 10,
	metadata: {
		id: "pixel-night",
		name: "Pixel Night",
		description: "A pixel-art hillside town after dark. One amber line runs round the screen, the type is pixels, and the last train is always a little late.",
		version: "2.0.0",
		author: "QloudUI"
	},
	compatibility: {
		minimumAppVersion: "0.1.0",
		minimumRuntimeVersion: "0.1.0",
		platforms: ["windows", "macos"]
	},
	designTokens: {
		color: {
			accent: "#f5c95a",
			background: "#0f1630",
			surface: "#141c33",
			text: "#e9eefc"
		},
		typography: { ui: "pixel" },
		radius: { md: 6 }
	},
	assets: [
		{
			id: "wall",
			kind: "image",
			file: "pixel-night.jpg",
			sha256: "9b0d340987172024775e91951656e78297eeb71b0d0dd5513d623aa8a16be089",
			bytes: 106224
		},
		{
			id: "train",
			kind: "image",
			file: "pixel-night-train.webp",
			sha256: "1276c821e9416d1f0176fb74012c606c5fba3f636282f83839eee158e08419ce",
			bytes: 16526
		},
		{
			id: "moon",
			kind: "image",
			file: "pixel-night-moon.webp",
			sha256: "1e6271823f09ede24b09db160f1ee7cfe93195578c6b0a8385f2a8ad001cddac",
			bytes: 16678
		},
		{
			id: "cat",
			kind: "image",
			file: "pixel-night-cat.webp",
			sha256: "aaaf3b6d701b7439cf83cb423deb9467a399058a4341d169bbe5383de55423f8",
			bytes: 9868
		},
		{
			id: "can",
			kind: "image",
			file: "pixel-night-can.webp",
			sha256: "2be827e3c2cdb4e4577a22d4f0492ab011c29fa14c52b7e256a456fd237c09cd",
			bytes: 5314
		},
		{
			id: "lantern",
			kind: "image",
			file: "pixel-night-lantern.webp",
			sha256: "257745c80d24a0d8aa26bb37cd55046967a6677cd58630e0271a778a71f546a2",
			bytes: 14414
		},
		{
			id: "star",
			kind: "image",
			file: "pixel-night-star.webp",
			sha256: "fe8db016e72a91762e9192b9d6301b113d0753a42e3d9799ba77c65dbcb86d74",
			bytes: 14594
		}
	],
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
			id: "taskbar",
			type: "taskbar",
			display: "main",
			layer: "above-windows",
			frame: {
				anchor: "top-center",
				x: 0,
				y: 0,
				width: "auto",
				height: 34
			},
			style: {
				background: "{color.surface}",
				accent: "{color.accent}",
				text: "{color.text}",
				radius: "{radius.md}"
			},
			props: {
				position: "top",
				height: 34,
				labels: !1,
				centered: !1,
				autoHide: !1,
				look: "bar",
				items: [
					"start",
					"apps",
					"tray",
					"clock"
				]
			}
		},
		{
			id: "clock",
			type: "clock",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-center",
				x: 0,
				y: 74,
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
			id: "cities",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-right",
				x: -40,
				y: 196,
				width: 291,
				height: 136
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "worldclock",
				look: "detailed",
				zones: [
					"Europe/Rome",
					"Asia/Tokyo",
					"America/New_York",
					"Australia/Sydney"
				]
			}
		},
		{
			id: "month",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-left",
				x: 40,
				y: 74,
				width: 136,
				height: 136
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "calendar",
				look: "small",
				weekStart: "monday"
			}
		},
		{
			id: "note",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-left",
				x: 190,
				y: 74,
				width: 136,
				height: 136
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "note",
				look: "small",
				text: "The 23:10 is always late."
			}
		},
		{
			id: "dock",
			type: "dock",
			display: "main",
			layer: "above-windows",
			frame: {
				anchor: "bottom-center",
				x: 0,
				y: -14,
				width: "auto",
				height: 64
			},
			style: {
				background: "{color.surface}",
				accent: "{color.accent}",
				radius: "{radius.md}"
			},
			props: {
				iconSize: 40,
				autoHide: !1,
				pinned: [],
				magnify: 130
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
				width: 600,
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
				width: 600,
				results: 6,
				webSearch: !1
			}
		},
		{
			id: "start",
			type: "start",
			display: "main",
			layer: "above-windows",
			frame: {
				anchor: "bottom-center",
				x: 0,
				y: -64,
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
					"power"
				],
				showMedia: !1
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
				text: "{color.text}",
				radius: "{radius.md}"
			},
			props: { showCalendar: !0 }
		},
		{
			id: "pic-train",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-right",
				x: -40,
				y: 74,
				width: 104,
				height: 104
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "picture",
				look: "small",
				asset: "train",
				shape: "frame"
			}
		},
		{
			id: "pic-moon",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-right",
				x: -154,
				y: 74,
				width: 104,
				height: 104
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "picture",
				look: "small",
				asset: "moon",
				shape: "frame"
			}
		},
		{
			id: "pic-cat",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-left",
				x: 330,
				y: 86,
				width: 84,
				height: 58
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "picture",
				look: "small",
				asset: "cat",
				shape: "sticker",
				tilt: -6
			}
		},
		{
			id: "pic-can",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-right",
				x: -276,
				y: 150,
				width: 34,
				height: 60
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "picture",
				look: "small",
				asset: "can",
				shape: "sticker",
				tilt: 8
			}
		},
		{
			id: "pic-lantern",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-left",
				x: 44,
				y: 216,
				width: 46,
				height: 48
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "picture",
				look: "small",
				asset: "lantern",
				shape: "sticker"
			}
		},
		{
			id: "pic-star",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-left",
				x: 292,
				y: 176,
				width: 34,
				height: 34
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "picture",
				look: "small",
				asset: "star",
				shape: "sticker",
				tilt: 12
			}
		}
	],
	edge: {
		thickness: 3,
		color: "{color.accent}",
		radius: 10
	},
	motion: {
		panels: "glide",
		speed: "quick"
	}
}, fe = {
	format: "crackedui.theme",
	schemaVersion: 10,
	metadata: {
		id: "save-point",
		name: "Save Point",
		description: "A basement at night, with the old television still on. You have three lives left and a clock lit in screen green.",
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
			accent: "#2bd48f",
			background: "#050806",
			surface: "#0c1511",
			text: "#c4ffe2"
		},
		typography: { ui: "jetbrains" },
		radius: { md: 4 }
	},
	assets: [
		{
			id: "wall",
			kind: "image",
			file: "save-point.jpg",
			sha256: "010420b6fa8deddbbae2d6a71f88e3c01df81df2ef31b99e182286ffa212cb16",
			bytes: 97322
		},
		{
			id: "life",
			kind: "image",
			file: "save-point-life.webp",
			sha256: "a0d6786715d9b7d2294539d1ad95b9ddd22588040bd9fd4f3620cf2d6e46e390",
			bytes: 11480
		},
		{
			id: "key",
			kind: "image",
			file: "save-point-key.webp",
			sha256: "d4a98bde445ecdce3a4e48b8674a255edf862ec836f1b5e7b50255a074379cb5",
			bytes: 14540
		},
		{
			id: "potion",
			kind: "image",
			file: "save-point-potion.webp",
			sha256: "c3b73b3792844375b3e9cdcab7e64d1224b5c1cade3402386ad3f9903c1dacec",
			bytes: 10820
		},
		{
			id: "torch",
			kind: "image",
			file: "save-point-torch.webp",
			sha256: "b0dc0a3aef53d0cc824acc81b138dd9dcec88013f70edc3ab46bab5aaeb3d1d7",
			bytes: 11566
		},
		{
			id: "lamp",
			kind: "image",
			file: "save-point-lamp.webp",
			sha256: "6fdea003999da06094f4b28c3f6f493379eb0945bebccc9e5ff7404d7ff90c3e",
			bytes: 12576
		},
		{
			id: "stairs",
			kind: "image",
			file: "save-point-stairs.webp",
			sha256: "a7e010dd166e2982aba2bb68f0bb8b9dc8e34729297ff3ad9cb68b49d5bc5227",
			bytes: 7976
		}
	],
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
			id: "taskbar",
			type: "taskbar",
			display: "main",
			layer: "above-windows",
			frame: {
				anchor: "top-center",
				x: 0,
				y: 0,
				width: "auto",
				height: 32
			},
			style: {
				background: "{color.surface}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				text: "{color.text}"
			},
			props: {
				position: "top",
				height: 32,
				labels: !1,
				centered: !1,
				autoHide: !1,
				look: "bar",
				items: [
					"start",
					"search",
					"apps",
					"tray",
					"clock"
				]
			}
		},
		{
			id: "dock",
			type: "dock",
			display: "main",
			layer: "above-windows",
			frame: {
				anchor: "bottom-center",
				x: 0,
				y: -14,
				width: "auto",
				height: 58
			},
			style: {
				background: "{color.surface}",
				accent: "{color.accent}",
				radius: "{radius.md}"
			},
			props: {
				iconSize: 36,
				autoHide: !1,
				pinned: [],
				magnify: 125
			}
		},
		{
			id: "clock",
			type: "clock",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-left",
				x: 56,
				y: 58,
				width: 330,
				height: 120
			},
			style: {
				color: "#2bff9e",
				font: "{typography.ui}"
			},
			props: {
				hour12: !1,
				showDate: !0,
				face: "lcd"
			}
		},
		{
			id: "cities",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "bottom-left",
				x: 56,
				y: -96,
				width: 304,
				height: 142
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "worldclock",
				look: "detailed",
				zones: [
					"Europe/Rome",
					"Asia/Tokyo",
					"America/New_York",
					"Australia/Sydney"
				]
			}
		},
		{
			id: "month",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "bottom-left",
				x: 368,
				y: -96,
				width: 142,
				height: 142
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "calendar",
				look: "small",
				weekStart: "monday"
			}
		},
		{
			id: "note",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "bottom-left",
				x: 518,
				y: -96,
				width: 142,
				height: 142
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "#0f7a50",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "note",
				look: "small",
				text: "Game saved. You can go to bed now."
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
				width: 600,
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
				width: 600,
				results: 6,
				webSearch: !1
			}
		},
		{
			id: "start",
			type: "start",
			display: "main",
			layer: "above-windows",
			frame: {
				anchor: "bottom-center",
				x: 0,
				y: -64,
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
				y: 38,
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
					"power"
				],
				showMedia: !1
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
				y: 38,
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
			id: "pic-life-1",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-left",
				x: 60,
				y: 206,
				width: 36,
				height: 34
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "picture",
				look: "small",
				asset: "life",
				shape: "sticker"
			}
		},
		{
			id: "pic-life-2",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-left",
				x: 106,
				y: 206,
				width: 36,
				height: 34
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "picture",
				look: "small",
				asset: "life",
				shape: "sticker"
			}
		},
		{
			id: "pic-life-3",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-left",
				x: 152,
				y: 206,
				width: 36,
				height: 34
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "picture",
				look: "small",
				asset: "life",
				shape: "sticker"
			}
		},
		{
			id: "pic-key",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-left",
				x: 60,
				y: 264,
				width: 44,
				height: 48
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "picture",
				look: "small",
				asset: "key",
				shape: "sticker"
			}
		},
		{
			id: "pic-potion",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-left",
				x: 122,
				y: 264,
				width: 36,
				height: 51
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "picture",
				look: "small",
				asset: "potion",
				shape: "sticker"
			}
		},
		{
			id: "pic-torch",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-left",
				x: 176,
				y: 264,
				width: 46,
				height: 52
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "picture",
				look: "small",
				asset: "torch",
				shape: "sticker"
			}
		},
		{
			id: "pic-lamp",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-right",
				x: -56,
				y: 56,
				width: 132,
				height: 132
			},
			style: {
				background: "#2b4a3c",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "picture",
				look: "small",
				asset: "lamp",
				shape: "frame"
			}
		},
		{
			id: "pic-stairs",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-right",
				x: -198,
				y: 56,
				width: 132,
				height: 132
			},
			style: {
				background: "#2b4a3c",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "picture",
				look: "small",
				asset: "stairs",
				shape: "frame"
			}
		}
	],
	motion: {
		panels: "glide",
		speed: "quick"
	}
}, pe = {
	format: "crackedui.theme",
	schemaVersion: 10,
	metadata: {
		id: "seaside-stop",
		name: "Seaside Stop",
		description: "A tiny platform beside the sea, painted like a summer film. A white cat keeps your note company while the yellow train takes its time.",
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
			accent: "#1c6aa8",
			background: "#cfe8f7",
			surface: "#fdfaf0",
			text: "#17364f"
		},
		typography: { ui: "rounded" },
		radius: { md: 22 }
	},
	assets: [
		{
			id: "wall",
			kind: "image",
			file: "seaside-stop.jpg",
			sha256: "61514f5b67449a8879ee5a87be11754e03861eb9168b9f4f8778e5e43b3d01eb",
			bytes: 108498
		},
		{
			id: "seat",
			kind: "image",
			file: "seaside-stop-seat.webp",
			sha256: "e705d591918c7c06619cb2fa13ce4274a92da5fa5db9c20209363d7f75ec73d4",
			bytes: 23062
		},
		{
			id: "waves",
			kind: "image",
			file: "seaside-stop-waves.webp",
			sha256: "d076aed4b85621924ed004686fdf865888e9cea33382177ed0dd321b7f7120e3",
			bytes: 19220
		},
		{
			id: "hat",
			kind: "image",
			file: "seaside-stop-hat.webp",
			sha256: "716c045e228d5bddb811f86ed3b93e7731329989ba6b66da67ee7dea1ba3015f",
			bytes: 22342
		},
		{
			id: "cat",
			kind: "image",
			file: "seaside-stop-cat.webp",
			sha256: "40a3cbfd37bfec52cb417550e94dd715fd0ec5a1e2daac00e9e46fe3d7078829",
			bytes: 18908
		},
		{
			id: "shell",
			kind: "image",
			file: "seaside-stop-shell.webp",
			sha256: "c88383a8b4950702c9dd768fa36af823176989a5036cdb0ee0031b4ecb3f5c7f",
			bytes: 20788
		}
	],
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
			id: "taskbar",
			type: "taskbar",
			display: "main",
			layer: "above-windows",
			frame: {
				anchor: "top-center",
				x: 0,
				y: 0,
				width: "auto",
				height: 42
			},
			style: {
				background: "{color.surface}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				text: "{color.text}"
			},
			props: {
				position: "top",
				height: 42,
				labels: !1,
				centered: !1,
				autoHide: !1,
				look: "pills",
				items: [
					"start",
					"search",
					"apps",
					"tray",
					"clock"
				]
			}
		},
		{
			id: "dock",
			type: "dock",
			display: "main",
			layer: "above-windows",
			frame: {
				anchor: "bottom-center",
				x: 0,
				y: -14,
				width: "auto",
				height: 68
			},
			style: {
				background: "{color.surface}",
				accent: "{color.accent}",
				radius: "{radius.md}"
			},
			props: {
				iconSize: 44,
				autoHide: !1,
				pinned: [],
				magnify: 150
			}
		},
		{
			id: "clock",
			type: "clock",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-left",
				x: 64,
				y: 72,
				width: 260,
				height: 128
			},
			style: {
				color: "#ffffff",
				font: "{typography.ui}"
			},
			props: {
				hour12: !1,
				showDate: !0,
				face: "stacked"
			}
		},
		{
			id: "month",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "bottom-left",
				x: 64,
				y: -100,
				width: 148,
				height: 148
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "calendar",
				look: "small",
				weekStart: "monday"
			}
		},
		{
			id: "note",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "bottom-left",
				x: 224,
				y: -100,
				width: 148,
				height: 148
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "note",
				look: "small",
				text: "Next train: whenever. The sea is free."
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
				width: 600,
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
				width: 600,
				results: 6,
				webSearch: !1
			}
		},
		{
			id: "start",
			type: "start",
			display: "main",
			layer: "above-windows",
			frame: {
				anchor: "bottom-center",
				x: 0,
				y: -64,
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
					"power"
				],
				showMedia: !1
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
			id: "pic-seat",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-left",
				x: 352,
				y: 82,
				width: 140,
				height: 140
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "picture",
				look: "small",
				asset: "seat",
				shape: "frame",
				tilt: -4
			}
		},
		{
			id: "pic-waves",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-left",
				x: 504,
				y: 94,
				width: 128,
				height: 128
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "picture",
				look: "small",
				asset: "waves",
				shape: "frame",
				tilt: 3
			}
		},
		{
			id: "pic-hat",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-left",
				x: 448,
				y: 62,
				width: 84,
				height: 56
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "picture",
				look: "small",
				asset: "hat",
				shape: "sticker",
				tilt: 10
			}
		},
		{
			id: "pic-cat",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "bottom-left",
				x: 288,
				y: -236,
				width: 72,
				height: 132
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "picture",
				look: "small",
				asset: "cat",
				shape: "sticker"
			}
		},
		{
			id: "pic-shell",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "bottom-left",
				x: 16,
				y: -72,
				width: 58,
				height: 48
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "picture",
				look: "small",
				asset: "shell",
				shape: "sticker",
				tilt: -10
			}
		}
	],
	motion: {
		panels: "spring",
		speed: "normal"
	}
}, me = {
	format: "crackedui.theme",
	schemaVersion: 10,
	metadata: {
		id: "strawberry-milk",
		name: "Strawberry Milk",
		description: "A clay bunny guards a bottle of strawberry milk. Every part of the desktop is as round and pink as the two of them.",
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
			accent: "#b32d56",
			background: "#f6c6d2",
			surface: "#fff4f1",
			text: "#6b1f38"
		},
		typography: { ui: "poppins" },
		radius: { md: 28 }
	},
	assets: [
		{
			id: "wall",
			kind: "image",
			file: "strawberry-milk.jpg",
			sha256: "eefc0cc079aac83e620ae0adb32ce748f8205d055bb8946ec98a715c64827f05",
			bytes: 50531
		},
		{
			id: "heart",
			kind: "image",
			file: "strawberry-milk-heart.webp",
			sha256: "e31afbe32578d3f2c4322e13f8f8db060b39409fec483a14ee03fa81de6d2d34",
			bytes: 24904
		},
		{
			id: "bow",
			kind: "image",
			file: "strawberry-milk-bow.webp",
			sha256: "b848c90f46a363076cc9f148754b1e71ce7d77871dc934ddf074bf5998c5615b",
			bytes: 17126
		},
		{
			id: "bunny",
			kind: "image",
			file: "strawberry-milk-bunny.webp",
			sha256: "d708b634b4b1b18ce25f0e9191326feaacf51e1c870118a565f530cb55b3adba",
			bytes: 15432
		},
		{
			id: "cake",
			kind: "image",
			file: "strawberry-milk-cake.webp",
			sha256: "a19dc7583f594f969db6b95e0705e60a652479c96e2a1c9ec7450b399d329682",
			bytes: 5946
		},
		{
			id: "berry",
			kind: "image",
			file: "strawberry-milk-berry.webp",
			sha256: "83f5379ad9a1150112b176678b315179c213c3b3426bfd30e2d70bd8c2aa5b1e",
			bytes: 14518
		}
	],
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
			id: "taskbar",
			type: "taskbar",
			display: "main",
			layer: "above-windows",
			frame: {
				anchor: "top-center",
				x: 0,
				y: 0,
				width: "auto",
				height: 42
			},
			style: {
				background: "{color.surface}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				text: "{color.text}"
			},
			props: {
				position: "top",
				height: 42,
				labels: !1,
				centered: !1,
				autoHide: !1,
				look: "pills",
				items: [
					"start",
					"search",
					"apps",
					"tray",
					"clock"
				]
			}
		},
		{
			id: "dock",
			type: "dock",
			display: "main",
			layer: "above-windows",
			frame: {
				anchor: "bottom-center",
				x: 0,
				y: -14,
				width: "auto",
				height: 68
			},
			style: {
				background: "{color.surface}",
				accent: "{color.accent}",
				radius: "{radius.md}"
			},
			props: {
				iconSize: 44,
				autoHide: !1,
				pinned: [],
				magnify: 150
			}
		},
		{
			id: "clock",
			type: "clock",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-left",
				x: 72,
				y: 68,
				width: 250,
				height: 118
			},
			style: {
				color: "#8a2145",
				font: "{typography.ui}"
			},
			props: {
				hour12: !1,
				showDate: !0,
				face: "ring"
			}
		},
		{
			id: "month",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-left",
				x: 72,
				y: 250,
				width: 146,
				height: 146
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "calendar",
				look: "small",
				weekStart: "monday"
			}
		},
		{
			id: "cities",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "bottom-left",
				x: 72,
				y: -100,
				width: 304,
				height: 136
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "worldclock",
				look: "detailed",
				zones: [
					"Europe/Rome",
					"Asia/Tokyo",
					"America/New_York",
					"Australia/Sydney"
				]
			}
		},
		{
			id: "note",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-right",
				x: -64,
				y: 62,
				width: 148,
				height: 148
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "note",
				look: "small",
				text: "Drink the milk before it gets warm."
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
				width: 600,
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
				width: 600,
				results: 6,
				webSearch: !1
			}
		},
		{
			id: "start",
			type: "start",
			display: "main",
			layer: "above-windows",
			frame: {
				anchor: "bottom-center",
				x: 0,
				y: -64,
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
					"power"
				],
				showMedia: !1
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
			id: "pic-heart",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-left",
				x: 230,
				y: 250,
				width: 146,
				height: 146
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "picture",
				look: "small",
				asset: "heart",
				shape: "frame"
			}
		},
		{
			id: "pic-bow",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-left",
				x: 340,
				y: 230,
				width: 66,
				height: 50
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "picture",
				look: "small",
				asset: "bow",
				shape: "sticker",
				tilt: 12
			}
		},
		{
			id: "pic-bunny",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "bottom-left",
				x: 390,
				y: -100,
				width: 96,
				height: 104
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "picture",
				look: "small",
				asset: "bunny",
				shape: "sticker"
			}
		},
		{
			id: "pic-cake",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-right",
				x: -346,
				y: 70,
				width: 132,
				height: 132
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "picture",
				look: "small",
				asset: "cake",
				shape: "frame",
				tilt: -4
			}
		},
		{
			id: "pic-berry",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-right",
				x: -46,
				y: 186,
				width: 46,
				height: 53
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "picture",
				look: "small",
				asset: "berry",
				shape: "sticker",
				tilt: 12
			}
		}
	],
	motion: {
		panels: "spring",
		speed: "normal"
	}
}, he = {
	format: "crackedui.theme",
	schemaVersion: 10,
	metadata: {
		id: "tea-room",
		name: "Tea Room",
		description: "Morning light through a round window, and tea that is almost cool enough. The wall stays quiet on purpose.",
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
			accent: "#66803f",
			background: "#efe7da",
			surface: "#fdf9f1",
			text: "#40392e"
		},
		typography: { ui: "serif" },
		radius: { md: 12 }
	},
	assets: [
		{
			id: "wall",
			kind: "image",
			file: "tea-room.jpg",
			sha256: "6c868128115b5d3f7299333b7e0a943e462ba43e234561c62482f63b29e1ea9b",
			bytes: 94817
		},
		{
			id: "cat",
			kind: "image",
			file: "tea-room-cat.webp",
			sha256: "a2c6767363edb1ef2922fa50ff07696118b359517994208cc1ff416f2db41ee5",
			bytes: 41170
		},
		{
			id: "maple",
			kind: "image",
			file: "tea-room-maple.webp",
			sha256: "aef7df634594b49d5606d51340929a13f228b2731389904f0977f46877c827e1",
			bytes: 39740
		},
		{
			id: "sweet",
			kind: "image",
			file: "tea-room-sweet.webp",
			sha256: "feea1d9162295b6bd9625cc5f4f8e3c2b55c3e14cd833a15d353e5d400520514",
			bytes: 16382
		}
	],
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
			id: "taskbar",
			type: "taskbar",
			display: "main",
			layer: "above-windows",
			frame: {
				anchor: "top-center",
				x: 0,
				y: 0,
				width: "auto",
				height: 38
			},
			style: {
				background: "{color.surface}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				text: "{color.text}"
			},
			props: {
				position: "top",
				height: 38,
				labels: !1,
				centered: !1,
				autoHide: !1,
				look: "bar",
				items: [
					"start",
					"search",
					"apps",
					"tray",
					"clock"
				]
			}
		},
		{
			id: "dock",
			type: "dock",
			display: "main",
			layer: "above-windows",
			frame: {
				anchor: "bottom-center",
				x: 0,
				y: -14,
				width: "auto",
				height: 66
			},
			style: {
				background: "{color.surface}",
				accent: "{color.accent}",
				radius: "{radius.md}"
			},
			props: {
				iconSize: 42,
				autoHide: !1,
				pinned: [],
				magnify: 135
			}
		},
		{
			id: "clock",
			type: "clock",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-right",
				x: -404,
				y: 60,
				width: 240,
				height: 128
			},
			style: {
				color: "#4a4235",
				font: "{typography.ui}"
			},
			props: {
				hour12: !1,
				showDate: !0,
				face: "analog"
			}
		},
		{
			id: "month",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "bottom-right",
				x: -64,
				y: -100,
				width: 148,
				height: 148
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "calendar",
				look: "small",
				weekStart: "monday"
			}
		},
		{
			id: "note",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "bottom-right",
				x: -224,
				y: -100,
				width: 148,
				height: 148
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "note",
				look: "small",
				text: "The water is ready. Sit for a minute."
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
				width: 600,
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
				width: 600,
				results: 6,
				webSearch: !1
			}
		},
		{
			id: "start",
			type: "start",
			display: "main",
			layer: "above-windows",
			frame: {
				anchor: "bottom-center",
				x: 0,
				y: -64,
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
				y: 44,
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
					"power"
				],
				showMedia: !1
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
				y: 44,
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
			id: "pic-cat",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-right",
				x: -64,
				y: 62,
				width: 308,
				height: 150
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "picture",
				look: "small",
				asset: "cat",
				shape: "frame"
			}
		},
		{
			id: "pic-maple",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-right",
				x: -326,
				y: 168,
				width: 78,
				height: 74
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "picture",
				look: "small",
				asset: "maple",
				shape: "sticker",
				tilt: -8
			}
		},
		{
			id: "pic-sweet",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "bottom-right",
				x: -384,
				y: -100,
				width: 84,
				height: 58
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "picture",
				look: "small",
				asset: "sweet",
				shape: "sticker"
			}
		}
	],
	motion: {
		panels: "glide",
		speed: "normal"
	}
}, ge = {
	format: "crackedui.theme",
	schemaVersion: 10,
	metadata: {
		id: "two-ink-press",
		name: "Two-Ink Press",
		description: "Hot pink and blue, from a press that never lines up the same way twice. One of the swallows got off the paper.",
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
			accent: "#1b5fae",
			background: "#f6efe3",
			surface: "#fffaf0",
			text: "#1c3c82"
		},
		typography: { ui: "condensed" },
		radius: { md: 0 }
	},
	assets: [
		{
			id: "wall",
			kind: "image",
			file: "two-ink-press.jpg",
			sha256: "90ee8dba44d125c8336d5cb3838391ffbbbee4648d376c00e4f44097ea91d177",
			bytes: 137293
		},
		{
			id: "tulip",
			kind: "image",
			file: "two-ink-press-tulip.webp",
			sha256: "5b0abe7c1d9de3757599c6e333d8a3290eb8a66a7d3388af57f2f874073fa747",
			bytes: 28534
		},
		{
			id: "circles",
			kind: "image",
			file: "two-ink-press-circles.webp",
			sha256: "4a86e11134762ea03c020a8374956eb54b568736f3bd8acd67b745e4c661df5f",
			bytes: 34306
		},
		{
			id: "swallows",
			kind: "image",
			file: "two-ink-press-swallows.webp",
			sha256: "1ee03042152517c203759ede79300b51ccd61493216d38bad25baf620ff60142",
			bytes: 21924
		},
		{
			id: "hand",
			kind: "image",
			file: "two-ink-press-hand.webp",
			sha256: "0447d34bd23090646f0f2556726b0c3b132b74b94cea3e49ca14b1f4a001d329",
			bytes: 24892
		},
		{
			id: "swallow",
			kind: "image",
			file: "two-ink-press-swallow.webp",
			sha256: "955d531ca0f9e8d10a124b8d815d26d2ca72697542d7aff85fdcdaa7e463da81",
			bytes: 22136
		},
		{
			id: "eye",
			kind: "image",
			file: "two-ink-press-eye.webp",
			sha256: "f862dd83531986d6ba3e3998a8c59948967ce6adee436b481d3c49d7d8b779c9",
			bytes: 24662
		},
		{
			id: "star",
			kind: "image",
			file: "two-ink-press-star.webp",
			sha256: "cbe418c87919f0debd855090115ea40113efa293bab034ffe968ed7af8aeb7d3",
			bytes: 20948
		}
	],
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
			id: "taskbar",
			type: "taskbar",
			display: "main",
			layer: "above-windows",
			frame: {
				anchor: "top-center",
				x: 0,
				y: 0,
				width: "auto",
				height: 38
			},
			style: {
				background: "{color.surface}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				text: "{color.text}"
			},
			props: {
				position: "top",
				height: 38,
				labels: !1,
				centered: !1,
				autoHide: !1,
				look: "bar",
				items: [
					"start",
					"search",
					"apps",
					"tray",
					"clock"
				]
			}
		},
		{
			id: "dock",
			type: "dock",
			display: "main",
			layer: "above-windows",
			frame: {
				anchor: "bottom-center",
				x: 0,
				y: -14,
				width: "auto",
				height: 58
			},
			style: {
				background: "{color.surface}",
				accent: "{color.accent}",
				radius: "{radius.md}"
			},
			props: {
				iconSize: 38,
				autoHide: !1,
				pinned: [],
				magnify: 125
			}
		},
		{
			id: "clock",
			type: "clock",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-left",
				x: 64,
				y: 56,
				width: 300,
				height: 128
			},
			style: {
				color: "#1b5fae",
				font: "{typography.ui}"
			},
			props: {
				hour12: !1,
				showDate: !0,
				face: "stacked"
			}
		},
		{
			id: "note",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-left",
				x: 328,
				y: 216,
				width: 132,
				height: 132
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "#d01867",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "note",
				look: "small",
				text: "Two inks and no undo."
			}
		},
		{
			id: "month",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-left",
				x: 328,
				y: 348,
				width: 132,
				height: 132
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "calendar",
				look: "small",
				weekStart: "monday"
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
				width: 600,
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
				width: 600,
				results: 6,
				webSearch: !1
			}
		},
		{
			id: "start",
			type: "start",
			display: "main",
			layer: "above-windows",
			frame: {
				anchor: "bottom-center",
				x: 0,
				y: -64,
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
				y: 44,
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
					"power"
				],
				showMedia: !1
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
				y: 44,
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
			id: "pic-tulip",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-left",
				x: 64,
				y: 216,
				width: 132,
				height: 132
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "picture",
				look: "small",
				asset: "tulip",
				shape: "frame"
			}
		},
		{
			id: "pic-circles",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-left",
				x: 196,
				y: 216,
				width: 132,
				height: 132
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "picture",
				look: "small",
				asset: "circles",
				shape: "frame"
			}
		},
		{
			id: "pic-swallows",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-left",
				x: 64,
				y: 348,
				width: 132,
				height: 132
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "picture",
				look: "small",
				asset: "swallows",
				shape: "frame"
			}
		},
		{
			id: "pic-hand",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-left",
				x: 196,
				y: 348,
				width: 132,
				height: 132
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "picture",
				look: "small",
				asset: "hand",
				shape: "frame"
			}
		},
		{
			id: "pic-swallow",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-left",
				x: 408,
				y: 160,
				width: 104,
				height: 92
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "picture",
				look: "small",
				asset: "swallow",
				shape: "sticker",
				tilt: -6
			}
		},
		{
			id: "pic-eye",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-left",
				x: 64,
				y: 492,
				width: 104,
				height: 67
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "picture",
				look: "small",
				asset: "eye",
				shape: "sticker"
			}
		},
		{
			id: "pic-star",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-left",
				x: 186,
				y: 494,
				width: 62,
				height: 58
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "picture",
				look: "small",
				asset: "star",
				shape: "sticker",
				tilt: 10
			}
		}
	],
	motion: {
		panels: "glide",
		speed: "quick"
	}
}, _e = {
	format: "crackedui.theme",
	schemaVersion: 10,
	metadata: {
		id: "understory",
		name: "Understory",
		description: "The forest floor after rain, seen from a snail's height. The cards are moss green and your field notes come out in handwriting.",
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
			accent: "#dc9a44",
			background: "#0d180f",
			surface: "#18261a",
			text: "#f1f0dc"
		},
		typography: { ui: "rounded" },
		radius: { md: 24 }
	},
	assets: [
		{
			id: "wall",
			kind: "image",
			file: "understory.jpg",
			sha256: "a9e5f52b7d9d581cafc907e9af1445119599878b0205eafa8a88cac97f089261",
			bytes: 132524
		},
		{
			id: "gills",
			kind: "image",
			file: "understory-gills.webp",
			sha256: "04261373fca5e6f0f66f6e3568998bec3e34262f9604e6eceb99eb86998ee3ae",
			bytes: 22892
		},
		{
			id: "dew",
			kind: "image",
			file: "understory-dew.webp",
			sha256: "579dd45f5b22e00827f893aec3f860084d28135ff7f05725974aeac60f48e791",
			bytes: 32026
		},
		{
			id: "climber",
			kind: "image",
			file: "understory-climber.webp",
			sha256: "0e38a166bee2a41c7a206e3f38739a98f04058703672c02be2e906267afa7d2f",
			bytes: 38332
		},
		{
			id: "mushroom",
			kind: "image",
			file: "understory-mushroom.webp",
			sha256: "162fec3f0e950276bef017f68b9791249bfa3aa551bad3770d805857b1816cf4",
			bytes: 27678
		},
		{
			id: "acorn",
			kind: "image",
			file: "understory-acorn.webp",
			sha256: "6dc2fe58e1e0c5f7318a2bbb76648fc91964d8d3f0162338a284375dbc419423",
			bytes: 30516
		}
	],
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
			id: "taskbar",
			type: "taskbar",
			display: "main",
			layer: "above-windows",
			frame: {
				anchor: "top-center",
				x: 0,
				y: 0,
				width: "auto",
				height: 38
			},
			style: {
				background: "{color.surface}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				text: "{color.text}"
			},
			props: {
				position: "top",
				height: 38,
				labels: !1,
				centered: !1,
				autoHide: !1,
				look: "bar",
				items: [
					"start",
					"search",
					"apps",
					"tray",
					"clock"
				]
			}
		},
		{
			id: "dock",
			type: "dock",
			display: "main",
			layer: "above-windows",
			frame: {
				anchor: "bottom-center",
				x: 0,
				y: -14,
				width: "auto",
				height: 66
			},
			style: {
				background: "{color.surface}",
				accent: "{color.accent}",
				radius: "{radius.md}"
			},
			props: {
				iconSize: 42,
				autoHide: !1,
				pinned: [],
				magnify: 140
			}
		},
		{
			id: "clock",
			type: "clock",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-left",
				x: 64,
				y: 64,
				width: 260,
				height: 150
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
		},
		{
			id: "month",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "bottom-left",
				x: 64,
				y: -100,
				width: 180,
				height: 180
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "calendar",
				look: "small",
				weekStart: "monday"
			}
		},
		{
			id: "note",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "bottom-left",
				x: 256,
				y: -100,
				width: 180,
				height: 180
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "#8a5716",
				radius: "{radius.md}",
				font: "handwritten"
			},
			props: {
				kind: "note",
				look: "small",
				text: "Eleven mushrooms today, and still no signal."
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
				width: 600,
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
				width: 600,
				results: 6,
				webSearch: !1
			}
		},
		{
			id: "start",
			type: "start",
			display: "main",
			layer: "above-windows",
			frame: {
				anchor: "bottom-center",
				x: 0,
				y: -64,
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
				y: 44,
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
					"power"
				],
				showMedia: !1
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
				y: 44,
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
			id: "pic-gills",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-right",
				x: -64,
				y: 62,
				width: 150,
				height: 150
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "picture",
				look: "small",
				asset: "gills",
				shape: "frame"
			}
		},
		{
			id: "pic-dew",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-right",
				x: -226,
				y: 62,
				width: 150,
				height: 150
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "picture",
				look: "small",
				asset: "dew",
				shape: "frame"
			}
		},
		{
			id: "pic-climber",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-right",
				x: -388,
				y: 62,
				width: 150,
				height: 150
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "picture",
				look: "small",
				asset: "climber",
				shape: "frame"
			}
		},
		{
			id: "pic-mushroom",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "bottom-left",
				x: 376,
				y: -256,
				width: 84,
				height: 100
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "picture",
				look: "small",
				asset: "mushroom",
				shape: "sticker",
				tilt: 6
			}
		},
		{
			id: "pic-acorn",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "bottom-left",
				x: 412,
				y: -84,
				width: 50,
				height: 51
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "picture",
				look: "small",
				asset: "acorn",
				shape: "sticker",
				tilt: 14
			}
		}
	],
	motion: {
		panels: "glide",
		speed: "normal"
	}
}, ve = {
	format: "crackedui.theme",
	schemaVersion: 10,
	metadata: {
		id: "velvet-stage",
		name: "Velvet Stage",
		description: "The minute before the curtain goes up. Small pictures show what the audience never sees, and your ticket is already torn.",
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
			accent: "#d8ad62",
			background: "#140509",
			surface: "#22090e",
			text: "#f5e6cb"
		},
		typography: { ui: "display" },
		radius: { md: 12 }
	},
	assets: [
		{
			id: "wall",
			kind: "image",
			file: "velvet-stage.jpg",
			sha256: "d727ff12647dab596d8e2abb812c716473abe73a5ec219cf6f8c80a50576207f",
			bytes: 92085
		},
		{
			id: "glasses",
			kind: "image",
			file: "velvet-stage-glasses.webp",
			sha256: "b394f2a01696faba10522a619b96b24da27aae59cc9ce7220b725804a4f625e3",
			bytes: 16706
		},
		{
			id: "tassel",
			kind: "image",
			file: "velvet-stage-tassel.webp",
			sha256: "52e407294864d019439376291b0f205d5b023f3134a682b73fb1808649f22f3a",
			bytes: 24020
		},
		{
			id: "lamp",
			kind: "image",
			file: "velvet-stage-lamp.webp",
			sha256: "c8904adbcdfa3d550a18dfa1144828e4c304b42f8794993b9cb55c37a0131030",
			bytes: 7648
		},
		{
			id: "ticket",
			kind: "image",
			file: "velvet-stage-ticket.webp",
			sha256: "452dcc44df18cfb4e21444b9cb6e08e37305ded4c190c328d15ddab8dfb2ee87",
			bytes: 15448
		},
		{
			id: "rose",
			kind: "image",
			file: "velvet-stage-rose.webp",
			sha256: "06174e40e199bece2d72db2f7708a0c8230a82d23964d2145795341056d484e0",
			bytes: 15686
		},
		{
			id: "mask",
			kind: "image",
			file: "velvet-stage-mask.webp",
			sha256: "3e728b2673193cbf2dcb1ac29ed1b3d22574ec3eb8d5eecc1be1509472a502aa",
			bytes: 14466
		}
	],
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
			id: "taskbar",
			type: "taskbar",
			display: "main",
			layer: "above-windows",
			frame: {
				anchor: "top-center",
				x: 0,
				y: 0,
				width: "auto",
				height: 38
			},
			style: {
				background: "{color.surface}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				text: "{color.text}"
			},
			props: {
				position: "top",
				height: 38,
				labels: !1,
				centered: !1,
				autoHide: !1,
				look: "bar",
				items: [
					"start",
					"search",
					"apps",
					"tray",
					"clock"
				]
			}
		},
		{
			id: "dock",
			type: "dock",
			display: "main",
			layer: "above-windows",
			frame: {
				anchor: "bottom-center",
				x: 0,
				y: -14,
				width: "auto",
				height: 66
			},
			style: {
				background: "{color.surface}",
				accent: "{color.accent}",
				radius: "{radius.md}"
			},
			props: {
				iconSize: 42,
				autoHide: !1,
				pinned: [],
				magnify: 135
			}
		},
		{
			id: "clock",
			type: "clock",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-left",
				x: 64,
				y: 62,
				width: 250,
				height: 128
			},
			style: {
				color: "#e9cd94",
				font: "{typography.ui}"
			},
			props: {
				hour12: !1,
				showDate: !0,
				face: "stacked"
			}
		},
		{
			id: "month",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "bottom-left",
				x: 64,
				y: -100,
				width: 148,
				height: 148
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "calendar",
				look: "small",
				weekStart: "monday"
			}
		},
		{
			id: "note",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "bottom-left",
				x: 224,
				y: -100,
				width: 148,
				height: 148
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "#8f1c2a",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "note",
				look: "small",
				text: "Doors at eight. Phones off, please."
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
				width: 600,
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
				width: 600,
				results: 6,
				webSearch: !1
			}
		},
		{
			id: "start",
			type: "start",
			display: "main",
			layer: "above-windows",
			frame: {
				anchor: "bottom-center",
				x: 0,
				y: -64,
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
				y: 44,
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
					"power"
				],
				showMedia: !1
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
				y: 44,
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
			id: "pic-glasses",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-left",
				x: 64,
				y: 238,
				width: 156,
				height: 140
			},
			style: {
				background: "#7a5a2c",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "picture",
				look: "small",
				asset: "glasses",
				shape: "frame"
			}
		},
		{
			id: "pic-tassel",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-left",
				x: 232,
				y: 238,
				width: 108,
				height: 140
			},
			style: {
				background: "#7a5a2c",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "picture",
				look: "small",
				asset: "tassel",
				shape: "frame"
			}
		},
		{
			id: "pic-lamp",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-left",
				x: 352,
				y: 238,
				width: 108,
				height: 140
			},
			style: {
				background: "#7a5a2c",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "picture",
				look: "small",
				asset: "lamp",
				shape: "frame"
			}
		},
		{
			id: "pic-ticket",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-left",
				x: 372,
				y: 190,
				width: 132,
				height: 71
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "picture",
				look: "small",
				asset: "ticket",
				shape: "sticker",
				tilt: 8
			}
		},
		{
			id: "pic-rose",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-left",
				x: 440,
				y: 160,
				width: 64,
				height: 83
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "picture",
				look: "small",
				asset: "rose",
				shape: "sticker",
				tilt: 16
			}
		},
		{
			id: "pic-mask",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "bottom-left",
				x: 386,
				y: -100,
				width: 74,
				height: 107
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "picture",
				look: "small",
				asset: "mask",
				shape: "sticker",
				tilt: -4
			}
		}
	],
	motion: {
		panels: "glide",
		speed: "normal"
	}
}, ye = {
	format: "crackedui.theme",
	schemaVersion: 10,
	metadata: {
		id: "violet-station",
		name: "Violet Station",
		description: "A quiet lounge above a violet planet. Look out through three portholes, and try not to wake the robot asleep on your note.",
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
			accent: "#a98bff",
			background: "#150b33",
			surface: "#1f1445",
			text: "#ece6ff"
		},
		typography: { ui: "inter" },
		radius: { md: 20 }
	},
	assets: [
		{
			id: "wall",
			kind: "image",
			file: "violet-station.jpg",
			sha256: "5906373378307f3a9eacb201d3ea0df07dbe1585761c0b26d4e04665ac362023",
			bytes: 67645
		},
		{
			id: "rocket",
			kind: "image",
			file: "violet-station-rocket.webp",
			sha256: "80c1c24971db18eca0b323a064c3abf47fd65d91087510fced6b58a694e7737f",
			bytes: 14326
		},
		{
			id: "rings",
			kind: "image",
			file: "violet-station-rings.webp",
			sha256: "7d4b85019f2472f941a3536d7d5f76ebd3fa48c38165a1a8f41b287c9f21fc74",
			bytes: 12042
		},
		{
			id: "moonrise",
			kind: "image",
			file: "violet-station-moonrise.webp",
			sha256: "dcac7e0fac5831ff1b64e5a1ae233d8f72391d556bc2936a6b64177b3d32452f",
			bytes: 15770
		},
		{
			id: "nebula",
			kind: "image",
			file: "violet-station-nebula.webp",
			sha256: "042d96299ca4151c8b464667472506b5ed8574cfe6d4166bf7f6e06b3c2f0f6c",
			bytes: 14122
		},
		{
			id: "robot",
			kind: "image",
			file: "violet-station-robot.webp",
			sha256: "5a68c4e34ba20c1d4d29227c25a385607eeba6c77621015904b824bb01aa412d",
			bytes: 18174
		}
	],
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
			id: "taskbar",
			type: "taskbar",
			display: "main",
			layer: "above-windows",
			frame: {
				anchor: "top-center",
				x: 0,
				y: 0,
				width: "auto",
				height: 42
			},
			style: {
				background: "{color.surface}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				text: "{color.text}"
			},
			props: {
				position: "top",
				height: 42,
				labels: !1,
				centered: !1,
				autoHide: !1,
				look: "pills",
				items: [
					"start",
					"search",
					"apps",
					"tray",
					"clock"
				]
			}
		},
		{
			id: "dock",
			type: "dock",
			display: "main",
			layer: "above-windows",
			frame: {
				anchor: "bottom-center",
				x: 0,
				y: -14,
				width: "auto",
				height: 66
			},
			style: {
				background: "{color.surface}",
				accent: "{color.accent}",
				radius: "{radius.md}"
			},
			props: {
				iconSize: 42,
				autoHide: !1,
				pinned: [],
				magnify: 140
			}
		},
		{
			id: "clock",
			type: "clock",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-left",
				x: 64,
				y: 68,
				width: 240,
				height: 116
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
		},
		{
			id: "month",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-left",
				x: 330,
				y: 68,
				width: 148,
				height: 148
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "calendar",
				look: "small",
				weekStart: "monday"
			}
		},
		{
			id: "cities",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "bottom-left",
				x: 64,
				y: -100,
				width: 304,
				height: 142
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "worldclock",
				look: "detailed",
				zones: [
					"Europe/Rome",
					"Asia/Tokyo",
					"America/New_York",
					"Australia/Sydney"
				]
			}
		},
		{
			id: "note",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "bottom-left",
				x: 380,
				y: -100,
				width: 142,
				height: 142
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "#6546c9",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "note",
				look: "small",
				text: "Shift over. The planet can wait."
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
				width: 600,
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
				width: 600,
				results: 6,
				webSearch: !1
			}
		},
		{
			id: "start",
			type: "start",
			display: "main",
			layer: "above-windows",
			frame: {
				anchor: "bottom-center",
				x: 0,
				y: -64,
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
					"power"
				],
				showMedia: !1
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
			id: "pic-rocket",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-left",
				x: 466,
				y: 48,
				width: 46,
				height: 64
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "picture",
				look: "small",
				asset: "rocket",
				shape: "sticker",
				tilt: 18
			}
		},
		{
			id: "pic-rings",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-left",
				x: 64,
				y: 248,
				width: 152,
				height: 152
			},
			style: {
				background: "#b7a0f2",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "picture",
				look: "small",
				asset: "rings",
				shape: "round"
			}
		},
		{
			id: "pic-moonrise",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-left",
				x: 226,
				y: 246,
				width: 92,
				height: 92
			},
			style: {
				background: "#b7a0f2",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "picture",
				look: "small",
				asset: "moonrise",
				shape: "round"
			}
		},
		{
			id: "pic-nebula",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-left",
				x: 230,
				y: 342,
				width: 66,
				height: 66
			},
			style: {
				background: "#b7a0f2",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "picture",
				look: "small",
				asset: "nebula",
				shape: "round"
			}
		},
		{
			id: "pic-robot",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "bottom-left",
				x: 408,
				y: -232,
				width: 86,
				height: 109
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "picture",
				look: "small",
				asset: "robot",
				shape: "sticker"
			}
		}
	],
	motion: {
		panels: "glide",
		speed: "quick"
	}
};
// node_modules/zod/v4/core/util.js
function be(e) {
	let t = Object.values(e).filter((e) => typeof e == "number");
	return Object.entries(e).filter(([e, n]) => t.indexOf(+e) === -1).map(([e, t]) => t);
}
function xe(e, t = "|") {
	return e.map((e) => Ue(e)).join(t);
}
function Se(e, t) {
	return typeof t == "bigint" ? t.toString() : t;
}
var Ce = class {
	constructor(e) {
		this._getter = e, this._value = void 0;
	}
	get value() {
		let e = this._getter;
		return e !== void 0 && (this._value = e(), this._getter = void 0), this._value;
	}
};
function we(e) {
	return new Ce(e);
}
function Te(e) {
	return e == null;
}
function Ee(e) {
	let t = +!!e.startsWith("^"), n = e.endsWith("$") ? e.length - 1 : e.length;
	return e.slice(t, n);
}
function De(e, t) {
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
function Oe(e) {
	let t = Object.getOwnPropertyDescriptor(e, "shape");
	return t?.get ? t.get.raw : t?.value;
}
function v(e) {
	return Oe(e._zod.def) ?? e._zod.def.shape;
}
function ke(e, t, n) {
	Object.defineProperty(e, t, {
		get() {
			let e = n();
			return _(this, t, e), e;
		},
		enumerable: !0,
		configurable: !0
	});
}
function Ae(e, t, n) {
	t in e ? _(e, t, n) : e[t] = n;
}
function je(e, t, n, r) {
	let i = v(t);
	for (let a of n) {
		let n = Object.getOwnPropertyDescriptor(i, a);
		n.enumerable && (n.get ? ke(e, a, () => {
			let e = t._zod.def.shape[a];
			return r ? r(e, a) : e;
		}) : Ae(e, a, r ? r(n.value, a) : n.value));
	}
}
function Me(e, t) {
	for (let n of Reflect.ownKeys(t)) {
		let r = Object.getOwnPropertyDescriptor(t, n);
		r.enumerable && (r.get ? ke(e, n, () => t[n]) : Ae(e, n, r.value));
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
function Ne(e) {
	return JSON.stringify(e);
}
function Pe(e) {
	return e.toLowerCase().trim().replace(/[^\w\s-]/g, "").replace(/[\s_-]+/g, "-").replace(/^-+|-+$/g, "");
}
var Fe = "captureStackTrace" in Error ? Error.captureStackTrace : (...e) => {};
function Ie(e) {
	return typeof e == "object" && !!e && !Array.isArray(e);
}
var Le = /* @__PURE__*/ we(() => {
	if (T.jitless || typeof navigator < "u" && navigator?.userAgent?.includes("Cloudflare")) return !1;
	try {
		return Function(""), !0;
	} catch {
		return !1;
	}
});
function Re(e) {
	if (Ie(e) === !1) return !1;
	let t = e.constructor;
	if (t === void 0 || typeof t != "function") return !0;
	let n = t.prototype;
	return Ie(n) !== !1 && Object.prototype.hasOwnProperty.call(n, "isPrototypeOf") !== !1;
}
function ze(e) {
	return Re(e) ? { ...e } : Array.isArray(e) ? [...e] : e instanceof Map ? new Map(e) : e instanceof Set ? new Set(e) : e;
}
var Be = /* @__PURE__*/ new Set([
	"string",
	"number",
	"symbol"
]);
function Ve(e) {
	return e.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
function He(e, t, n) {
	let r = new e._zod.constr(t ?? e._zod.def);
	return (!t || n?.parent) && (r._zod.parent = e), r;
}
function b(e) {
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
function Ue(e) {
	return typeof e == "bigint" ? e.toString() + "n" : typeof e == "string" ? `"${e}"` : `${e}`;
}
function We(e) {
	return Object.keys(e).filter((t) => e[t]._zod.optin !== void 0 && e[t]._zod.optout === "optional");
}
var Ge = {
	safeint: [-(2 ** 53 - 1), 2 ** 53 - 1],
	int32: [-0x80000000, 0x7fffffff],
	uint32: [0, 0xffffffff],
	float32: [-34028234663852886e22, 34028234663852886e22],
	float64: [-Number.MAX_VALUE, Number.MAX_VALUE]
}, Ke = {
	int64: [/* @__PURE__*/ BigInt("-9223372036854775808"), /* @__PURE__*/ BigInt("9223372036854775807")],
	uint64: [/* @__PURE__*/ BigInt(0), /* @__PURE__*/ BigInt("18446744073709551615")]
};
function qe(e, t) {
	let n = e._zod.def, r = n.checks;
	if (r && r.length > 0) throw Error(".pick() cannot be used on object schemas containing refinements");
	let i = {};
	return je(i, e, Je(e, t)), He(e, y(n, {
		shape: i,
		checks: []
	}));
}
function Je(e, t) {
	let n = v(e), r = [];
	for (let e of Reflect.ownKeys(t)) {
		if (!Object.getOwnPropertyDescriptor(n, e)?.enumerable) throw Error(`Unrecognized key: "${String(e)}"`);
		t[e] && r.push(e);
	}
	return r;
}
function Ye(e, t) {
	let n = e._zod.def, r = n.checks;
	if (r && r.length > 0) throw Error(".omit() cannot be used on object schemas containing refinements");
	let i = new Set(Je(e, t)), a = {};
	return je(a, e, Reflect.ownKeys(v(e)).filter((e) => !i.has(e))), He(e, y(n, {
		shape: a,
		checks: []
	}));
}
function Xe(e, t) {
	if (!Re(t)) throw Error("Invalid input to extend: expected a plain object");
	let n = e._zod.def.checks;
	if (n && n.length > 0) {
		let n = v(e);
		for (let e of Reflect.ownKeys(t)) if (Object.getOwnPropertyDescriptor(n, e) !== void 0) throw Error("Cannot overwrite keys on object schemas containing refinements. Use `.safeExtend()` instead.");
	}
	return He(e, y(e._zod.def, { shape: Ze(e, t) }));
}
function Ze(e, t) {
	let n = {};
	return je(n, e, Reflect.ownKeys(v(e))), Me(n, t), n;
}
function Qe(e, t) {
	if (!Re(t)) throw Error("Invalid input to safeExtend: expected a plain object");
	return He(e, y(e._zod.def, { shape: Ze(e, t) }));
}
function $e(e, t) {
	if (!t?._zod?.def) throw Error("Invalid input to merge: expected an object schema. To merge a plain shape, use `.extend()`.");
	if (e._zod.def.checks?.length) throw Error(".merge() cannot be used on object schemas containing refinements. Use .safeExtend() instead.");
	let n = {};
	return je(n, e, Reflect.ownKeys(v(e))), je(n, t, Reflect.ownKeys(v(t))), He(e, y(e._zod.def, {
		shape: n,
		get catchall() {
			return t._zod.def.catchall;
		},
		checks: t._zod.def.checks ?? []
	}));
}
function et(e, t, n, r = "partial") {
	let i = t._zod.def.checks;
	if (i && i.length > 0) throw Error(`.${r}() cannot be used on object schemas containing refinements`);
	let a = n ? new Set(Je(t, n)) : void 0, o = {};
	return je(o, t, Reflect.ownKeys(v(t)), e && ((t, n) => a && !a.has(n) ? t : new e({
		type: "optional",
		innerType: t
	}))), He(t, y(t._zod.def, {
		shape: o,
		checks: []
	}));
}
function tt(e, t, n) {
	let r = n ? new Set(Je(t, n)) : void 0, i = {};
	return je(i, t, Reflect.ownKeys(v(t)), (t, n) => r && !r.has(n) ? t : new e({
		type: "nonoptional",
		innerType: t
	})), He(t, y(t._zod.def, { shape: i }));
}
function x(e, t = 0) {
	if (e.aborted === !0) return !0;
	for (let n = t; n < e.issues.length; n++) if (e.issues[n]?.continue !== !0) return !0;
	return !1;
}
function nt(e, t = 0) {
	if (e.aborted === !0) return !0;
	for (let n = t; n < e.issues.length; n++) if (e.issues[n]?.continue === !1) return !0;
	return !1;
}
function rt(e, t) {
	return t.map((t) => {
		var n;
		return (n = t).path ?? (n.path = []), t.path.unshift(e), t;
	});
}
function it(e) {
	return typeof e == "string" ? e : e?.message;
}
function at(e) {
	let t = [];
	for (let n of e ?? []) {
		let e = n._zod.def;
		if (!/_(length|size)$|_equals$/.test(e.check)) break;
		let r = e.maximum ?? e.length ?? e.size;
		r >= 0 && t.push([r, n]);
	}
	return t;
}
function ot(e, t, n) {
	var r;
	for (let i = t; i < e.length; i++) (r = e[i]).schema ?? (r.schema = n);
}
function st(e, t, n) {
	var r;
	let i = e.inst?._zod?.traits;
	i?.has("$ZodType") && (i.has("$ZodCheck") ? (r = e).schema ?? (r.schema = e.inst) : e.schema = e.inst);
	let a = e.schema === e.inst ? void 0 : e.schema?._zod.def?.error, o = e.message ? e.message : it(e.inst?._zod.def?.error?.(e)) ?? it(a?.(e)) ?? it(t?.error?.(e)) ?? it(n.customError?.(e)) ?? it(n.localeError?.(e)) ?? "Invalid input", s = {};
	for (let t of Object.keys(e)) t !== "inst" && t !== "schema" && t !== "continue" && t !== "input" && t !== "__proto__" && (s[t] = e[t]);
	return s.path ??= [], s.message = o, t?.reportInput && (s.input = e.input), s;
}
var ct = /[\uD800-\uDBFF]/;
function lt(e) {
	let t = e.length;
	if (!ct.test(e)) return t;
	let n = t;
	for (let r = 0; r < t - 1; r++) (e.charCodeAt(r) & 64512) == 55296 && (e.charCodeAt(r + 1) & 64512) == 56320 && (n--, r++);
	return n;
}
function ut(e) {
	return Array.isArray(e) ? "array" : typeof e == "string" ? "string" : "unknown";
}
function dt(e) {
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
function ft(...e) {
	let [t, n, r] = e;
	return typeof t == "string" ? {
		message: t,
		code: "custom",
		input: n,
		inst: r
	} : { ...t };
}
function pt(e, t) {
	for (let n in t) {
		let r = Object.getOwnPropertyDescriptor(t, n);
		r.get ? Object.defineProperty(e, n, {
			...r,
			enumerable: !1
		}) : gt(e, n, r.value);
	}
}
function S(e, t, n, r = !0) {
	return Object.defineProperty(e, t, {
		configurable: !0,
		writable: !0,
		enumerable: r,
		value: n
	}), n;
}
function mt(e, t, n) {
	return S(e, t, n, !1);
}
/* @__NO_SIDE_EFFECTS__ */
function ht(e, t) {
	for (let n in e) {
		let r = e[n];
		Object.defineProperty(t, n, {
			configurable: !0,
			enumerable: !0,
			get() {
				return S(this, n, r(this));
			},
			set(e) {
				S(this, n, e);
			}
		});
	}
	return t;
}
function gt(e, t, n) {
	Object.defineProperty(e, t, {
		configurable: !0,
		get() {
			return this == null ? n : S(this, t, n.bind(this));
		},
		set(e) {
			S(this, t, e);
		}
	});
}
function _t(e, t) {
	let n = Object.getPrototypeOf(e);
	return t in n ? void 0 : n;
}
var vt, yt = !1, bt = {
	configurable: !0,
	get() {
		yt = !0;
	}
};
function C(e, t, n) {
	let r = Object.getPrototypeOf(e._zod);
	t in r && vt !== e._zod ? vt = void 0 : (vt = e._zod, Object.defineProperty(r, t, {
		configurable: !0,
		get() {
			Object.defineProperty(this, t, bt);
			let e = yt;
			yt = !1;
			try {
				let r = n(this);
				return yt ? delete this[t] : Object.defineProperty(this, t, {
					configurable: !0,
					writable: !0,
					value: r
				}), yt ||= e, r;
			} catch (n) {
				throw delete this[t], yt ||= e, n;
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
function xt(e, t, n, r) {
	let i = _t(e, t);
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
var St = "~constantCatch";
function Ct(e) {
	let t = () => e;
	return t[St] = !0, t;
}
// node_modules/zod/v4/core/core.js
var wt, Tt = {
	value: void 0,
	enumerable: !1
}, Et = "captureStackTrace" in Error ? Error : null;
function Dt(e) {
	let t = Et;
	if (t) {
		let n = t.stackTraceLimit;
		if (typeof n == "number") {
			try {
				t.stackTraceLimit = 0;
			} catch {
				return Et = null, new e();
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
function w(e, t, n, r) {
	let i = {};
	function a(e) {
		this.def = e, this.constr = d, this.traits = /* @__PURE__ */ new Set();
	}
	a.prototype = i;
	let o = n, s = o && /* @__PURE__ */ new WeakSet();
	function c(n, r) {
		if (!n._zod) {
			Tt.value = new a(r);
			try {
				Object.defineProperty(n, "_zod", Tt);
			} finally {
				Tt.value = void 0;
			}
		} else if (n._zod.traits.has(e)) return;
		if (n._zod.traits.add(e), t(n, r), s) {
			let e = Object.getPrototypeOf(n), t = n._zod.constr.prototype, r = e;
			for (; r && r !== t;) r = Object.getPrototypeOf(r);
			let i = r ?? e;
			s.has(i) || (s.add(i), pt(i, o));
		}
		let i = d.prototype;
		for (let e in i) Object.prototype.hasOwnProperty.call(i, e) && (e in n || (n[e] = i[e].bind(n)));
	}
	let l = r?.Parent ?? Object;
	class u extends l {}
	Object.defineProperty(u, "name", { value: e });
	function d(e) {
		let t = r?.Parent ? Dt(u) : this;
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
var Ot = class extends Error {
	constructor() {
		super("Encountered Promise during synchronous parse. Use .parseAsync() instead.");
	}
}, kt = class extends Error {
	constructor(e) {
		super(`Encountered unidirectional transform during encode: ${e}`), this.name = "ZodEncodeError";
	}
};
(wt = globalThis).__zod_globalConfig ?? (wt.__zod_globalConfig = {});
var T = globalThis.__zod_globalConfig;
function E(e) {
	return e && Object.assign(T, e), T;
}
// node_modules/zod/v4/core/errors.js
function At() {
	let e = this._zod;
	return e.message ??= JSON.stringify(e.def, Se, 2), e.message;
}
function jt(e) {
	this._zod.message = e;
}
var Mt = {
	get: At,
	set: jt,
	enumerable: !0,
	configurable: !0
}, Nt = {
	value: void 0,
	enumerable: !1
}, Pt = /* @__PURE__ */ new WeakSet([Object.prototype, Error.prototype]), Ft = /* @__PURE__ */ w("$ZodError", (e, t) => {
	e.name = "$ZodError", Nt.value = t, Object.defineProperty(e, "issues", Nt), Nt.value = void 0, Object.defineProperty(e, "message", Mt);
	let n = Object.getPrototypeOf(e);
	Pt.has(n) || (Pt.add(n), Object.defineProperty(n, "toString", {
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
function It(e, t, n) {
	return Object.prototype.hasOwnProperty.call(e, t) || (t === "__proto__" ? Object.defineProperty(e, t, {
		value: n(),
		writable: !0,
		enumerable: !0,
		configurable: !0
	}) : e[t] = n()), e[t];
}
function Lt(e, t = (e) => e.message) {
	let n = {}, r = [];
	for (let i of e.issues) i.path.length > 0 ? It(n, i.path[0], () => []).push(t(i)) : r.push(t(i));
	return {
		formErrors: r,
		fieldErrors: n
	};
}
function Rt(e, t = (e) => e.message) {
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
function zt(e, t) {
	return {
		callee: t?.callee ?? e,
		Err: t?.Err
	};
}
var Bt = (e) => {
	let t = (n, r, i, a) => {
		let o = i ? {
			...i,
			async: !1
		} : { async: !1 }, s = n._zod.run({
			value: r,
			issues: []
		}, o);
		if (s instanceof Promise) throw new Ot();
		if (s.issues.length) {
			let n = new ((a?.Err) ?? e)(s.issues.map((e) => st(e, o, E())));
			throw Fe(n, a?.callee ?? t), n;
		}
		return s.value;
	};
	return t;
}, Vt = (e) => {
	let t = async (n, r, i, a) => {
		let o = i ? {
			...i,
			async: !0
		} : { async: !0 }, s = n._zod.run({
			value: r,
			issues: []
		}, o);
		if (s instanceof Promise && (s = await s), s.issues.length) {
			let n = new ((a?.Err) ?? e)(s.issues.map((e) => st(e, o, E())));
			throw Fe(n, a?.callee ?? t), n;
		}
		return s.value;
	};
	return t;
}, Ht = (e) => (t, n, r) => {
	let i = r ? {
		...r,
		async: !1
	} : { async: !1 }, a = t._zod.run({
		value: n,
		issues: []
	}, i);
	if (a instanceof Promise) throw new Ot();
	return a.issues.length ? Ut(e, a.issues, i) : {
		success: !0,
		data: a.value
	};
};
function Ut(e, t, n) {
	let r;
	return {
		success: !1,
		get error() {
			return r || (r = new e(t.map((e) => st(e, n, E()))), t = void 0, n = void 0), r;
		},
		set error(e) {
			r = e, t = void 0, n = void 0;
		}
	};
}
var Wt = (e) => async (t, n, r) => {
	let i = r ? {
		...r,
		async: !0
	} : { async: !0 }, a = t._zod.run({
		value: n,
		issues: []
	}, i);
	return a instanceof Promise && (a = await a), a.issues.length ? Ut(e, a.issues, i) : {
		success: !0,
		data: a.value
	};
}, Gt = /* @__PURE__ */ Symbol.for("zod.compile.invalid"), Kt = /* @__PURE__ */ Symbol.for("zod.compile.fallback"), qt = ((e, t, n) => {
	let r = e._zod.bag.validator;
	if (r !== void 0) {
		if (r(t) !== Gt) return !0;
		if (r.definite === !0 && n === void 0) return !1;
	}
	return Jt(e, t, n);
});
function Jt(e, t, n) {
	let r = n ? {
		...n,
		async: !1,
		abortEarly: !0
	} : {
		async: !1,
		abortEarly: !0
	}, i = e._zod.bag.fallbackRun, a;
	if (i ? (r[Kt] = !0, a = i({
		value: t,
		issues: []
	}, r)) : a = e._zod.run({
		value: t,
		issues: []
	}, r), a instanceof Promise) throw new Ot();
	return a.issues.length === 0;
}
var Yt = async (e, t, n) => {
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
}, Xt = (e) => {
	let t = Bt(e), n = (e, r, i, a) => {
		let o = i ? {
			...i,
			direction: "backward"
		} : { direction: "backward" };
		return t(e, r, o, zt(n, a));
	};
	return n;
}, Zt = (e) => {
	let t = Bt(e), n = (e, r, i, a) => t(e, r, i, zt(n, a));
	return n;
}, Qt = (e) => {
	let t = Vt(e), n = async (e, r, i, a) => {
		let o = i ? {
			...i,
			direction: "backward"
		} : { direction: "backward" };
		return await t(e, r, o, zt(n, a));
	};
	return n;
}, $t = (e) => {
	let t = Vt(e), n = async (e, r, i, a) => await t(e, r, i, zt(n, a));
	return n;
}, en = (e) => (t, n, r) => {
	let i = r ? {
		...r,
		direction: "backward"
	} : { direction: "backward" };
	return Ht(e)(t, n, i);
}, tn = (e) => (t, n, r) => Ht(e)(t, n, r), nn = (e) => async (t, n, r) => {
	let i = r ? {
		...r,
		direction: "backward"
	} : { direction: "backward" };
	return Wt(e)(t, n, i);
}, rn = (e) => async (t, n, r) => Wt(e)(t, n, r), an = /^[cC][0-9a-z]{6,}$/, on = /^[0-9a-z]+$/, sn = /^[0-7][0-9A-HJKMNP-TV-Za-hjkmnp-tv-z]{25}$/, cn = /^[0-9a-vA-V]{20}$/, ln = /^[A-Za-z0-9]{27}$/, un = /^[a-zA-Z0-9_-]{21}$/;
function dn(e) {
	return RegExp(`^[a-zA-Z0-9_-]{${e}}$`);
}
var fn = /^P(?:(\d+W)|(?!.*W)(?=\d|T\d)(\d+Y)?(\d+M)?(\d+D)?(T(?=\d)(\d+H)?(\d+M)?(\d+([.,]\d+)?S)?)?)$/, pn = /^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12})$/, mn = (e) => e ? RegExp(`^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-${e}[0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12})$`) : /^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$/, hn = /^(?:[A-Za-z0-9_'+\-]+\.)*[A-Za-z0-9_'+\-]*[A-Za-z0-9_+-]@(?:[A-Za-z0-9][A-Za-z0-9\-]*\.)+[A-Za-z]{2,}$/, gn = "^(?=[\\s\\S]*[\\p{Extended_Pictographic}\\p{Regional_Indicator}\\u20E3])[\\p{Extended_Pictographic}\\p{Emoji_Component}]+$";
function _n() {
	return new RegExp(gn, "u");
}
var vn = /^(?:(?:25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])\.){3}(?:25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])$/, yn = /^(([0-9a-fA-F]{1,4}:){7}[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,7}:|([0-9a-fA-F]{1,4}:){1,6}:[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,5}(:[0-9a-fA-F]{1,4}){1,2}|([0-9a-fA-F]{1,4}:){1,4}(:[0-9a-fA-F]{1,4}){1,3}|([0-9a-fA-F]{1,4}:){1,3}(:[0-9a-fA-F]{1,4}){1,4}|([0-9a-fA-F]{1,4}:){1,2}(:[0-9a-fA-F]{1,4}){1,5}|[0-9a-fA-F]{1,4}:((:[0-9a-fA-F]{1,4}){1,6})|:((:[0-9a-fA-F]{1,4}){1,7}|:))$/, bn = /^((25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])\.){3}(25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])\/([0-9]|[1-2][0-9]|3[0-2])$/, xn = /^(([0-9a-fA-F]{1,4}:){7}[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,7}:|([0-9a-fA-F]{1,4}:){1,6}:[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,5}(:[0-9a-fA-F]{1,4}){1,2}|([0-9a-fA-F]{1,4}:){1,4}(:[0-9a-fA-F]{1,4}){1,3}|([0-9a-fA-F]{1,4}:){1,3}(:[0-9a-fA-F]{1,4}){1,4}|([0-9a-fA-F]{1,4}:){1,2}(:[0-9a-fA-F]{1,4}){1,5}|[0-9a-fA-F]{1,4}:((:[0-9a-fA-F]{1,4}){1,6})|:((:[0-9a-fA-F]{1,4}){1,7}|:))\/(12[0-8]|1[01][0-9]|[1-9]?[0-9])$/, Sn = /^$|^(?:[0-9a-zA-Z+/]{4})*(?:(?:[0-9a-zA-Z+/]{2}==)|(?:[0-9a-zA-Z+/]{3}=))?$/, Cn = /^(?:[A-Za-z0-9_-]{4})*(?:[A-Za-z0-9_-]{2,3})?$/, wn = /^https?$/, Tn = /^\+[1-9]\d{6,14}$/, En = "(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))";
function Dn(e) {
	return RegExp(`^${e}$`);
}
var On = /*@__PURE__*/ Dn(En);
function kn(e) {
	let t = "(?:[01]\\d|2[0-3]):[0-5]\\d";
	return typeof e.precision == "number" ? e.precision === -1 ? `${t}` : e.precision === 0 ? `${t}:[0-5]\\d` : `${t}:[0-5]\\d\\.\\d{${e.precision}}` : e.seconds ? `${t}:[0-5]\\d(?:\\.\\d+)?` : `${t}(?::[0-5]\\d(?:\\.\\d+)?)?`;
}
function An(e) {
	return RegExp(`^${kn(e)}$`);
}
function jn(e) {
	let t = ["Z"];
	e.offset && t.push("([+-](?:[01]\\d|2[0-3]):[0-5]\\d)");
	let n = `${kn({
		precision: e.precision,
		seconds: !0
	})}(?:${t.join("|")})`, r = e.local ? `${n}|${kn({ precision: e.precision })}` : n;
	return RegExp(`^${En}T(?:${r})$`);
}
var Mn = /^[\s\S]{0,}$/, Nn = /^-?\d+$/, Pn = /^-?\d+(?:\.\d+)?$/, Fn = /^(?:true|false)$/i, In = /^[^A-Z]*$/, Ln = /^[^a-z]*$/, D = /*@__PURE__*/ w("$ZodCheck", (e, t) => {
	var n;
	e._zod ??= {}, e._zod.def = t, (n = e._zod).onattach ?? (n.onattach = []);
}), Rn = (e) => {
	let t = e.value;
	return !Te(t) && t.length !== void 0;
}, zn = {
	number: "number",
	bigint: "bigint",
	object: "date"
}, Bn = /*@__PURE__*/ w("$ZodCheckLessThan", (e, t) => {
	D.init(e, t);
	let n = zn[typeof t.value];
	e._zod.check = (r) => {
		(t.inclusive ? r.value <= t.value : r.value < t.value) || r.issues.push({
			origin: zn[typeof r.value] ?? n,
			code: "too_big",
			maximum: typeof t.value == "object" ? t.value.getTime() : t.value,
			input: r.value,
			inclusive: t.inclusive,
			inst: e,
			continue: !t.abort
		});
	};
}), Vn = /*@__PURE__*/ w("$ZodCheckGreaterThan", (e, t) => {
	D.init(e, t);
	let n = zn[typeof t.value];
	e._zod.check = (r) => {
		(t.inclusive ? r.value >= t.value : r.value > t.value) || r.issues.push({
			origin: zn[typeof r.value] ?? n,
			code: "too_small",
			minimum: typeof t.value == "object" ? t.value.getTime() : t.value,
			input: r.value,
			inclusive: t.inclusive,
			inst: e,
			continue: !t.abort
		});
	};
}), Hn = /*@__PURE__*/ w("$ZodCheckMultipleOf", (e, t) => {
	D.init(e, t), e._zod.check = (n) => {
		if (typeof n.value != typeof t.value) throw Error("Cannot mix number and bigint in multiple_of check.");
		(typeof n.value == "bigint" ? t.value !== BigInt(0) && n.value % t.value === BigInt(0) : De(n.value, t.value) === 0) || n.issues.push({
			origin: typeof n.value,
			code: "not_multiple_of",
			divisor: t.value,
			input: n.value,
			inst: e,
			continue: !t.abort
		});
	};
}), Un = /*@__PURE__*/ w("$ZodCheckNumberFormat", (e, t) => {
	D.init(e, t), t.format = t.format || "float64";
	let n = t.format?.includes("int"), r = n ? "int" : "number", [i, a] = Ge[t.format];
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
}), Wn = /*@__PURE__*/ w("$ZodCheckMaxLength", (e, t) => {
	var n;
	D.init(e, t), (n = e._zod.def).when ?? (n.when = Rn), e._zod.check = (n) => {
		let r = n.value, i = r.length;
		if ((typeof r == "string" && i > t.maximum ? lt(r) : i) <= t.maximum) return;
		let a = ut(r);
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
}), Gn = /*@__PURE__*/ w("$ZodCheckMinLength", (e, t) => {
	var n;
	D.init(e, t), (n = e._zod.def).when ?? (n.when = Rn), e._zod.check = (n) => {
		let r = n.value, i = r.length;
		if ((typeof r == "string" && i >= t.minimum && i < t.minimum * 2 ? lt(r) : i) >= t.minimum) return;
		let a = ut(r);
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
}), Kn = /*@__PURE__*/ w("$ZodCheckLengthEquals", (e, t) => {
	var n;
	D.init(e, t), (n = e._zod.def).when ?? (n.when = Rn), e._zod.check = (n) => {
		let r = n.value, i = r.length, a = typeof r == "string" && i >= t.length && i <= t.length * 2 ? lt(r) : i;
		if (a === t.length) return;
		let o = ut(r), s = a > t.length;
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
}), qn = /*@__PURE__*/ w("$ZodCheckStringFormat", (e, t) => {
	var n, r;
	D.init(e, t), t.pattern ? (n = e._zod).check ?? (n.check = (n) => {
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
}), Jn = /*@__PURE__*/ w("$ZodCheckRegex", (e, t) => {
	qn.init(e, t), e._zod.check = (n) => {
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
}), Yn = /*@__PURE__*/ w("$ZodCheckLowerCase", (e, t) => {
	t.pattern ??= In, qn.init(e, t);
}), Xn = /*@__PURE__*/ w("$ZodCheckUpperCase", (e, t) => {
	t.pattern ??= Ln, qn.init(e, t);
}), Zn = /*@__PURE__*/ w("$ZodCheckIncludes", (e, t) => {
	D.init(e, t);
	let n = Ve(t.includes);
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
}), Qn = /*@__PURE__*/ w("$ZodCheckStartsWith", (e, t) => {
	D.init(e, t);
	let n = RegExp(`^${Ve(t.prefix)}.*`);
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
}), $n = /*@__PURE__*/ w("$ZodCheckEndsWith", (e, t) => {
	D.init(e, t);
	let n = RegExp(`.*${Ve(t.suffix)}$`);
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
}), er = /*@__PURE__*/ w("$ZodCheckOverwrite", (e, t) => {
	D.init(e, t), e._zod.check = (e) => {
		e.value = t.tx(e.value);
	};
}), tr = class {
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
}, nr = {
	major: 4,
	minor: 6,
	patch: 7
}, O = /*@__PURE__*/ w("$ZodType", (e, t) => {
	var n;
	e ??= {}, e._zod.def = t, e._zod.bag = e._zod.bag || {}, e._zod.version = nr;
	let r = e._zod.def.checks, i = e._zod.traits.has("$ZodCheck") ? [e, ...r ?? []] : r?.length ? [...r] : [];
	for (let t of i) for (let n of t._zod.onattach) n(e);
	if (i.length === 0) (n = e._zod).deferred ?? (n.deferred = []), e._zod.deferred?.push(() => {
		e._zod.run = e._zod.parse;
	});
	else {
		let t = (t, n, r) => {
			if (t.memo) return t;
			let i = x(t), a;
			for (let o of n) {
				if (o._zod.def.when) {
					if (nt(t) || !o._zod.def.when(t)) continue;
				} else if (i) continue;
				let n = t.issues.length, s = o._zod.check(t);
				if (s instanceof Promise && r?.async === !1) throw new Ot();
				if (a || s instanceof Promise) a = (a ?? Promise.resolve()).then(async () => {
					await s, t.issues.length !== n && (ot(t.issues, n, e), i ||= x(t, n));
				});
				else {
					if (t.issues.length === n) continue;
					ot(t.issues, n, e), i ||= x(t, n);
				}
			}
			return a ? a.then(() => t) : t;
		}, n = (n, r, a) => {
			if (x(n)) return n.aborted = !0, n;
			let o = t(r, i, a);
			if (o instanceof Promise) {
				if (a.async === !1) throw new Ot();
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
				if (a.async === !1) throw new Ot();
				return o.then((e) => t(e, i, a));
			}
			return t(o, i, a);
		};
	}
}, {
	get "~standard"() {
		return mt(this, "~standard", ar(this));
	},
	set "~standard"(e) {
		S(this, "~standard", e);
	}
}), rr = (e, t) => e.issues.length ? { issues: e.issues.map((e) => st(e, t, E())) } : { value: e.value };
async function ir(e, t) {
	let n = { async: !0 };
	return rr(await e._zod.run({
		value: t,
		issues: []
	}, n), n);
}
function ar(e) {
	return {
		validate: (t) => {
			let n = { async: !1 };
			try {
				let r = e._zod.run({
					value: t,
					issues: []
				}, n);
				if (!(r instanceof Promise)) return rr(r, n);
			} catch {}
			return ir(e, t);
		},
		vendor: "zod",
		version: 1
	};
}
var or = /*@__PURE__*/ w("$ZodString", (e, t) => {
	O.init(e, t), e._zod.pattern = t.pattern ?? Mn, e._zod.parse = (n, r) => {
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
}), k = /*@__PURE__*/ w("$ZodStringFormat", (e, t) => {
	qn.init(e, t), or.init(e, t);
}), sr = /*@__PURE__*/ w("$ZodGUID", (e, t) => {
	t.pattern ??= pn, k.init(e, t);
}), cr = /*@__PURE__*/ w("$ZodUUID", (e, t) => {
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
		t.pattern ??= mn(e);
	} else t.pattern ??= mn();
	k.init(e, t);
}), lr = /*@__PURE__*/ w("$ZodEmail", (e, t) => {
	t.pattern ??= hn, k.init(e, t);
});
function ur(e) {
	try {
		return typeof URL < "u" && typeof URL.canParse == "function" ? URL.canParse(e) : (new URL(e), !0);
	} catch {
		return !1;
	}
}
function dr(e, t) {
	return !("normalize" in t) && !("hostname" in t) && !("protocol" in t) ? ur(e) || 2 : fr(e, t);
}
function fr(e, t) {
	if (!t.normalize && t.protocol?.source === wn.source && !/^https?:\/\//i.test(e)) return 1;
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
var pr = /[\t\n\r]/g;
function mr(e) {
	return e.replace(pr, "");
}
function hr(e, t) {
	return t.lastIndex = 0, t.test(e.hostname);
}
function gr(e, t) {
	return t.lastIndex = 0, t.test(e.protocol.endsWith(":") ? e.protocol.slice(0, -1) : e.protocol);
}
var _r = /*@__PURE__*/ w("$ZodURL", (e, t) => {
	k.init(e, t), e._zod.check = (n) => {
		try {
			let r = n.value.trim(), i = dr(r, t);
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
				n.value = mr(r);
				return;
			}
			t.hostname && !hr(i, t.hostname) && n.issues.push({
				code: "invalid_format",
				format: "url",
				note: "Invalid hostname",
				pattern: t.hostname.source,
				input: n.value,
				inst: e,
				continue: !t.abort
			}), t.protocol && !gr(i, t.protocol) && n.issues.push({
				code: "invalid_format",
				format: "url",
				note: "Invalid protocol",
				pattern: t.protocol.source,
				input: n.value,
				inst: e,
				continue: !t.abort
			}), n.value = t.normalize ? i.href : mr(r);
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
}), vr = /*@__PURE__*/ w("$ZodEmoji", (e, t) => {
	t.pattern ??= _n(), k.init(e, t);
}), yr = /*@__PURE__*/ w("$ZodNanoID", (e, t) => {
	if (t.length !== void 0 && (!Number.isInteger(t.length) || t.length < 1)) throw Error(`Invalid nanoid length: ${t.length}`);
	t.pattern ??= t.length === void 0 ? un : dn(t.length), k.init(e, t);
}), br = /*@__PURE__*/ w("$ZodCUID", (e, t) => {
	t.pattern ??= an, k.init(e, t);
}), xr = /*@__PURE__*/ w("$ZodCUID2", (e, t) => {
	t.pattern ??= on, k.init(e, t);
}), Sr = /*@__PURE__*/ w("$ZodULID", (e, t) => {
	t.pattern ??= sn, k.init(e, t);
}), Cr = /*@__PURE__*/ w("$ZodXID", (e, t) => {
	t.pattern ??= cn, k.init(e, t);
}), wr = /*@__PURE__*/ w("$ZodKSUID", (e, t) => {
	t.pattern ??= ln, k.init(e, t);
}), Tr = /*@__PURE__*/ w("$ZodISODateTime", (e, t) => {
	t.pattern ??= jn(t), k.init(e, t);
}), Er = /*@__PURE__*/ w("$ZodISODate", (e, t) => {
	t.pattern ??= On, k.init(e, t);
}), Dr = /*@__PURE__*/ w("$ZodISOTime", (e, t) => {
	t.pattern ??= An(t), k.init(e, t);
}), Or = /*@__PURE__*/ w("$ZodISODuration", (e, t) => {
	t.pattern ??= fn, k.init(e, t);
}), kr = /*@__PURE__*/ w("$ZodIPv4", (e, t) => {
	t.pattern ??= vn, k.init(e, t);
}), Ar = /^[0-9a-fA-F:.]+$/;
function jr(e) {
	return Ar.test(e) ? ur(`http://[${e}]`) : !1;
}
var Mr = /*@__PURE__*/ w("$ZodIPv6", (e, t) => {
	t.pattern ??= yn, k.init(e, t), e._zod.check = (n) => {
		jr(n.value) || n.issues.push({
			code: "invalid_format",
			format: "ipv6",
			input: n.value,
			inst: e,
			continue: !t.abort
		});
	};
}), Nr = /*@__PURE__*/ w("$ZodCIDRv4", (e, t) => {
	t.pattern ??= bn, k.init(e, t);
});
function Pr(e) {
	let t = e.split("/");
	if (t.length !== 2) return !1;
	let [n, r] = t;
	if (!r) return !1;
	let i = Number(r);
	return `${i}` !== r || i < 0 || i > 128 ? !1 : jr(n);
}
var Fr = /*@__PURE__*/ w("$ZodCIDRv6", (e, t) => {
	t.pattern ??= xn, k.init(e, t), e._zod.check = (n) => {
		Pr(n.value) || n.issues.push({
			code: "invalid_format",
			format: "cidrv6",
			input: n.value,
			inst: e,
			continue: !t.abort
		});
	};
});
function Ir(e) {
	if (e === "") return !0;
	if (/\s/.test(e) || e.length % 4 != 0) return !1;
	try {
		return atob(e), !0;
	} catch {
		return !1;
	}
}
var Lr = /^[0-9a-zA-Z+/]*={0,2}$/, Rr = /*@__PURE__*/ w("$ZodBase64", (e, t) => {
	t.pattern ??= Lr, k.init(e, t), e._zod.check = (n) => {
		Ir(n.value) || n.issues.push({
			code: "invalid_format",
			format: "base64",
			input: n.value,
			inst: e,
			continue: !t.abort
		});
	};
}), zr = /^[A-Za-z0-9_-]*$/;
function Br(e) {
	if (!zr.test(e)) return !1;
	let t = e.replace(/[-_]/g, (e) => e === "-" ? "+" : "/");
	return Ir(t.padEnd(Math.ceil(t.length / 4) * 4, "="));
}
var Vr = /*@__PURE__*/ w("$ZodBase64URL", (e, t) => {
	t.pattern ??= zr, k.init(e, t), e._zod.check = (n) => {
		Br(n.value) || n.issues.push({
			code: "invalid_format",
			format: "base64url",
			input: n.value,
			inst: e,
			continue: !t.abort
		});
	};
}), Hr = /*@__PURE__*/ w("$ZodE164", (e, t) => {
	t.pattern ??= Tn, k.init(e, t);
});
function Ur(e, t = null) {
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
var Wr = /*@__PURE__*/ w("$ZodJWT", (e, t) => {
	k.init(e, t), e._zod.check = (n) => {
		Ur(n.value, t.alg) || n.issues.push({
			code: "invalid_format",
			format: "jwt",
			input: n.value,
			inst: e,
			continue: !t.abort
		});
	};
}), Gr = /*@__PURE__*/ w("$ZodNumber", (e, t) => {
	O.init(e, t), e._zod.pattern = Pn, e._zod.parse = (n, r) => {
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
}), Kr = /*@__PURE__*/ w("$ZodNumberFormat", (e, t) => {
	Un.init(e, t), Gr.init(e, t);
}), qr = /*@__PURE__*/ w("$ZodBoolean", (e, t) => {
	O.init(e, t), e._zod.pattern = Fn, e._zod.parse = (n, r) => {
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
}), Jr = /*@__PURE__*/ w("$ZodUnknown", (e, t) => {
	O.init(e, t), e._zod.parse = (e) => e;
}), Yr = /*@__PURE__*/ w("$ZodNever", (e, t) => {
	O.init(e, t), e._zod.parse = (t, n) => (t.issues.push({
		expected: "never",
		code: "invalid_type",
		input: t.value,
		inst: e
	}), t);
});
function Xr(e, t) {
	let n = at(e._zod.def.checks);
	if (!n.length) return;
	let r = Math.min(...n.map((e) => e[0])), i = e._zod.parse;
	e._zod.parse = (n, a) => {
		let o = t(n.value);
		if (o > r && !a?.skipChecks && a?.direction !== "backward") {
			for (let [t, r] of at(e._zod.def.checks)) if (o > t && r._zod.def.when(n)) {
				let t = n.issues.length;
				return r._zod.check(n), n.issues[t].continue = !1, ot(n.issues, t, e), n;
			}
		}
		return i(n, a);
	};
}
var Zr = (e) => Array.isArray(e) ? e.length : -1;
function Qr(e, t, n) {
	e.issues.length && t.issues.push(...rt(n, e.issues)), t.value[n] = e.value;
}
var $r = /*@__PURE__*/ w("$ZodArray", (e, t) => {
	O.init(e, t);
	let n = T.memoizer;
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
			if (c instanceof Promise) o.push(c.then((t) => Qr(t, r, e)));
			else if (Qr(c, r, e), s && c.issues.length !== 0 && x(c)) break;
		}
		return o.length ? Promise.all(o).then(() => r) : r;
	}, Xr(e, Zr);
});
function ei(e, t, n, r, i, a) {
	let o = n in r, s = a === "optional";
	if (o || !s || i !== "optional") {
		if (e.issues.length) {
			if (i !== void 0 && s && !o) return;
			t.issues.push(...rt(n, e.issues));
		}
		!o && i === void 0 ? e.issues.length || t.issues.push({
			code: "invalid_type",
			expected: "nonoptional",
			input: void 0,
			path: [n]
		}) : e.value === void 0 ? (o || i === "defaulted" && !s) && (t.value[n] = void 0) : t.value[n] = e.value;
	}
}
var ti = [];
function ni(e) {
	let t = Object.keys(e.shape), n = Object.getOwnPropertySymbols(e.shape), r = n.length ? n : ti, i = r.length ? [...t, ...r] : t;
	for (let t of i) if (!e.shape?.[t]?._zod?.traits?.has("$ZodType")) throw Error(`Invalid element at key "${String(t)}": expected a Zod schema`);
	let a = We(e.shape);
	return {
		...e,
		allKeys: i,
		symbolKeys: r,
		keySet: new Set(t),
		numKeys: t.length,
		optionalKeys: new Set(a)
	};
}
function ri(e, t, n, r, i, a, o) {
	let s = [], c = i.keySet, l = i.catchall._zod, u = l.def.type, d = l.optin, f = l.optout, p = 0;
	for (let i in t) {
		if (o && n.issues.length !== p) {
			if (x(n, p)) break;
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
		a instanceof Promise ? e.push(a.then((e) => ei(e, n, i, t, d, f))) : ei(a, n, i, t, d, f);
	}
	return s.length && n.issues.push({
		code: "unrecognized_keys",
		keys: s,
		input: t,
		inst: a,
		continue: !0
	}), e.length ? Promise.all(e).then(() => n) : n;
}
var ii = /*@__PURE__*/ w("$ZodObject", (e, t) => {
	O.init(e, t);
	let n = Object.getOwnPropertyDescriptor(t, "shape"), r = n?.get ? n.get.raw : t.shape ?? {};
	if (r) {
		let e = () => {
			let n = { ...r };
			return Object.defineProperty(t, "shape", { value: n }), e.raw = n, n;
		};
		e.raw = r, Object.defineProperty(t, "shape", { get: e });
	}
	let i = we(() => ni(t));
	C(e, "propValues", (e) => {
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
	let a = Ie, o = t.catchall, s, c = T.memoizer;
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
				if (x(t, f)) break;
				f = t.issues.length;
			}
			if (e === "__proto__") continue;
			let i = u[e], a = i._zod.optin, o = i._zod.optout, s = i._zod.run({
				value: r[e],
				issues: []
			}, n);
			s instanceof Promise ? l.push(s.then((n) => ei(n, t, e, r, a, o))) : ei(s, t, e, r, a, o);
		}
		return o ? ri(l, r, t, n, i.value, e, d === !0) : l.length ? Promise.all(l).then(() => t) : t;
	};
}), ai = /*@__PURE__*/ w("$ZodObjectJIT", (e, t) => {
	ii.init(e, t);
	let n = e._zod.parse, r = we(() => ni(t)), i = T.memoizer, a = (t) => {
		let n = r.value, a = n.symbolKeys, o = new tr(["payload", "ctx"], {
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
			let n = l[e], r = typeof e == "symbol" ? `syms[${a.indexOf(e)}]` : Ne(e), i = `${r} in input`, u = t[e], d = u?._zod?.optin, f = d !== void 0, p = u?._zod?.optout === "optional";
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
	}, o, s = Ie, c = !T.jitless, l = c && Le.value, u = t.catchall, d;
	e._zod.parse = (i, f) => {
		d ??= r.value;
		let p = i.value;
		return s(p) ? c && l && f?.async === !1 && f.jitless !== !0 ? (o ||= a(t.shape), i = o(i, f), u ? ri([], p, i, f, d, e, f?.abortEarly === !0) : i) : n(i, f) : (i.issues.push({
			expected: "object",
			code: "invalid_type",
			input: p,
			inst: e
		}), i);
	};
});
function oi(e, t, n, r) {
	for (let n of e) if (n.issues.length === 0) return t.value = n.value, t;
	let i = e.filter((e) => !x(e));
	return i.length === 1 ? (t.value = i[0].value, i[0]) : (t.issues.push({
		code: "invalid_union",
		input: t.value,
		inst: n,
		errors: e.map((e) => e.issues.map((e) => st(e, r, E())))
	}), t);
}
var si = /*@__PURE__*/ w("$ZodUnion", (e, t) => {
	O.init(e, t), C(e, "optin", (e) => e.def.options.some((e) => e._zod.optin === "defaulted") ? "defaulted" : e.def.options.some((e) => e._zod.optin !== void 0) ? "optional" : void 0), C(e, "optout", (e) => e.def.options.some((e) => e._zod.optout === "optional") ? "optional" : void 0), C(e, "values", (e) => {
		if (e.def.options.every((e) => e._zod.values)) return new Set(e.def.options.flatMap((e) => Array.from(e._zod.values)));
	}), C(e, "pattern", (e) => {
		if (e.def.options.every((e) => e._zod.pattern)) {
			let t = e.def.options.map((e) => e._zod.pattern);
			return RegExp(`^(${t.map((e) => Ee(e.source)).join("|")})$`);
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
		return a ? Promise.all(o).then((t) => oi(t, r, e, i)) : oi(o, r, e, i);
	};
});
function ci(e) {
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
var li = /*@__PURE__*/ w("$ZodDiscriminatedUnion", (e, t) => {
	t.inclusive = !1, si.init(e, t);
	let n = e._zod.parse;
	C(e, "propValues", (e) => {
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
		let r = Oe(e._zod.def);
		if (r && !Object.prototype.hasOwnProperty.call(r, t.discriminator)) throw Error(`Invalid discriminated union option at index "${n}"`);
	});
	let r = we(() => ci(t));
	e._zod.parse = (i, a) => {
		let o = i.value;
		if (!Ie(o)) return i.issues.push({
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
}), ui = /*@__PURE__*/ w("$ZodIntersection", (e, t) => {
	O.init(e, t), e._zod.parse = (e, n) => {
		let r = e.value, i = t.left._zod.run({
			value: r,
			issues: []
		}, n), a = t.right._zod.run({
			value: r,
			issues: []
		}, n);
		return i instanceof Promise || a instanceof Promise ? Promise.all([i, a]).then(([t, n]) => fi(e, t, n)) : fi(e, i, a);
	};
});
function di(e, t) {
	if (e === t || e instanceof Date && t instanceof Date && +e == +t) return {
		valid: !0,
		data: e
	};
	if (Re(e) && Re(t)) {
		let n = Object.keys(t), r = Object.keys(e).filter((e) => n.indexOf(e) !== -1), i = {
			...e,
			...t
		};
		Object.prototype.hasOwnProperty.call(i, "__proto__") && delete i.__proto__;
		for (let n of r) {
			if (n === "__proto__") continue;
			let r = di(e[n], t[n]);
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
			let i = di(e[r], t[r]);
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
function fi(e, t, n) {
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
	let c = di(t.value, n.value);
	if (!c.valid) {
		if (x(e)) return e;
		throw Error(`Unmergable intersection. Error path: ${JSON.stringify(c.mergeErrorPath)}`);
	}
	return e.value = c.data, e;
}
var pi = /*@__PURE__*/ w("$ZodTuple", (e, t) => {
	O.init(e, t);
	let n = t.items, r = T.memoizer;
	r?.attach(e), e._zod.parse = (i, a) => {
		let o = i.value;
		if (!Array.isArray(o)) return i.issues.push({
			input: o,
			inst: e,
			expected: "tuple",
			code: "invalid_type"
		}), i;
		i.value = r ? r.alloc(e, i, [], a) : [];
		let s = [], c = mi(n, "optin"), l = mi(n, "optout");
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
			})) : (u[e] = t, d && !f && t.issues.length && (f = x(t)));
		}
		if (t.rest && !f) {
			let e = n.length - 1, r = o.slice(n.length), c = i.issues.length;
			for (let n of r) {
				if (d && i.issues.length !== c) {
					if (x(i, c)) break;
					c = i.issues.length;
				}
				e++;
				let r = t.rest._zod.run({
					value: n,
					issues: []
				}, a);
				r instanceof Promise ? s.push(r.then((t) => hi(t, i, e))) : hi(r, i, e);
			}
		}
		return s.length ? Promise.all(s).then(() => gi(u, i, n, o, l)) : gi(u, i, n, o, l);
	};
});
function mi(e, t) {
	for (let n = e.length - 1; n >= 0; n--) if (!(t === "optin" ? e[n]._zod.optin !== void 0 : e[n]._zod.optout === "optional")) return n + 1;
	return 0;
}
function hi(e, t, n) {
	e.issues.length && t.issues.push(...rt(n, e.issues)), t.value[n] = e.value;
}
function gi(e, t, n, r, i) {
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
			t.issues.push(...rt(a, o.issues));
		}
		t.value[a] = o.value;
	}
	for (let e = t.value.length - 1; e >= r.length && n[e]._zod.optout === "optional" && t.value[e] === void 0; e--) t.value.length = e;
	return t;
}
var _i = /*@__PURE__*/ w("$ZodRecord", (e, t) => {
	O.init(e, t);
	let n = T.memoizer;
	n?.attach(e), e._zod.parse = (r, i) => {
		let a = r.value;
		if (!Re(a)) return r.issues.push({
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
						issues: s.issues.map((e) => st(e, i, E())),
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
					e.issues.length && r.issues.push(...rt(n, e.issues)), r.value[l] = e.value;
				})) : (u.issues.length && r.issues.push(...rt(n, u.issues)), r.value[l] = u.value);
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
				if (typeof n == "string" && Pn.test(n) && l.issues.length) {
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
						issues: l.issues.map((e) => st(e, i, E())),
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
					e.issues.length && r.issues.push(...rt(n, e.issues)), r.value[u] = e.value;
				})) : (d.issues.length && r.issues.push(...rt(n, d.issues)), r.value[u] = d.value);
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
}), vi = /*@__PURE__*/ w("$ZodEnum", (e, t) => {
	O.init(e, t);
	let n = be(t.entries), r = new Set(n);
	e._zod.values = r, C(e, "pattern", (e) => {
		let t = be(e.def.entries).filter((e) => Be.has(typeof e));
		return RegExp(t.length ? `^(${t.map((e) => Ve(e.toString())).join("|")})$` : "^[^\\s\\S]$");
	}), e._zod.parse = (t, i) => {
		let a = t.value;
		return r.has(a) || t.issues.push({
			code: "invalid_value",
			values: n,
			input: a,
			inst: e
		}), t;
	};
}), yi = /*@__PURE__*/ w("$ZodLiteral", (e, t) => {
	O.init(e, t);
	let n = new Set(t.values);
	e._zod.values = n, C(e, "pattern", (e) => {
		let t = e.def.values;
		return RegExp(t.length ? `^(${t.map((e) => typeof e == "string" ? Ve(e) : e ? Ve(e.toString()) : String(e)).join("|")})$` : "^[^\\s\\S]$");
	}), e._zod.parse = (r, i) => {
		let a = r.value;
		return n.has(a) || r.issues.push({
			code: "invalid_value",
			values: t.values,
			input: a,
			inst: e
		}), r;
	};
}), bi = /*@__PURE__*/ w("$ZodTransform", (e, t) => {
	O.init(e, t), e._zod.optin = "optional", T.memoizer?.guard(e), e._zod.parse = (n, r) => {
		if (r.direction === "backward") throw new kt(e.constructor.name);
		let i = t.transform(n.value, n);
		if (r.async) return (i instanceof Promise ? i : Promise.resolve(i)).then((e) => (n.value = e, n));
		if (i instanceof Promise) throw new Ot();
		return n.value = i, n;
	};
});
function xi(e, t) {
	return e.value = t.issues.length ? void 0 : t.value, e;
}
var Si = /*@__PURE__*/ w("$ZodOptional", (e, t) => {
	O.init(e, t), C(e, "optin", (e) => e.def.innerType._zod.optin === "defaulted" ? "defaulted" : "optional"), e._zod.optout = "optional", C(e, "values", (e) => {
		let t = e.def.innerType._zod.values;
		return t ? /* @__PURE__ */ new Set([...t, void 0]) : void 0;
	}), C(e, "pattern", (e) => {
		let t = e.def.innerType._zod.pattern;
		return t ? RegExp(`^(${Ee(t.source)})?$`) : void 0;
	}), e._zod.parse = (e, n) => {
		if (e.value === void 0) {
			if (t.innerType._zod.optin !== "defaulted") return e;
			let r = t.innerType._zod.run({
				value: e.value,
				issues: []
			}, n);
			return r instanceof Promise ? r.then((t) => xi(e, t)) : xi(e, r);
		}
		return t.innerType._zod.run(e, n);
	};
}), Ci = /*@__PURE__*/ w("$ZodExactOptional", (e, t) => {
	Si.init(e, t), C(e, "values", (e) => e.def.innerType._zod.values), C(e, "pattern", (e) => e.def.innerType._zod.pattern), e._zod.parse = (e, n) => t.innerType._zod.run(e, n);
}), wi = /*@__PURE__*/ w("$ZodNullable", (e, t) => {
	O.init(e, t), C(e, "optin", (e) => e.def.innerType._zod.optin), C(e, "optout", (e) => e.def.innerType._zod.optout), C(e, "pattern", (e) => {
		let t = e.def.innerType._zod.pattern;
		return t ? RegExp(`^(${Ee(t.source)}|null)$`) : void 0;
	}), C(e, "values", (e) => e.def.innerType._zod.values ? /* @__PURE__ */ new Set([...e.def.innerType._zod.values, null]) : void 0), e._zod.parse = (e, n) => e.value === null ? e : t.innerType._zod.run(e, n);
}), Ti = /*@__PURE__*/ w("$ZodDefault", (e, t) => {
	O.init(e, t), e._zod.optin = "defaulted", C(e, "values", (e) => e.def.innerType._zod.values), e._zod.parse = (e, n) => {
		if (n.direction === "backward") return t.innerType._zod.run(e, n);
		if (e.value === void 0) return e.value = t.defaultValue, e;
		let r = t.innerType._zod.run(e, n);
		return r instanceof Promise ? r.then((e) => Ei(e, t)) : Ei(r, t);
	};
});
function Ei(e, t) {
	return e.value === void 0 && (e.value = t.defaultValue), e;
}
var Di = /*@__PURE__*/ w("$ZodPrefault", (e, t) => {
	O.init(e, t), e._zod.optin = "defaulted", C(e, "values", (e) => e.def.innerType._zod.values), e._zod.parse = (e, n) => (n.direction === "backward" || e.value === void 0 && (e.value = t.defaultValue), t.innerType._zod.run(e, n));
}), Oi = /*@__PURE__*/ w("$ZodNonOptional", (e, t) => {
	O.init(e, t), C(e, "values", (e) => {
		let t = e.def.innerType._zod.values;
		return t ? new Set([...t].filter((e) => e !== void 0)) : void 0;
	}), e._zod.parse = (n, r) => {
		let i = t.innerType._zod.run(n, r);
		return i instanceof Promise ? i.then((t) => ki(t, e)) : ki(i, e);
	};
});
function ki(e, t) {
	return !e.issues.length && e.value === void 0 && e.issues.push({
		code: "invalid_type",
		expected: "nonoptional",
		input: e.value,
		inst: t
	}), e;
}
function Ai(e, t, n, r) {
	return t.issues.length ? (e.value = n.catchValue({
		...t,
		value: e.value,
		error: { issues: t.issues.map((e) => st(e, r, E())) },
		input: e.value
	}), e) : (e.value = t.value, t.memo && (e.memo = !0), e);
}
var ji = /*@__PURE__*/ w("$ZodCatch", (e, t) => {
	O.init(e, t), C(e, "optin", (e) => e.def.innerType._zod.optin === "defaulted" ? "defaulted" : "optional"), C(e, "optout", (e) => e.def.innerType._zod.optout), C(e, "values", (e) => e.def.innerType._zod.values), e._zod.parse = (e, n) => {
		if (n.direction === "backward") return t.innerType._zod.run(e, n);
		let r = t.innerType._zod.run({
			value: e.value,
			issues: []
		}, n);
		return r instanceof Promise ? r.then((r) => Ai(e, r, t, n)) : Ai(e, r, t, n);
	};
}), Mi = /*@__PURE__*/ w("$ZodPipe", (e, t) => {
	O.init(e, t), C(e, "values", (e) => e.def.in._zod.values), C(e, "optin", (e) => e.def.in._zod.optin), C(e, "optout", (e) => e.def.out._zod.optout), C(e, "propValues", (e) => e.def.in._zod.propValues), e._zod.parse = (e, n) => {
		if (n.direction === "backward") {
			let r = t.out._zod.run(e, n);
			return r instanceof Promise ? r.then((e) => Ni(e, t.in, n)) : Ni(r, t.in, n);
		}
		let r = t.in._zod.run(e, n);
		return r instanceof Promise ? r.then((e) => Ni(e, t.out, n)) : Ni(r, t.out, n);
	};
});
function Ni(e, t, n) {
	return e.issues.some((e) => e.code !== "unrecognized_keys") ? (e.aborted = !0, e) : t._zod.run({
		value: e.value,
		issues: e.issues
	}, n);
}
var Pi = /*@__PURE__*/ w("$ZodReadonly", (e, t) => {
	O.init(e, t), C(e, "propValues", (e) => e.def.innerType._zod.propValues), C(e, "values", (e) => e.def.innerType._zod.values), C(e, "optin", (e) => e.def.innerType?._zod?.optin), C(e, "optout", (e) => e.def.innerType?._zod?.optout), e._zod.parse = (e, n) => {
		if (n.direction === "backward") return t.innerType._zod.run(e, n);
		let r = t.innerType._zod.run(e, n);
		return r instanceof Promise ? r.then(Fi) : Fi(r);
	};
});
function Fi(e) {
	return e.memo || (e.value = Object.freeze(e.value)), e;
}
var Ii = /*@__PURE__*/ w("$ZodCustom", (e, t) => {
	D.init(e, t), O.init(e, t), e._zod.parse = (e, t) => e, e._zod.check = (n) => {
		let r = n.value, i = t.fn(r);
		if (i instanceof Promise) return i.then((t) => Li(t, n, r, e));
		Li(i, n, r, e);
	};
});
function Li(e, t, n, r) {
	if (!e) {
		let e = {
			code: "custom",
			input: n,
			inst: r,
			path: [...r._zod.def.path ?? []],
			continue: !r._zod.def.abort
		};
		r._zod.def.params && (e.params = r._zod.def.params), t.issues.push(ft(e));
	}
}
// node_modules/zod/v4/core/memoizer.js
var Ri = class extends Error {
	constructor() {
		super("Cannot parse a reference cycle that closes through a transform"), this.name = "ZodCyclicError";
	}
}, zi = "~memo", Bi = [];
function Vi(e) {
	return typeof e == "object" && !!e;
}
function Hi(e) {
	return e.map((e) => e.path ? {
		...e,
		path: e.path.slice()
	} : { ...e });
}
var Ui = /*@__PURE__*/ new WeakMap(), Wi = 0, Gi = 1, Ki = 2;
function qi(e, t, n) {
	let r = Ui.get(e);
	if (r !== void 0) return r ? Ki : Wi;
	if (t.has(e)) return Ki;
	t.add(e);
	let i = Wi, a = (e) => {
		if (i !== Ki && e?._zod) {
			let r = qi(e, t, n);
			r > i && (i = r);
		}
	}, o = (e, r) => {
		let i = Wi;
		for (let a of Reflect.ownKeys(e)) {
			let o = Object.getOwnPropertyDescriptor(e, a);
			if (r && !o.enumerable) continue;
			let s = o.get ? Gi : o.value?._zod ? qi(o.value, t, n) : Wi;
			s > i && (i = s);
		}
		return i;
	}, s = (e) => {
		e > i && (i = e);
	}, c = e._zod.def;
	switch (c.type) {
		case "object": {
			let e = Oe(c);
			s(e ? o(e, !0) : Gi), a(c.catchall);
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
			s(r ? qi(r, t, !1) : Gi);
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
	return t.delete(e), Ji(e, i);
}
function Ji(e, t) {
	return t !== Gi && Ui.set(e, t === Ki), t;
}
function Yi(e, t) {
	let n = e.buckets.get(t);
	return n || (n = /* @__PURE__ */ new WeakMap(), e.buckets.set(t, n)), n;
}
var Xi, Zi = [], Qi = {
	alloc(e, t, n) {
		let r = Xi;
		if (!r) return n;
		Xi = void 0;
		let i = {
			value: n,
			issues: null
		};
		return r.set(t.value, i), Zi.push(i), n;
	},
	guard(e) {
		var t;
		(t = e._zod).deferred ?? (t.deferred = []), e._zod.deferred.push(() => {
			let t = e._zod.parse, n = (e, n) => {
				if (n.direction !== "backward" && ea(n, e.value)) throw new Ri();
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
					let i = qi(e, /* @__PURE__ */ new Set(), !1);
					if (i === Wi) return e._zod.parse = t, e._zod.run === o && (e._zod.run = t), t(s, c);
					i === Ki || r ? n = !0 : r = !0;
				}
				let l = s.value;
				if (!Vi(l)) return t(s, c);
				let u = c[zi];
				u || (u = {
					buckets: /* @__PURE__ */ new WeakMap(),
					backEdges: void 0
				}, c[zi] = u);
				let d;
				i === c ? d = a : (d = Yi(u, e), i = c, a = d);
				let f = d.get(l);
				if (f) return s.value = f.value, f.issues ? f.issues.length && s.issues.push(...Hi(f.issues)) : (s.memo = !0, u.backEdges ?? (u.backEdges = /* @__PURE__ */ new WeakSet()), u.backEdges.add(f.value)), s;
				Xi = d;
				let p = Zi.length, m = t(s, c);
				Xi = void 0;
				let h = Zi.length > p ? Zi.pop() : void 0;
				return m instanceof Promise ? m.then((e) => (h && (h.issues = e.issues.length ? Hi(e.issues) : Bi), e)) : (h && (h.issues = m.issues.length ? Hi(m.issues) : Bi), m);
			};
			e._zod.parse = o, e._zod.run === t && (e._zod.run = o);
		});
	}
};
function $i() {
	return Qi;
}
function ea(e, t) {
	let n = e[zi]?.backEdges;
	return n !== void 0 && Vi(t) && n.has(t);
}
// node_modules/zod/v4/locales/en.js
var ta = () => {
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
			case "invalid_type": return `Invalid input: expected ${i(e.expected)}, received ${i(dt(e.input), e.input)}`;
			case "invalid_value": return e.values.length === 1 ? `Invalid input: expected ${Ue(e.values[0])}` : `Invalid option: expected one of ${xe(e.values, "|")}`;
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
			case "unrecognized_keys": return `Unrecognized key${e.keys.length > 1 ? "s" : ""}: ${xe(e.keys, ", ")}`;
			case "invalid_key": return `Invalid key in ${e.origin}`;
			case "invalid_union": return e.options && Array.isArray(e.options) && e.options.length > 0 ? `Invalid discriminator value. Expected ${e.options.map((e) => `'${e}'`).join(" | ")}` : e.inclusive === !1 ? "Invalid input: more than one option matched" : "Invalid input";
			case "invalid_element": return `Invalid value in ${e.origin}`;
			default: return "Invalid input";
		}
	};
};
function na() {
	return { localeError: ta() };
}
// node_modules/zod/v4/core/registries.js
var ra, ia = class {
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
function aa() {
	return new ia();
}
(ra = globalThis).__zod_globalRegistry ?? (ra.__zod_globalRegistry = aa());
var oa = globalThis.__zod_globalRegistry;
// node_modules/zod/v4/core/api.js
function sa(e) {
	return e.checks &&= [...e.checks], e;
}
// @__NO_SIDE_EFFECTS__
function ca(e, t) {
	return new e(sa({
		type: "string",
		...b(t)
	}));
}
// @__NO_SIDE_EFFECTS__
function la(e, t) {
	return new e({
		type: "string",
		format: "email",
		check: "string_format",
		abort: !1,
		...b(t)
	});
}
// @__NO_SIDE_EFFECTS__
function ua(e, t) {
	return new e({
		type: "string",
		format: "guid",
		check: "string_format",
		abort: !1,
		...b(t)
	});
}
// @__NO_SIDE_EFFECTS__
function da(e, t) {
	return new e({
		type: "string",
		format: "uuid",
		check: "string_format",
		abort: !1,
		...b(t)
	});
}
// @__NO_SIDE_EFFECTS__
function fa(e, t) {
	return new e({
		type: "string",
		format: "uuid",
		check: "string_format",
		abort: !1,
		version: "v4",
		...b(t)
	});
}
// @__NO_SIDE_EFFECTS__
function pa(e, t) {
	return new e({
		type: "string",
		format: "uuid",
		check: "string_format",
		abort: !1,
		version: "v6",
		...b(t)
	});
}
// @__NO_SIDE_EFFECTS__
function ma(e, t) {
	return new e({
		type: "string",
		format: "uuid",
		check: "string_format",
		abort: !1,
		version: "v7",
		...b(t)
	});
}
// @__NO_SIDE_EFFECTS__
function ha(e, t) {
	return new e({
		type: "string",
		format: "url",
		check: "string_format",
		abort: !1,
		...b(t)
	});
}
// @__NO_SIDE_EFFECTS__
function ga(e, t) {
	return new e({
		type: "string",
		format: "emoji",
		check: "string_format",
		abort: !1,
		...b(t)
	});
}
// @__NO_SIDE_EFFECTS__
function _a(e, t) {
	return new e({
		type: "string",
		format: "nanoid",
		check: "string_format",
		abort: !1,
		...b(t)
	});
}
// @__NO_SIDE_EFFECTS__
function va(e, t) {
	return new e({
		type: "string",
		format: "cuid",
		check: "string_format",
		abort: !1,
		...b(t)
	});
}
// @__NO_SIDE_EFFECTS__
function ya(e, t) {
	return new e({
		type: "string",
		format: "cuid2",
		check: "string_format",
		abort: !1,
		...b(t)
	});
}
// @__NO_SIDE_EFFECTS__
function ba(e, t) {
	return new e({
		type: "string",
		format: "ulid",
		check: "string_format",
		abort: !1,
		...b(t)
	});
}
// @__NO_SIDE_EFFECTS__
function xa(e, t) {
	return new e({
		type: "string",
		format: "xid",
		check: "string_format",
		abort: !1,
		...b(t)
	});
}
// @__NO_SIDE_EFFECTS__
function Sa(e, t) {
	return new e({
		type: "string",
		format: "ksuid",
		check: "string_format",
		abort: !1,
		...b(t)
	});
}
// @__NO_SIDE_EFFECTS__
function Ca(e, t) {
	return new e({
		type: "string",
		format: "ipv4",
		check: "string_format",
		abort: !1,
		...b(t)
	});
}
// @__NO_SIDE_EFFECTS__
function wa(e, t) {
	return new e({
		type: "string",
		format: "ipv6",
		check: "string_format",
		abort: !1,
		...b(t)
	});
}
// @__NO_SIDE_EFFECTS__
function Ta(e, t) {
	return new e({
		type: "string",
		format: "cidrv4",
		check: "string_format",
		abort: !1,
		...b(t)
	});
}
// @__NO_SIDE_EFFECTS__
function Ea(e, t) {
	return new e({
		type: "string",
		format: "cidrv6",
		check: "string_format",
		abort: !1,
		...b(t)
	});
}
// @__NO_SIDE_EFFECTS__
function Da(e, t) {
	return new e({
		type: "string",
		format: "base64",
		check: "string_format",
		abort: !1,
		...b(t)
	});
}
// @__NO_SIDE_EFFECTS__
function Oa(e, t) {
	return new e({
		type: "string",
		format: "base64url",
		check: "string_format",
		abort: !1,
		...b(t)
	});
}
// @__NO_SIDE_EFFECTS__
function ka(e, t) {
	return new e({
		type: "string",
		format: "e164",
		check: "string_format",
		abort: !1,
		...b(t)
	});
}
// @__NO_SIDE_EFFECTS__
function Aa(e, t) {
	return new e({
		type: "string",
		format: "jwt",
		check: "string_format",
		abort: !1,
		...b(t)
	});
}
// @__NO_SIDE_EFFECTS__
function ja(e, t) {
	return new e({
		type: "string",
		format: "datetime",
		check: "string_format",
		offset: !1,
		local: !1,
		precision: null,
		...b(t)
	});
}
// @__NO_SIDE_EFFECTS__
function Ma(e, t) {
	return new e({
		type: "string",
		format: "date",
		check: "string_format",
		...b(t)
	});
}
// @__NO_SIDE_EFFECTS__
function Na(e, t) {
	return new e({
		type: "string",
		format: "time",
		check: "string_format",
		precision: null,
		...b(t)
	});
}
// @__NO_SIDE_EFFECTS__
function Pa(e, t) {
	return new e({
		type: "string",
		format: "duration",
		check: "string_format",
		...b(t)
	});
}
// @__NO_SIDE_EFFECTS__
function Fa(e, t) {
	return new e(sa({
		type: "number",
		checks: [],
		...b(t)
	}));
}
// @__NO_SIDE_EFFECTS__
function Ia(e, t) {
	return new e({
		type: "number",
		check: "number_format",
		abort: !1,
		format: "safeint",
		...b(t)
	});
}
// @__NO_SIDE_EFFECTS__
function La(e, t) {
	return new e({
		type: "boolean",
		...b(t)
	});
}
// @__NO_SIDE_EFFECTS__
function Ra(e) {
	return new e({ type: "unknown" });
}
// @__NO_SIDE_EFFECTS__
function za(e, t) {
	return new e({
		type: "never",
		...b(t)
	});
}
// @__NO_SIDE_EFFECTS__
function Ba(e, t) {
	return new Bn({
		check: "less_than",
		...b(t),
		value: e,
		inclusive: !1
	});
}
// @__NO_SIDE_EFFECTS__
function Va(e, t) {
	return new Bn({
		check: "less_than",
		...b(t),
		value: e,
		inclusive: !0
	});
}
// @__NO_SIDE_EFFECTS__
function Ha(e, t) {
	return new Vn({
		check: "greater_than",
		...b(t),
		value: e,
		inclusive: !1
	});
}
// @__NO_SIDE_EFFECTS__
function Ua(e, t) {
	return new Vn({
		check: "greater_than",
		...b(t),
		value: e,
		inclusive: !0
	});
}
// @__NO_SIDE_EFFECTS__
function Wa(e, t) {
	return new Hn({
		check: "multiple_of",
		...b(t),
		value: e
	});
}
// @__NO_SIDE_EFFECTS__
function Ga(e, t) {
	return new Wn({
		check: "max_length",
		...b(t),
		maximum: e
	});
}
// @__NO_SIDE_EFFECTS__
function Ka(e, t) {
	return new Gn({
		check: "min_length",
		...b(t),
		minimum: e
	});
}
// @__NO_SIDE_EFFECTS__
function qa(e, t) {
	return new Kn({
		check: "length_equals",
		...b(t),
		length: e
	});
}
// @__NO_SIDE_EFFECTS__
function Ja(e, t) {
	return new Jn({
		check: "string_format",
		format: "regex",
		...b(t),
		pattern: e
	});
}
// @__NO_SIDE_EFFECTS__
function Ya(e) {
	return new Yn({
		check: "string_format",
		format: "lowercase",
		...b(e)
	});
}
// @__NO_SIDE_EFFECTS__
function Xa(e) {
	return new Xn({
		check: "string_format",
		format: "uppercase",
		...b(e)
	});
}
// @__NO_SIDE_EFFECTS__
function Za(e, t) {
	return new Zn({
		check: "string_format",
		format: "includes",
		...b(t),
		includes: e
	});
}
// @__NO_SIDE_EFFECTS__
function Qa(e, t) {
	return new Qn({
		check: "string_format",
		format: "starts_with",
		...b(t),
		prefix: e
	});
}
// @__NO_SIDE_EFFECTS__
function $a(e, t) {
	return new $n({
		check: "string_format",
		format: "ends_with",
		...b(t),
		suffix: e
	});
}
// @__NO_SIDE_EFFECTS__
function eo(e) {
	return new er({
		check: "overwrite",
		tx: e
	});
}
// @__NO_SIDE_EFFECTS__
function to(e) {
	return /* @__PURE__ */ eo((t) => t.normalize(e));
}
// @__NO_SIDE_EFFECTS__
function no() {
	return /* @__PURE__ */ eo((e) => e.trim());
}
// @__NO_SIDE_EFFECTS__
function ro() {
	return /* @__PURE__ */ eo((e) => e.toLowerCase());
}
// @__NO_SIDE_EFFECTS__
function io() {
	return /* @__PURE__ */ eo((e) => e.toUpperCase());
}
// @__NO_SIDE_EFFECTS__
function ao() {
	return /* @__PURE__ */ eo((e) => Pe(e));
}
// @__NO_SIDE_EFFECTS__
function oo(e, t, n) {
	return new e({
		type: "array",
		element: t,
		...b(n)
	});
}
// @__NO_SIDE_EFFECTS__
function so(e, t, n) {
	return new e({
		type: "custom",
		check: "custom",
		fn: t,
		...b(n)
	});
}
// @__NO_SIDE_EFFECTS__
function co(e, t) {
	let n = /* @__PURE__ */ lo((t) => (t.addIssue = (e) => {
		if (typeof e == "string") t.issues.push(ft(e, t.value, n._zod.def));
		else {
			let r = e;
			r.fatal && (r.continue = !1), r.code ??= "custom", "input" in r || (r.input = t.value), r.inst ??= n, r.continue ??= !n._zod.def.abort, t.issues.push(ft(r));
		}
	}, e(t.value, t)), t);
	return n;
}
// @__NO_SIDE_EFFECTS__
function lo(e, t) {
	let n = new D({
		check: "custom",
		...b(t)
	});
	return n._zod.check = e, n;
}
// node_modules/zod/v4/core/to-json-schema.js
function uo(e, ...t) {
	for (let n of t) for (let t of Reflect.ownKeys(n)) Object.prototype.propertyIsEnumerable.call(n, t) && _(e, t, n[t]);
	return e;
}
function fo(e) {
	let t = e?.target ?? "draft-2020-12";
	return t === "draft-4" && (t = "draft-04"), t === "draft-7" && (t = "draft-07"), {
		processors: e.processors ?? {},
		metadataRegistry: e?.metadata ?? oa,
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
function A(e, t, n, r, i) {
	let a = typeof t.unrepresentable == "function" ? t.unrepresentable({
		zodSchema: e,
		path: r.path,
		message: i
	}) : t.unrepresentable;
	if (a === "any") return !1;
	if (a === void 0 || a === "throw") throw Error(i);
	return Object.assign(n, a), !0;
}
function j(e, t, n = {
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
		a && (o.ref ||= a, j(a, t, r), t.seen.get(a).isParent = !0);
	}
	let c = t.metadataRegistry.get(e);
	return c && uo(o.schema, c), t.io === "input" && M(e) && (delete o.schema.examples, delete o.schema.default), t.io === "input" && "_prefault" in o.schema && ((r = o.schema).default ?? (r.default = o.schema._prefault)), delete o.schema._prefault, t.seen.get(e).schema;
}
function po(e) {
	return e.replace(/~/g, "~0").replace(/\//g, "~1");
}
function mo(e, t) {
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
				ref: `${i("__shared")}#/${r}/${po(a)}`
			};
		}
		let i = `#/${r}/`;
		if (t[1] === n && !t[1].schema.id) return { ref: "#" };
		let a = t[1].schema.id ?? `__schema${e.counter++}`;
		return {
			defId: a,
			ref: i + po(a)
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
function ho(e) {
	let t = e.anyOf;
	if (!Array.isArray(t) || t.length === 0 || e.type !== void 0) return;
	let n = [];
	for (let e of t) {
		if (!e || typeof e != "object") return;
		ho(e);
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
var go = /* @__PURE__ */ new Set([
	"type",
	"properties",
	"required",
	"additionalProperties"
]), _o = ["oneOf", "anyOf"];
function vo(e) {
	let t = e.additionalProperties;
	return t === void 0 || t === !1 || typeof t != "object" || !t ? null : Object.keys(t).length ? t : null;
}
function yo(e) {
	let t = [];
	for (let n of e) {
		if (typeof n != "object" || n.type !== "object") return null;
		for (let e in n) if (!go.has(e)) return null;
		t.push(n);
	}
	let n = {}, r = /* @__PURE__ */ new Set();
	for (let e of t) {
		for (let r in e.properties) {
			if (Object.prototype.hasOwnProperty.call(n, r)) continue;
			let e = [];
			for (let n of t) {
				let t = n.properties?.[r] ?? vo(n);
				t != null && (e.some((e) => JSON.stringify(e) === JSON.stringify(t)) || e.push(t));
			}
			_(n, r, e.length === 1 ? e[0] : yo(e) ?? { allOf: e });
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
			let t = vo(n);
			t && !e.some((e) => JSON.stringify(e) === JSON.stringify(t)) && e.push(t);
		}
		e.length === 1 ? i.additionalProperties = e[0] : e.length > 1 && (i.additionalProperties = { allOf: e });
	}
	return i;
}
function bo(e) {
	let t = e.allOf;
	if (!Array.isArray(t) || t.length < 2) return;
	for (let t of go) if (t in e) return;
	let n = t.filter((e) => _o.some((t) => Array.isArray(e[t]))), r = null;
	if (!n.length) r = yo(t);
	else {
		let e = n[0], i = _o.find((t) => Array.isArray(e[t]));
		if (Object.keys(e).length !== 1) return;
		let a = t.filter((t) => t !== e), o = e[i].map((e) => yo([...a, e]));
		if (o.some((e) => !e)) return;
		r = { [i]: o };
	}
	r && (delete e.allOf, uo(e, r));
}
function xo(e, t) {
	let n = e.seen.get(t);
	if (!n) throw Error("Unprocessed schema. This is a bug in Zod.");
	let r = (t) => {
		let n = e.seen.get(t);
		if (n.ref === null) return;
		let i = n.def ?? n.schema, a = { ...i }, o = n.ref;
		if (n.ref = null, o) {
			r(o);
			let n = e.seen.get(o), s = n.schema;
			if (s.$ref && (e.target === "draft-07" || e.target === "draft-04" || e.target === "openapi-3.0") ? (i.allOf = i.allOf ?? [], i.allOf.push(s)) : uo(i, s), uo(i, a), t._zod.parent === o) for (let e in i) e !== "$ref" && e !== "allOf" && (e in a || delete i[e]);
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
		if (e.target !== "openapi-3.0") for (let t of e.seen.entries()) ho(t[1].def ?? t[1].schema);
		for (let t of e.deferred) t();
		if (e.intersections.length) {
			let t = /* @__PURE__ */ new Map();
			for (let n of e.seen.values()) for (let e of [n.schema, n.def]) {
				let n = e?.allOf;
				if (!Array.isArray(n)) continue;
				let r = t.get(n);
				r ? r.push(e) : t.set(n, [e]);
			}
			for (let n of e.intersections) for (let e of t.get(n) ?? []) bo(e);
		}
	}
	let i = {};
	if (e.target === "draft-2020-12" ? i.$schema = "https://json-schema.org/draft/2020-12/schema" : e.target === "draft-07" ? i.$schema = "http://json-schema.org/draft-07/schema#" : e.target === "draft-04" ? i.$schema = "http://json-schema.org/draft-04/schema#" : e.target, e.external?.uri) {
		let n = e.external.registry.get(t)?.id;
		if (!n) throw Error("Schema is missing an `id` property");
		i.$id = e.external.uri(n);
	}
	uo(i, n.defId ? n.schema : n.def ?? n.schema);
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
					input: Co(t, "input", e.processors),
					output: Co(t, "output", e.processors)
				}
			},
			enumerable: !1,
			writable: !1
		}), n;
	} catch {
		throw Error("Error converting schema to JSON.");
	}
}
function M(e, t) {
	let n = t ?? { seen: /* @__PURE__ */ new Set() };
	if (n.seen.has(e)) return !1;
	n.seen.add(e);
	let r = e._zod.def;
	if (r.type === "transform") return !0;
	if (r.type === "array") return M(r.element, n);
	if (r.type === "set") return M(r.valueType, n);
	if (r.type === "lazy") return M(r.getter(), n);
	if (r.type === "promise" || r.type === "optional" || r.type === "nonoptional" || r.type === "nullable" || r.type === "readonly" || r.type === "default" || r.type === "prefault" || r.type === "catch") return M(r.innerType, n);
	if (r.type === "intersection") return M(r.left, n) || M(r.right, n);
	if (r.type === "record" || r.type === "map") return M(r.keyType, n) || M(r.valueType, n);
	if (r.type === "pipe") return e._zod.traits.has("$ZodCodec") ? !0 : M(r.in, n) || M(r.out, n);
	if (r.type === "object") {
		for (let e in r.shape) if (M(r.shape[e], n)) return !0;
		return !1;
	}
	if (r.type === "union") {
		for (let e of r.options) if (M(e, n)) return !0;
		return !1;
	}
	if (r.type === "tuple") {
		for (let e of r.items) if (M(e, n)) return !0;
		return !!(r.rest && M(r.rest, n));
	}
	return !1;
}
var So = (e, t = {}) => (n) => {
	let r = fo({
		...n,
		processors: t
	});
	return j(e, r), mo(r, e), xo(r, e);
}, Co = (e, t, n = {}) => (r) => {
	let { libraryOptions: i, target: a } = r ?? {}, o = fo({
		...i ?? {},
		target: a,
		io: t,
		processors: n
	});
	return j(e, o), mo(o, e), xo(o, e);
}, wo = (e, t, n) => {
	(e[t] === void 0 || n > e[t]) && (e[t] = n);
}, To = (e, t, n) => {
	(e[t] === void 0 || n < e[t]) && (e[t] = n);
}, Eo = (e, t) => {
	wo(e, "minimum", t), To(e, "maximum", t);
}, Do = (e, t) => {
	e.multipleOf ??= [], e.multipleOf.includes(t) || e.multipleOf.push(t);
}, Oo = (e, t) => {
	e.patterns ??= /* @__PURE__ */ new Set(), e.patterns.add(t);
}, ko = (e, t) => {
	e.mime = e.mime ? e.mime.filter((e) => t.includes(e)) : [...t];
}, Ao = (e, t) => {
	e.format = t, t.includes("int") && (e.isInt = !0);
}, jo = (e, t) => wo(e, "minimum", t.minimum), Mo = (e, t) => To(e, "maximum", t.maximum), No = (e) => (t, n) => {
	Ao(t, n.format);
	let [r, i] = e[n.format];
	wo(t, "minimum", r), To(t, "maximum", i);
}, Po = {
	greater_than: (e, t) => wo(e, t.inclusive ? "minimum" : "exclusiveMinimum", t.value),
	less_than: (e, t) => To(e, t.inclusive ? "maximum" : "exclusiveMaximum", t.value),
	multiple_of: (e, t) => Do(e, t.value),
	number_format: No(Ge),
	bigint_format: No(Ke),
	min_length: jo,
	max_length: Mo,
	length_equals: (e, t) => Eo(e, t.length),
	min_size: jo,
	max_size: Mo,
	size_equals: (e, t) => Eo(e, t.size),
	string_format: (e, t) => {
		Ao(e, t.format), t.pattern && Oo(e, t.pattern), (t.format === "base64" || t.format === "base64url") && (e.contentEncoding = t.format), (t.local || t.precision === -1) && (e.laxFormat = !0);
	},
	mime_type: (e, t) => ko(e, t.mime)
};
function N(e) {
	let t = {}, n = e._zod.def, r = e._zod.traits.has("$ZodCheck") ? [e, ...n.checks ?? []] : n.checks ?? [];
	for (let e of r) Po[e._zod.def.check]?.(t, e._zod.def);
	let i = e._zod.bag;
	i.minimum !== void 0 && wo(t, "minimum", i.minimum), i.exclusiveMinimum !== void 0 && wo(t, "exclusiveMinimum", i.exclusiveMinimum), i.maximum !== void 0 && To(t, "maximum", i.maximum), i.exclusiveMaximum !== void 0 && To(t, "exclusiveMaximum", i.exclusiveMaximum), i.multipleOf !== void 0 && Do(t, i.multipleOf), i.format !== void 0 && (t.format ??= i.format, i.format.includes("int") && (t.isInt = !0)), i.mime && ko(t, i.mime);
	for (let e of i.patterns ?? []) Oo(t, e);
	return t;
}
var Fo = {
	guid: "uuid",
	url: "uri",
	datetime: "date-time",
	json_string: "json-string",
	regex: ""
}, Io = /* @__PURE__ */ new Map([[Lr, Sn], [zr, Cn]]), Lo = (e) => Io.get(e) ?? e, Ro = (e, t, n, r) => {
	let i = n;
	i.type = "string";
	let { minimum: a, maximum: o, format: s, patterns: c, contentEncoding: l, laxFormat: u } = N(e);
	if (typeof a == "number" && (i.minLength = a), typeof o == "number" && (i.maxLength = o), s && (i.format = Fo[s] ?? s, i.format === "" && delete i.format, (s === "time" || u) && delete i.format), l && (i.contentEncoding = l), c && c.size > 0) {
		let e = [...c].map(Lo);
		e.length === 1 ? i.pattern = e[0].source : e.length > 1 && (i.allOf = [...e.map((e) => ({
			...t.target === "draft-07" || t.target === "draft-04" || t.target === "openapi-3.0" ? { type: "string" } : {},
			pattern: e.source
		}))]);
	}
}, zo = (e, t, n, r) => {
	let i = n, { minimum: a, maximum: o, multipleOf: s, exclusiveMaximum: c, exclusiveMinimum: l, isInt: u } = N(e);
	i.type = u ? "integer" : "number";
	let d = typeof l == "number" && l >= (a ?? -1e400), f = typeof c == "number" && c <= (o ?? 1e400), p = t.target === "draft-04" || t.target === "openapi-3.0";
	if (d ? p ? (i.minimum = l, i.exclusiveMinimum = !0) : i.exclusiveMinimum = l : typeof a == "number" && (i.minimum = a), f ? p ? (i.maximum = c, i.exclusiveMaximum = !0) : i.exclusiveMaximum = c : typeof o == "number" && (i.maximum = o), s) {
		let n = /* @__PURE__ */ new Set();
		for (let a of s) Number.isFinite(a) && a !== 0 ? n.add(Math.abs(a)) : A(e, t, i, r, `A multipleOf divisor of ${a} cannot be represented in JSON Schema`);
		let [a, ...o] = n;
		a !== void 0 && (i.multipleOf = a), o.length && (i.allOf = [...i.allOf ?? [], ...o.map((e) => ({ multipleOf: e }))]);
	}
}, Bo = (e, t, n, r) => {
	n.type = "boolean";
}, Vo = (e, t, n, r) => {
	n.not = {};
}, Ho = (e, t, n, r) => {
	let i = be(e._zod.def.entries);
	i.length === 0 ? n.not = {} : (i.every((e) => typeof e == "number") && (n.type = "number"), i.every((e) => typeof e == "string") && (n.type = "string"), n.enum = i);
}, Uo = (e, t, n, r) => {
	let i = e._zod.def;
	if (i.values.length === 0) {
		n.not = {};
		return;
	}
	let a = [];
	for (let o of i.values) if (o === void 0) {
		if (A(e, t, n, r, "Literal `undefined` cannot be represented in JSON Schema")) return;
	} else if (typeof o == "bigint") {
		if (A(e, t, n, r, "BigInt literals cannot be represented in JSON Schema")) return;
		a.push(Number(o));
	} else a.push(o);
	if (a.length !== 0) {
		if (a.length === 1) {
			let e = a[0];
			n.type = e === null ? "null" : typeof e, t.target === "draft-04" || t.target === "openapi-3.0" ? n.enum = [e] : n.const = e;
		} else a.every((e) => typeof e == "number") && (n.type = "number"), a.every((e) => typeof e == "string") && (n.type = "string"), a.every((e) => typeof e == "boolean") && (n.type = "boolean"), a.every((e) => e === null) && (n.type = "null"), n.enum = a;
	}
}, Wo = (e, t, n, r) => {
	A(e, t, n, r, "Custom types cannot be represented in JSON Schema");
}, Go = (e, t, n, r) => {
	A(e, t, n, r, "Transforms cannot be represented in JSON Schema");
}, Ko = (e, t, n, r) => {
	let i = n, a = e._zod.def, { minimum: o, maximum: s } = N(e);
	typeof o == "number" && (i.minItems = o), typeof s == "number" && (i.maxItems = s), i.type = "array", i.items = j(a.element, t, {
		...r,
		path: [...r.path, "items"]
	});
};
function qo(e) {
	let t = e._zod.def;
	return t.type === "pipe" && t.in._zod.traits.has("$ZodTransform") ? qo(t.out) : t.type === "catch" ? qo(t.innerType) : e._zod.optin;
}
var Jo = (e, t, n, r) => {
	let i = n, a = e._zod.def, o = a.shape;
	if (Object.getOwnPropertySymbols(o).length && A(e, t, i, r, "Symbol keys cannot be represented in JSON Schema")) return;
	i.type = "object", i.properties = {};
	for (let e in o) _(i.properties, e, j(o[e], t, {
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
		(t.io === "input" ? qo(n) === void 0 : n._zod.optout === void 0) && s.push(e);
	}
	s.length > 0 && (i.required = s), a.catchall?._zod.def.type === "never" ? i.additionalProperties = !1 : a.catchall ? a.catchall && (i.additionalProperties = j(a.catchall, t, {
		...r,
		path: [...r.path, "additionalProperties"]
	})) : t.io === "output" && (i.additionalProperties = !1);
}, Yo = (e, t, n, r) => {
	let i = e._zod.def, a = i.inclusive === !1, o = i.options.map((e, n) => j(e, t, {
		...r,
		path: [
			...r.path,
			a ? "oneOf" : "anyOf",
			n
		]
	}));
	a ? n.oneOf = o : n.anyOf = o;
}, Xo = (e, t, n, r) => {
	let i = e._zod.def, a = j(i.left, t, {
		...r,
		path: [
			...r.path,
			"allOf",
			0
		]
	}), o = j(i.right, t, {
		...r,
		path: [
			...r.path,
			"allOf",
			1
		]
	}), s = (e) => "allOf" in e && Object.keys(e).length === 1, c = [...s(a) ? a.allOf : [a], ...s(o) ? o.allOf : [o]];
	n.allOf = c, t.intersections.push(c);
}, Zo = (e, t, n, r) => {
	let i = n, a = e._zod.def;
	i.type = "array";
	let o = t.target === "draft-2020-12" ? "prefixItems" : "items", s = t.target === "draft-2020-12" || t.target === "openapi-3.0" ? "items" : "additionalItems", c = a.items.map((e, n) => j(e, t, {
		...r,
		path: [
			...r.path,
			o,
			n
		]
	})), l = a.rest ? j(a.rest, t, {
		...r,
		path: [
			...r.path,
			s,
			...t.target === "openapi-3.0" ? [a.items.length] : []
		]
	}) : null, u = a.items.length;
	for (; u > 0;) {
		let e = a.items[u - 1];
		if (!(t.io === "input" ? qo(e) !== void 0 : e._zod.optout === "optional")) break;
		u--;
	}
	let d = a.items.length, f = !a.rest;
	t.target === "draft-2020-12" ? (i.prefixItems = c, f ? i.items = !1 : l && (i.items = l), u > 0 && (i.minItems = u), f && (i.maxItems = d)) : t.target === "openapi-3.0" ? (i.items = { anyOf: c }, l && i.items.anyOf.push(l), u > 0 && (i.minItems = u), f && (i.maxItems = d)) : (i.items = c, f ? i.additionalItems = !1 : l && (i.additionalItems = l), u > 0 && (i.minItems = u), f && (i.maxItems = d));
	let { minimum: p, maximum: m } = N(e);
	typeof p == "number" && (i.minItems = p), typeof m == "number" && (i.maxItems = m);
};
function Qo(e, t, n) {
	if (t.$ref) {
		if (n.has(t)) return t;
		n.add(t);
		let r = e.get(t)?.def;
		if (!r) return t;
		let i = Qo(e, r, n);
		return i === r ? t : i;
	}
	for (let r of ["anyOf", "oneOf"]) {
		let i = t[r];
		if (!Array.isArray(i)) continue;
		let a = i.map((t) => Qo(e, t, n));
		a.some((e, t) => e !== i[t]) && (t = {
			...t,
			[r]: a
		});
	}
	let r = Array.isArray(t.type) ? t.type : [t.type], i = !r.includes("string") && r.some((e) => e === "number" || e === "integer"), a = t.enum ?? (t.const === void 0 ? void 0 : [t.const]);
	if (!i && !a?.some((e) => typeof e == "number")) return t;
	let { minimum: o, maximum: s, exclusiveMinimum: c, exclusiveMaximum: l, multipleOf: u, format: d, id: f, ...p } = t;
	return p.enum ? p.enum = p.enum.map((e) => typeof e == "number" ? String(e) : e) : typeof p.const == "number" && (p.const = String(p.const)), i && (p.type = "string", a || (p.pattern = (r.includes("number") ? Pn : Nn).source)), p;
}
var $o = /* @__PURE__ */ new WeakMap();
function es(e) {
	let t = /* @__PURE__ */ new Map();
	for (let n of e.seen.values()) n.def && !t.has(n.schema) && t.set(n.schema, n);
	let n = /* @__PURE__ */ new Map();
	for (let r of $o.get(e) ?? []) {
		let i = e.seen.get(r), a = (i?.def ?? i?.schema)?.propertyNames;
		if (!a || a === !0 || n.has(a)) continue;
		let o = Qo(t, a, /* @__PURE__ */ new Set());
		o !== a && n.set(a, o);
	}
	if (n.size) for (let t of e.seen.values()) for (let e of [t.schema, t.def]) {
		let t = e && n.get(e.propertyNames);
		t && (e.propertyNames = t);
	}
}
var ts = (e, t, n, r) => {
	let i = n, a = e._zod.def;
	i.type = "object";
	let o = a.keyType, s = N(o).patterns;
	if (a.mode === "loose" && s && s.size > 0) {
		let e = j(a.valueType, t, {
			...r,
			path: [
				...r.path,
				"patternProperties",
				"*"
			]
		});
		i.patternProperties = {};
		for (let t of s) _(i.patternProperties, Lo(t).source, e);
	} else {
		if (t.target === "draft-07" || t.target === "draft-2020-12") {
			i.propertyNames = j(a.keyType, t, {
				...r,
				path: [...r.path, "propertyNames"]
			});
			let n = $o.get(t);
			n || (n = [], $o.set(t, n), t.deferred.push(() => es(t))), n.push(e);
		}
		i.additionalProperties = j(a.valueType, t, {
			...r,
			path: [...r.path, "additionalProperties"]
		});
	}
	let c = o._zod.values, l = t.io === "input" && qo(a.valueType) !== void 0;
	if (c && !a.partial && !l) {
		let e = [...c].filter((e) => typeof e == "string" || typeof e == "number");
		e.length > 0 && (i.required = e.map(String));
	}
}, ns = (e, t, n, r) => {
	let i = e._zod.def, a = j(i.innerType, t, r), o = t.seen.get(e);
	t.target === "openapi-3.0" ? (o.ref = i.innerType, n.nullable = !0) : n.anyOf = [a, { type: "null" }];
}, rs = (e, t, n, r) => {
	let i = e._zod.def;
	j(i.innerType, t, r);
	let a = t.seen.get(e);
	a.ref = i.innerType;
}, is = Symbol();
function as(e, t, n, r, i) {
	let a = !1, o = JSON.stringify(e, (e, t) => typeof t == "bigint" ? (a = !0, null) : t);
	return a ? (A(t, n, r, i, "BigInt defaults cannot be represented in JSON Schema"), is) : JSON.parse(o);
}
var os = (e, t, n, r) => {
	let i = e._zod.def;
	j(i.innerType, t, r);
	let a = t.seen.get(e);
	a.ref = i.innerType;
	let o = as(i.defaultValue, e, t, n, r);
	o !== is && (n.default = o);
}, ss = (e, t, n, r) => {
	let i = e._zod.def;
	j(i.innerType, t, r);
	let a = t.seen.get(e);
	if (a.ref = i.innerType, t.io !== "input") return;
	let o = as(i.defaultValue, e, t, n, r);
	o !== is && (n._prefault = o);
}, cs = (e, t, n, r) => {
	let i = e._zod.def;
	j(i.innerType, t, r);
	let a = t.seen.get(e);
	a.ref = i.innerType;
	let o;
	try {
		o = i.catchValue(void 0);
	} catch {
		A(e, t, n, r, "Dynamic catch values are not supported in JSON Schema");
		return;
	}
	n.default = o;
}, ls = (e, t, n, r) => {
	let i = e._zod.def, a = i.in._zod.traits.has("$ZodTransform"), o = t.io === "input" ? a ? i.out : i.in : i.out;
	j(o, t, r);
	let s = t.seen.get(e);
	s.ref = o;
}, us = (e, t, n, r) => {
	let i = e._zod.def;
	j(i.innerType, t, r);
	let a = t.seen.get(e);
	a.ref = i.innerType, n.readOnly = !0;
}, ds = (e, t, n, r) => {
	let i = e._zod.def;
	j(i.innerType, t, r);
	let a = t.seen.get(e);
	a.ref = i.innerType;
}, fs = /* @__PURE__ */ new WeakSet([Object.prototype, Error.prototype]);
function ps(e, t, n) {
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
var P = /*@__PURE__*/ w("ZodError", (e, t) => {
	Ft.init(e, t), e.name = "ZodError";
	let n = Object.getPrototypeOf(e);
	fs.has(n) || (fs.add(n), ps(n, "format", (e) => (t) => Rt(e, t)), ps(n, "flatten", (e) => (t) => Lt(e, t)), ps(n, "addIssue", (e) => (t) => {
		e.issues.push(t), e.message = JSON.stringify(e.issues, Se, 2);
	}), ps(n, "addIssues", (e) => (t) => {
		e.issues.push(...t), e.message = JSON.stringify(e.issues, Se, 2);
	}), Object.defineProperty(n, "isEmpty", {
		configurable: !0,
		enumerable: !1,
		get() {
			return this.issues.length === 0;
		}
	}));
}, void 0, { Parent: Error }), ms = /* @__PURE__ */ Bt(P), hs = /* @__PURE__ */ Vt(P), gs = /* @__PURE__ */ Ht(P), _s = /* @__PURE__ */ Wt(P), vs = /* @__PURE__ */ Xt(P), ys = /* @__PURE__ */ Zt(P), bs = /* @__PURE__ */ Qt(P), xs = /* @__PURE__ */ $t(P), Ss = /* @__PURE__ */ en(P), Cs = /* @__PURE__ */ tn(P), ws = /* @__PURE__ */ nn(P), Ts = /* @__PURE__ */ rn(P);
// node_modules/zod/v4/classic/schemas.js
function Es() {
	T.localeError || E(na());
}
function Ds() {
	T.memoizer || E({ memoizer: $i() });
}
var F = /*@__PURE__*/ w("ZodType", (e, t) => (Es(), O.init(e, t), e.def = t, e.type = t.type, e), {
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
		return He(this, e, t);
	},
	brand() {
		return this;
	},
	register(e, t) {
		return e.add(this, t), this;
	},
	refine(e, t) {
		return this.check(Uc(e, t));
	},
	superRefine(e, t) {
		return this.check(Wc(e, t));
	},
	overwrite(e) {
		return this.check(/* @__PURE__ */ eo(e));
	},
	optional() {
		return Tc(this);
	},
	exactOptional() {
		return Dc(this);
	},
	nullable() {
		return kc(this);
	},
	nullish() {
		return Tc(kc(this));
	},
	nonoptional(e) {
		return Fc(this, e);
	},
	array() {
		return z(this);
	},
	or(e) {
		return dc([this, e]);
	},
	and(e) {
		return hc(this, e);
	},
	transform(e) {
		return zc(this, Cc(e));
	},
	default(e) {
		return jc(this, e);
	},
	prefault(e) {
		return Nc(this, e);
	},
	catch(e) {
		return Lc(this, e);
	},
	pipe(e) {
		return zc(this, e);
	},
	readonly() {
		return Vc(this);
	},
	describe(e) {
		let t = this.clone();
		return oa.add(t, { description: e }), t;
	},
	meta(...e) {
		if (e.length === 0) return oa.get(this);
		let t = this.clone();
		return oa.add(t, e[0]), t;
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
		return mt(this, "~standard", {
			...ar(this),
			jsonSchema: {
				input: Co(this, "input"),
				output: Co(this, "output")
			}
		});
	},
	set "~standard"(e) {
		S(this, "~standard", e);
	},
	parse: function e(t, n) {
		return ms(this, t, n, { callee: e });
	},
	parseAsync: async function e(t, n) {
		return await hs(this, t, n, { callee: e });
	},
	safeParse(e, t) {
		return gs(this, e, t);
	},
	async safeParseAsync(e, t) {
		return _s(this, e, t);
	},
	get spa() {
		return this?.safeParseAsync;
	},
	set spa(e) {
		S(this, "spa", e);
	},
	validate(e, t) {
		return qt(this, e, t);
	},
	validateAsync(e, t) {
		return Yt(this, e, t);
	},
	encode: function e(t, n) {
		return vs(this, t, n, { callee: e });
	},
	decode: function e(t, n) {
		return ys(this, t, n, { callee: e });
	},
	encodeAsync: async function e(t, n) {
		return await bs(this, t, n, { callee: e });
	},
	decodeAsync: async function e(t, n) {
		return await xs(this, t, n, { callee: e });
	},
	safeEncode(e, t) {
		return Ss(this, e, t);
	},
	safeDecode(e, t) {
		return Cs(this, e, t);
	},
	async safeEncodeAsync(e, t) {
		return ws(this, e, t);
	},
	async safeDecodeAsync(e, t) {
		return Ts(this, e, t);
	},
	toJSONSchema(e) {
		return So(this, {})(e);
	},
	get description() {
		return oa.get(this)?.description;
	},
	get _def() {
		return this._zod.def;
	}
}), Os = /*@__PURE__*/ w("_ZodString", (e, t) => {
	or.init(e, t), F.init(e, t), e._zod.processJSONSchema = (t, n, r) => Ro(e, t, n, r);
}, /*@__PURE__*/ ht({
	format: (e) => N(e).format ?? null,
	minLength: (e) => N(e).minimum ?? null,
	maxLength: (e) => N(e).maximum ?? null
}, {
	regex(...e) {
		return this.check(/* @__PURE__ */ Ja(...e));
	},
	includes(...e) {
		return this.check(/* @__PURE__ */ Za(...e));
	},
	startsWith(...e) {
		return this.check(/* @__PURE__ */ Qa(...e));
	},
	endsWith(...e) {
		return this.check(/* @__PURE__ */ $a(...e));
	},
	min(...e) {
		return this.check(/* @__PURE__ */ Ka(...e));
	},
	max(...e) {
		return this.check(/* @__PURE__ */ Ga(...e));
	},
	length(...e) {
		return this.check(/* @__PURE__ */ qa(...e));
	},
	nonempty(...e) {
		return this.check(/* @__PURE__ */ Ka(1, ...e));
	},
	lowercase(e) {
		return this.check(/* @__PURE__ */ Ya(e));
	},
	uppercase(e) {
		return this.check(/* @__PURE__ */ Xa(e));
	},
	trim() {
		return this.check(/* @__PURE__ */ no());
	},
	normalize(...e) {
		return this.check(/* @__PURE__ */ to(...e));
	},
	toLowerCase() {
		return this.check(/* @__PURE__ */ ro());
	},
	toUpperCase() {
		return this.check(/* @__PURE__ */ io());
	},
	slugify() {
		return this.check(/* @__PURE__ */ ao());
	}
})), ks = /*@__PURE__*/ w("ZodString", (e, t) => {
	or.init(e, t), Os.init(e, t);
}, {
	email(e) {
		return this.check(/* @__PURE__ */ la(Ps, e));
	},
	url(e) {
		return this.check(/* @__PURE__ */ ha(Ls, e));
	},
	jwt(e) {
		return this.check(/* @__PURE__ */ Aa(Qs, e));
	},
	emoji(e) {
		return this.check(/* @__PURE__ */ ga(Rs, e));
	},
	guid(e) {
		return this.check(/* @__PURE__ */ ua(Fs, e));
	},
	uuid(e) {
		return this.check(/* @__PURE__ */ da(Is, e));
	},
	uuidv4(e) {
		return this.check(/* @__PURE__ */ fa(Is, e));
	},
	uuidv6(e) {
		return this.check(/* @__PURE__ */ pa(Is, e));
	},
	uuidv7(e) {
		return this.check(/* @__PURE__ */ ma(Is, e));
	},
	nanoid(e) {
		return this.check(/* @__PURE__ */ _a(zs, e));
	},
	cuid(e) {
		return this.check(/* @__PURE__ */ va(Bs, e));
	},
	cuid2(e) {
		return this.check(/* @__PURE__ */ ya(Vs, e));
	},
	ulid(e) {
		return this.check(/* @__PURE__ */ ba(Hs, e));
	},
	base64(e) {
		return this.check(/* @__PURE__ */ Da(Ys, e));
	},
	base64url(e) {
		return this.check(/* @__PURE__ */ Oa(Xs, e));
	},
	xid(e) {
		return this.check(/* @__PURE__ */ xa(Us, e));
	},
	ksuid(e) {
		return this.check(/* @__PURE__ */ Sa(Ws, e));
	},
	ipv4(e) {
		return this.check(/* @__PURE__ */ Ca(Gs, e));
	},
	ipv6(e) {
		return this.check(/* @__PURE__ */ wa(Ks, e));
	},
	cidrv4(e) {
		return this.check(/* @__PURE__ */ Ta(qs, e));
	},
	cidrv6(e) {
		return this.check(/* @__PURE__ */ Ea(Js, e));
	},
	e164(e) {
		return this.check(/* @__PURE__ */ ka(Zs, e));
	},
	datetime(e) {
		return this.check(/* @__PURE__ */ ja(As, e));
	},
	date(e) {
		return this.check(/* @__PURE__ */ Ma(js, e));
	},
	time(e) {
		return this.check(/* @__PURE__ */ Na(Ms, e));
	},
	duration(e) {
		return this.check(/* @__PURE__ */ Pa(Ns, e));
	}
});
function I(e) {
	return /* @__PURE__ */ ca(ks, e);
}
var L = /*@__PURE__*/ w("ZodStringFormat", (e, t) => {
	k.init(e, t), Os.init(e, t);
}), As = /*@__PURE__*/ w("ZodISODateTime", (e, t) => {
	Tr.init(e, t), L.init(e, t);
}), js = /*@__PURE__*/ w("ZodISODate", (e, t) => {
	Er.init(e, t), L.init(e, t);
}), Ms = /*@__PURE__*/ w("ZodISOTime", (e, t) => {
	Dr.init(e, t), L.init(e, t);
}), Ns = /*@__PURE__*/ w("ZodISODuration", (e, t) => {
	Or.init(e, t), L.init(e, t);
}), Ps = /*@__PURE__*/ w("ZodEmail", (e, t) => {
	lr.init(e, t), L.init(e, t);
}), Fs = /*@__PURE__*/ w("ZodGUID", (e, t) => {
	sr.init(e, t), L.init(e, t);
}), Is = /*@__PURE__*/ w("ZodUUID", (e, t) => {
	cr.init(e, t), L.init(e, t);
}), Ls = /*@__PURE__*/ w("ZodURL", (e, t) => {
	_r.init(e, t), L.init(e, t);
}), Rs = /*@__PURE__*/ w("ZodEmoji", (e, t) => {
	vr.init(e, t), L.init(e, t);
}), zs = /*@__PURE__*/ w("ZodNanoID", (e, t) => {
	yr.init(e, t), L.init(e, t);
}), Bs = /*@__PURE__*/ w("ZodCUID", (e, t) => {
	br.init(e, t), L.init(e, t);
}), Vs = /*@__PURE__*/ w("ZodCUID2", (e, t) => {
	xr.init(e, t), L.init(e, t);
}), Hs = /*@__PURE__*/ w("ZodULID", (e, t) => {
	Sr.init(e, t), L.init(e, t);
}), Us = /*@__PURE__*/ w("ZodXID", (e, t) => {
	Cr.init(e, t), L.init(e, t);
}), Ws = /*@__PURE__*/ w("ZodKSUID", (e, t) => {
	wr.init(e, t), L.init(e, t);
}), Gs = /*@__PURE__*/ w("ZodIPv4", (e, t) => {
	kr.init(e, t), L.init(e, t);
}), Ks = /*@__PURE__*/ w("ZodIPv6", (e, t) => {
	Mr.init(e, t), L.init(e, t);
}), qs = /*@__PURE__*/ w("ZodCIDRv4", (e, t) => {
	Nr.init(e, t), L.init(e, t);
}), Js = /*@__PURE__*/ w("ZodCIDRv6", (e, t) => {
	Fr.init(e, t), L.init(e, t);
}), Ys = /*@__PURE__*/ w("ZodBase64", (e, t) => {
	Rr.init(e, t), L.init(e, t);
}), Xs = /*@__PURE__*/ w("ZodBase64URL", (e, t) => {
	Vr.init(e, t), L.init(e, t);
}), Zs = /*@__PURE__*/ w("ZodE164", (e, t) => {
	Hr.init(e, t), L.init(e, t);
}), Qs = /*@__PURE__*/ w("ZodJWT", (e, t) => {
	Wr.init(e, t), L.init(e, t);
}), $s = /*@__PURE__*/ w("ZodNumber", (e, t) => {
	Gr.init(e, t), F.init(e, t), e._zod.processJSONSchema = (t, n, r) => zo(e, t, n, r), e.isFinite = !0;
}, /*@__PURE__*/ ht({
	minValue: (e) => {
		let { minimum: t, exclusiveMinimum: n } = N(e);
		return Math.max(t ?? -1e400, n ?? -1e400);
	},
	maxValue: (e) => {
		let { maximum: t, exclusiveMaximum: n } = N(e);
		return Math.min(t ?? 1e400, n ?? 1e400);
	},
	isInt: (e) => {
		let { isInt: t, multipleOf: n } = N(e);
		return !!t || !!n?.some(Number.isSafeInteger);
	},
	format: (e) => N(e).format ?? null
}, {
	gt(e, t) {
		return this.check(/* @__PURE__ */ Ha(e, t));
	},
	gte(e, t) {
		return this.check(/* @__PURE__ */ Ua(e, t));
	},
	min(e, t) {
		return this.check(/* @__PURE__ */ Ua(e, t));
	},
	lt(e, t) {
		return this.check(/* @__PURE__ */ Ba(e, t));
	},
	lte(e, t) {
		return this.check(/* @__PURE__ */ Va(e, t));
	},
	max(e, t) {
		return this.check(/* @__PURE__ */ Va(e, t));
	},
	int(e) {
		return this.check(nc(e));
	},
	safe(e) {
		return this.check(nc(e));
	},
	positive(e) {
		return this.check(/* @__PURE__ */ Ha(0, e));
	},
	nonnegative(e) {
		return this.check(/* @__PURE__ */ Ua(0, e));
	},
	negative(e) {
		return this.check(/* @__PURE__ */ Ba(0, e));
	},
	nonpositive(e) {
		return this.check(/* @__PURE__ */ Va(0, e));
	},
	multipleOf(e, t) {
		return this.check(/* @__PURE__ */ Wa(e, t));
	},
	step(e, t) {
		return this.check(/* @__PURE__ */ Wa(e, t));
	},
	finite() {
		return this;
	}
}));
function ec(e) {
	return /* @__PURE__ */ Fa($s, e);
}
var tc = /*@__PURE__*/ w("ZodNumberFormat", (e, t) => {
	Kr.init(e, t), $s.init(e, t);
});
function nc(e) {
	return /* @__PURE__ */ Ia(tc, e);
}
var rc = /*@__PURE__*/ w("ZodBoolean", (e, t) => {
	qr.init(e, t), F.init(e, t), e._zod.processJSONSchema = (t, n, r) => Bo(e, t, n, r);
});
function R(e) {
	return /* @__PURE__ */ La(rc, e);
}
var ic = /*@__PURE__*/ w("ZodUnknown", (e, t) => {
	Jr.init(e, t), F.init(e, t), e._zod.processJSONSchema = (e, t, n) => void 0;
});
function ac() {
	return /* @__PURE__ */ Ra(ic);
}
var oc = /*@__PURE__*/ w("ZodNever", (e, t) => {
	Yr.init(e, t), F.init(e, t), e._zod.processJSONSchema = (t, n, r) => Vo(e, t, n, r);
});
function sc(e) {
	return /* @__PURE__ */ za(oc, e);
}
var cc = /*@__PURE__*/ w("ZodArray", (e, t) => {
	Ds(), $r.init(e, t), F.init(e, t), e._zod.processJSONSchema = (t, n, r) => Ko(e, t, n, r), e.element = t.element;
}, {
	min(e, t) {
		return this.check(/* @__PURE__ */ Ka(e, t));
	},
	nonempty(e) {
		return this.check(/* @__PURE__ */ Ka(1, e));
	},
	max(e, t) {
		return this.check(/* @__PURE__ */ Ga(e, t));
	},
	length(e, t) {
		return this.check(/* @__PURE__ */ qa(e, t));
	},
	unwrap() {
		return this.element;
	}
});
function z(e, t) {
	return /* @__PURE__ */ oo(cc, e, t);
}
var lc = /*@__PURE__*/ w("ZodObject", (e, t) => {
	Ds(), ai.init(e, t), F.init(e, t), e._zod.processJSONSchema = (t, n, r) => Jo(e, t, n, r), xt(e, "shape", (e) => e._zod.def.shape, !1);
}, {
	keyof() {
		return V(Object.keys(this._zod.def.shape));
	},
	catchall(e) {
		return this.clone(y(this._zod.def, { catchall: e }));
	},
	passthrough() {
		return this.clone(y(this._zod.def, { catchall: ac() }));
	},
	loose() {
		return this.clone(y(this._zod.def, { catchall: ac() }));
	},
	strict() {
		return this.clone(y(this._zod.def, { catchall: sc() }));
	},
	strip() {
		return this.clone(y(this._zod.def, { catchall: void 0 }));
	},
	extend(e) {
		return Xe(this, e);
	},
	safeExtend(e) {
		return Qe(this, e);
	},
	merge(e) {
		return $e(this, e);
	},
	pick(e) {
		return qe(this, e);
	},
	omit(e) {
		return Ye(this, e);
	},
	partial(...e) {
		return et(wc, this, e[0]);
	},
	exactPartial(...e) {
		return et(Ec, this, e[0], "exactPartial");
	},
	required(...e) {
		return tt(Pc, this, e[0]);
	}
});
function B(e, t) {
	return new lc({
		type: "object",
		shape: e,
		catchall: sc(),
		...b(t)
	});
}
var uc = /*@__PURE__*/ w("ZodUnion", (e, t) => {
	si.init(e, t), F.init(e, t), e._zod.processJSONSchema = (t, n, r) => Yo(e, t, n, r), e.options = t.options;
});
function dc(e, t) {
	return new uc({
		type: "union",
		options: e,
		...b(t)
	});
}
var fc = /*@__PURE__*/ w("ZodDiscriminatedUnion", (e, t) => {
	uc.init(e, t), li.init(e, t);
});
function pc(e, t, n) {
	return new fc({
		type: "union",
		options: t,
		discriminator: e,
		...b(n)
	});
}
var mc = /*@__PURE__*/ w("ZodIntersection", (e, t) => {
	ui.init(e, t), F.init(e, t), e._zod.processJSONSchema = (t, n, r) => Xo(e, t, n, r);
});
function hc(e, t) {
	return new mc({
		type: "intersection",
		left: e,
		right: t
	});
}
var gc = /*@__PURE__*/ w("ZodTuple", (e, t) => {
	Ds(), pi.init(e, t), F.init(e, t), e._zod.processJSONSchema = (t, n, r) => Zo(e, t, n, r);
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
			items: e.items.map((e) => new wc({
				type: "optional",
				innerType: e
			}))
		});
	}
});
function _c(e, t, n) {
	let r = t instanceof O;
	return new gc({
		type: "tuple",
		items: e,
		rest: r ? t : null,
		...b(r ? n : t)
	});
}
var vc = /*@__PURE__*/ w("ZodRecord", (e, t) => {
	Ds(), _i.init(e, t), F.init(e, t), e._zod.processJSONSchema = (t, n, r) => ts(e, t, n, r), e.keyType = t.keyType, e.valueType = t.valueType;
});
function yc(e, t, n) {
	return !t || !t._zod ? new vc({
		type: "record",
		keyType: I(),
		valueType: e,
		...b(t)
	}) : new vc({
		type: "record",
		keyType: e,
		valueType: t,
		...b(n)
	});
}
var bc = /*@__PURE__*/ w("ZodEnum", (e, t) => {
	vi.init(e, t), F.init(e, t), e._zod.processJSONSchema = (t, n, r) => Ho(e, t, n, r), e.enum = t.entries, e.options = [...e._zod.values];
	let n = new Set(Object.keys(t.entries));
	e.extract = (e, r) => {
		let i = {};
		for (let r of e) if (n.has(r)) i[r] = t.entries[r];
		else throw Error(`Key ${r} not found in enum`);
		return new bc({
			...t,
			checks: [],
			...b(r),
			entries: i
		});
	}, e.exclude = (e, r) => {
		let i = { ...t.entries };
		for (let t of e) if (n.has(t)) delete i[t];
		else throw Error(`Key ${t} not found in enum`);
		return new bc({
			...t,
			checks: [],
			...b(r),
			entries: i
		});
	};
});
function V(e, t) {
	return new bc({
		type: "enum",
		entries: Array.isArray(e) ? Object.fromEntries(e.map((e) => [e, e])) : e,
		...b(t)
	});
}
var xc = /*@__PURE__*/ w("ZodLiteral", (e, t) => {
	yi.init(e, t), F.init(e, t), e._zod.processJSONSchema = (t, n, r) => Uo(e, t, n, r), e.values = new Set(t.values), Object.defineProperty(e, "value", { get() {
		if (t.values.length > 1) throw Error("This schema contains multiple valid literal values. Use `.values` instead.");
		return t.values[0];
	} });
});
function H(e, t) {
	return new xc({
		type: "literal",
		values: Array.isArray(e) ? e : [e],
		...b(t)
	});
}
var Sc = /*@__PURE__*/ w("ZodTransform", (e, t) => {
	Ds(), bi.init(e, t), F.init(e, t), e._zod.processJSONSchema = (t, n, r) => Go(e, t, n, r), e._zod.parse = (n, r) => {
		if (r.direction === "backward") throw new kt(e.constructor.name);
		n.addIssue = (r) => {
			if (typeof r == "string") n.issues.push(ft(r, n.value, t));
			else {
				let t = r;
				t.fatal && (t.continue = !1), t.code ??= "custom", "input" in t || (t.input = n.value), t.inst ??= e, n.issues.push(ft(t));
			}
		};
		let i = t.transform(n.value, n);
		return i instanceof Promise ? i.then((e) => (n.value = e, n)) : (n.value = i, n);
	};
});
function Cc(e) {
	return new Sc({
		type: "transform",
		transform: e
	});
}
var wc = /*@__PURE__*/ w("ZodOptional", (e, t) => {
	Si.init(e, t), F.init(e, t), e._zod.processJSONSchema = (t, n, r) => ds(e, t, n, r), e.unwrap = () => e._zod.def.innerType;
});
function Tc(e) {
	return new wc({
		type: "optional",
		innerType: e
	});
}
var Ec = /*@__PURE__*/ w("ZodExactOptional", (e, t) => {
	Ci.init(e, t), F.init(e, t), e._zod.processJSONSchema = (t, n, r) => ds(e, t, n, r), e.unwrap = () => e._zod.def.innerType;
});
function Dc(e) {
	return new Ec({
		type: "optional",
		innerType: e
	});
}
var Oc = /*@__PURE__*/ w("ZodNullable", (e, t) => {
	wi.init(e, t), F.init(e, t), e._zod.processJSONSchema = (t, n, r) => ns(e, t, n, r), e.unwrap = () => e._zod.def.innerType;
});
function kc(e) {
	return new Oc({
		type: "nullable",
		innerType: e
	});
}
var Ac = /*@__PURE__*/ w("ZodDefault", (e, t) => {
	Ti.init(e, t), F.init(e, t), e._zod.processJSONSchema = (t, n, r) => os(e, t, n, r), e.unwrap = () => e._zod.def.innerType, e.removeDefault = e.unwrap;
});
function jc(e, t) {
	return new Ac({
		type: "default",
		innerType: e,
		get defaultValue() {
			return typeof t == "function" ? t() : ze(t);
		}
	});
}
var Mc = /*@__PURE__*/ w("ZodPrefault", (e, t) => {
	Di.init(e, t), F.init(e, t), e._zod.processJSONSchema = (t, n, r) => ss(e, t, n, r), e.unwrap = () => e._zod.def.innerType;
});
function Nc(e, t) {
	return new Mc({
		type: "prefault",
		innerType: e,
		get defaultValue() {
			return typeof t == "function" ? t() : ze(t);
		}
	});
}
var Pc = /*@__PURE__*/ w("ZodNonOptional", (e, t) => {
	Oi.init(e, t), F.init(e, t), e._zod.processJSONSchema = (t, n, r) => rs(e, t, n, r), e.unwrap = () => e._zod.def.innerType;
});
function Fc(e, t) {
	return new Pc({
		type: "nonoptional",
		innerType: e,
		...b(t)
	});
}
var Ic = /*@__PURE__*/ w("ZodCatch", (e, t) => {
	ji.init(e, t), F.init(e, t), e._zod.processJSONSchema = (t, n, r) => cs(e, t, n, r), e.unwrap = () => e._zod.def.innerType, e.removeCatch = e.unwrap;
});
function Lc(e, t) {
	return new Ic({
		type: "catch",
		innerType: e,
		catchValue: typeof t == "function" ? t : Ct(t)
	});
}
var Rc = /*@__PURE__*/ w("ZodPipe", (e, t) => {
	Mi.init(e, t), F.init(e, t), e._zod.processJSONSchema = (t, n, r) => ls(e, t, n, r), e.in = t.in, e.out = t.out;
});
function zc(e, t) {
	return new Rc({
		type: "pipe",
		in: e,
		out: t
	});
}
var Bc = /*@__PURE__*/ w("ZodReadonly", (e, t) => {
	Pi.init(e, t), F.init(e, t), e._zod.processJSONSchema = (t, n, r) => us(e, t, n, r), e.unwrap = () => e._zod.def.innerType;
});
function Vc(e) {
	return new Bc({
		type: "readonly",
		innerType: e
	});
}
var Hc = /*@__PURE__*/ w("ZodCustom", (e, t) => {
	Ii.init(e, t), F.init(e, t), e._zod.processJSONSchema = (t, n, r) => Wo(e, t, n, r);
});
function Uc(e, t = {}) {
	return /* @__PURE__ */ so(Hc, e, t);
}
function Wc(e, t) {
	return /* @__PURE__ */ co(e, t);
}
// src/zod-setup.ts
E({ jitless: !0 });
// package.json
var Gc = "0.1.4", Kc = (e) => ({
	ok: !1,
	problems: [`file: ${e}`]
});
function qc(e) {
	if (e.length > 262144) return Kc("larger than 256 KB");
	let t;
	try {
		t = new TextDecoder("utf-8", {
			fatal: !0,
			ignoreBOM: !0
		}).decode(e);
	} catch {
		return Kc("not valid UTF-8 text");
	}
	let n;
	try {
		n = JSON.parse(t);
	} catch (e) {
		return Kc(`not valid JSON (${e.message})`);
	}
	let r;
	try {
		r = Jc(t);
	} catch {
		return Kc("nested more than 32 levels deep");
	}
	return r === null ? Xc(n) ? Kc("contains invalid Unicode (a lone surrogate)") : {
		ok: !0,
		json: n
	} : Kc(`the key "${r}" appears twice in one object`);
}
function Jc(e) {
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
var Yc = /[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/;
function Xc(e) {
	return typeof e == "string" ? Yc.test(e) : Array.isArray(e) ? e.some(Xc) : e && typeof e == "object" ? Object.entries(e).some(([e, t]) => Yc.test(e) || Xc(t)) : !1;
}
// src/schema/text.ts
var Zc = /[\u007f-\u009f\u00ad\u034f\u061c\u115f-\u1160\u17b4-\u17b5\u180e\u200b-\u200f\u2028-\u202e\u2060-\u206f\u2800\u3164\ufeff\uffa0\ufff9-\ufffb]|[\u{e0000}-\u{e007f}]/u, U = (e) => !Zc.test(e);
V([
	"weather",
	"calendar",
	"countdown",
	"note",
	"battery",
	"media",
	"worldclock",
	"launch"
]);
var W = V([
	"small",
	"detailed",
	"bold"
]), Qc = "no hidden or right-to-left control characters", $c = (e) => I().max(e).regex(/^[^\u0000-\u001f]*$/, "no control characters").refine(U, Qc), el = I().min(1).max(40).regex(/^[^\u0000-\u001f ]([^\u0000-\u001f]*[^\u0000-\u001f ])?$/, "1 to 40 characters, no control characters, no space at either end").refine(U, Qc), tl = I().regex(/^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/, "a date like 2027-06-30").refine((e) => {
	let [t, n, r] = e.split("-").map(Number), i = new Date(Date.UTC(t, n - 1, r));
	return i.getUTCMonth() === n - 1 && i.getUTCDate() === r;
}, "a date that exists on the calendar"), nl = I().max(40).regex(/^[A-Za-z][A-Za-z_]*(\/[A-Za-z0-9_+-]+){0,2}$/, "a time zone like Asia/Tokyo"), rl = V([
	"frame",
	"round",
	"sticker"
]), il = pc("kind", [
	B({
		kind: H("weather"),
		look: W,
		units: V(["c", "f"])
	}),
	B({
		kind: H("calendar"),
		look: W,
		weekStart: V(["monday", "sunday"])
	}),
	B({
		kind: H("countdown"),
		look: W,
		label: el,
		date: tl
	}),
	B({
		kind: H("note"),
		look: W,
		text: $c(200)
	}),
	B({
		kind: H("battery"),
		look: W
	}),
	B({
		kind: H("media"),
		look: W
	}),
	B({
		kind: H("worldclock"),
		look: W,
		zones: z(nl).min(1).max(4)
	}),
	B({
		kind: H("launch"),
		look: W
	}),
	B({
		kind: H("picture"),
		look: W,
		asset: I().max(40).regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "lowercase words joined by dashes"),
		shape: rl,
		tilt: ec().int().min(-20).max(20).optional()
	})
]), al = V(["classic", "pop"]);
function ol(e, t, n, r) {
	return B({
		...e,
		type: H("widget"),
		style: B({
			background: t,
			text: t,
			accent: t,
			radius: n,
			font: r,
			face: al.optional()
		}),
		props: il
	});
}
var sl = {
	background: "color",
	text: "color",
	accent: "color",
	radius: "radius",
	font: "typography"
}, cl = I().regex(/^#[0-9a-f]{6}$/i, "a colour like #5fe3cf"), ll = I().min(1).max(40).regex(/^[^\u0000-\u001f ]([^\u0000-\u001f]*[^\u0000-\u001f ])?$/, "1 to 40 characters, no control characters, no space at either end"), G = I().max(40).regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "lowercase words joined by dashes"), ul = I().max(20).regex(/^\d+\.\d+\.\d+$/, "a version like 1.0.0"), K = (e, t) => nc().min(e).max(t), dl = (e) => !/^(con|prn|aux|nul|com[1-9\u00b9\u00b2\u00b3]|lpt[1-9\u00b9\u00b2\u00b3]|conin\$|conout\$)$/i.test(e.split(".")[0].trimEnd()), fl = (e, t) => I().max(80).regex(RegExp(`^[a-z0-9][a-z0-9._-]*\\.(${e})$`, "i"), `a file name like ${t}`).refine(dl, "a reserved Windows name"), pl = fl("jpe?g|png|webp", "midnight-city.jpg"), ml = /^\{([a-z]+)\.([a-z0-9]+(?:-[a-z0-9]+)*)\}$/, hl = ml.source.slice(1, -1), q = I().regex(RegExp(`^(#[0-9a-fA-F]{6}|${hl})$`), "a colour like #5fe3cf, or a token link like {color.accent}"), J = dc([K(0, 48), I().regex(ml, "a token link like {radius.md}")]), gl = V([
	"system",
	"rounded",
	"serif",
	"mono",
	"tech",
	"display",
	"handwritten",
	"condensed",
	"modern",
	"geometric",
	"inter",
	"poppins",
	"montserrat",
	"dmsans",
	"jetbrains",
	"bebas",
	"pixel"
]), _l = [
	"display",
	"handwritten",
	"condensed",
	"modern",
	"geometric"
], vl = [
	"inter",
	"poppins",
	"montserrat",
	"dmsans",
	"jetbrains",
	"bebas"
], yl = ["pixel"], bl = dc([gl, I().regex(ml, "a token link like {typography.ui}")]), xl = V([
	"cover",
	"contain",
	"center",
	"tile"
]), Sl = V([
	"top-left",
	"top-center",
	"top-right",
	"center-left",
	"center",
	"center-right",
	"bottom-left",
	"bottom-center",
	"bottom-right"
]), Cl = V(["above-windows", "desktop"]), wl = dc([K(1, 1e4), H("auto")]), Tl = B({
	anchor: Sl,
	x: K(-1e4, 1e4),
	y: K(-1e4, 1e4),
	width: wl,
	height: wl
}), El = (e) => U(e) && e.split("\\").slice(1).filter(Boolean).every((e) => dl(e) && !/[ .]$/.test(e)), Dl = I().max(260).regex(/^[a-z]:\\[^<>"|?*:\u0000-\u001f]+\.(exe|lnk)$/i, "a full path to an .exe or .lnk file").refine(El, "a path with no device names (like nul or com1), no name ending in a space or dot, and no hidden characters"), Ol = I().max(260).regex(/^\/[^\u0000-\u001f\u007f]*[^/\u0000-\u001f\u007f]\.app$/i, "a full path to an .app, like /Applications/Notes.app").refine((e) => U(e) && !e.split("/").some((e) => e === "..") && !e.split("/").slice(0, -1).some((e) => /\.app$/i.test(e)), "a path with no .. , no .app folder inside another and no hidden characters"), kl = B({
	name: ll.refine(U, "a name with no hidden characters"),
	path: I().max(260).superRefine((e, t) => {
		let n = (e.startsWith("/") ? Ol : Dl).safeParse(e);
		if (!n.success) for (let e of n.error.issues) t.addIssue({
			code: "custom",
			message: e.message
		});
	})
}), Y = {
	id: G,
	display: G,
	layer: Cl,
	frame: Tl
}, Al = B({
	...Y,
	type: H("dock"),
	style: B({
		background: q,
		accent: q,
		radius: J
	}),
	props: B({
		iconSize: K(32, 80),
		autoHide: R(),
		pinned: z(kl).max(24),
		magnify: K(110, 200).optional()
	})
}), jl = B({
	...Y,
	type: H("clock"),
	style: B({
		color: q,
		font: bl
	}),
	props: B({
		hour12: R(),
		showDate: R(),
		face: V([
			"digital",
			"stacked",
			"analog",
			"ring",
			"lcd"
		]).optional()
	})
}), Ml = B({
	background: q,
	accent: q,
	radius: J
}), Nl = V([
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
]), Pl = V([
	"start",
	"search",
	"apps",
	"tray",
	"clock"
]), Fl = B({
	...Y,
	type: H("taskbar"),
	style: B({
		background: q,
		accent: q,
		text: q,
		radius: J
	}),
	props: B({
		position: V(["bottom", "top"]),
		height: K(32, 64),
		labels: R(),
		centered: R(),
		autoHide: R(),
		look: V(["bar", "pills"]).optional(),
		items: z(Pl).max(5).refine((e) => new Set(e).size === e.length, "each item once").optional(),
		trayIcons: z(Nl).max(10).refine((e) => new Set(e).size === e.length, "each icon once").optional()
	})
}), Il = V([
	"alt+space",
	"ctrl+space",
	"ctrl+alt+space",
	"win+shift+space"
]), Ll = B({
	...Y,
	type: H("launcher"),
	style: B({
		background: q,
		accent: q,
		radius: J,
		font: bl
	}),
	props: B({
		hotkey: Il,
		width: K(480, 900),
		results: K(4, 12),
		webSearch: R()
	})
}), Rl = B({
	...Y,
	type: H("start"),
	style: Ml,
	props: B({
		columns: K(3, 8),
		showRecent: R(),
		pinned: z(kl).max(48)
	})
}), zl = [
	"notifications",
	"language",
	"power"
], Bl = B({
	...Y,
	type: H("tray"),
	style: Ml,
	props: B({
		toggles: z(Nl).max(10).refine((e) => new Set(e).size === e.length, "each toggle once"),
		showMedia: R()
	})
}), Vl = [
	"taskbar",
	"launcher",
	"start",
	"tray"
], Hl = ol(Y, q, J, bl), Ul = B({
	...Y,
	type: H("rail"),
	style: B({
		background: q,
		accent: q,
		text: q,
		radius: J
	}),
	props: B({
		side: V(["left", "right"]),
		width: K(36, 72),
		clock: R(),
		workspaces: K(0, 10),
		autoHide: R()
	})
}), Wl = V([
	"overview",
	"media",
	"performance",
	"workspaces"
]), Gl = V(["win+shift+d", "ctrl+alt+shift+d"]), Kl = B({
	...Y,
	type: H("dashboard"),
	style: B({
		background: q,
		accent: q,
		text: q,
		radius: J,
		font: bl
	}),
	props: B({
		edge: V([
			"top",
			"left",
			"right"
		]),
		tabs: z(Wl).min(1).max(4).refine((e) => new Set(e).size === e.length, "each tab once"),
		hotkey: Gl
	})
}), ql = ["rail", "dashboard"], Jl = B({
	...Y,
	type: H("notifications"),
	style: B({
		background: q,
		accent: q,
		text: q,
		radius: J
	}),
	props: B({ showCalendar: R() })
}), Yl = [
	"media",
	"volume",
	"battery"
], Xl = B({
	...Y,
	type: H("island"),
	style: B({
		background: q,
		accent: q,
		text: q
	}),
	props: B({
		shows: z(V(Yl)).min(1).max(3).refine((e) => new Set(e).size === e.length, "each one once"),
		expandOnHover: R()
	})
}), Zl = ["notifications", "island"], Ql = pc("type", [
	Al,
	jl,
	Fl,
	Ll,
	Rl,
	Bl,
	Hl,
	Ul,
	Kl,
	Jl,
	Xl
]), $l = {
	background: "color",
	accent: "color",
	radius: "radius"
}, eu = {
	dock: { ...$l },
	clock: {
		color: "color",
		font: "typography"
	},
	taskbar: {
		...$l,
		text: "color"
	},
	launcher: {
		...$l,
		font: "typography"
	},
	start: { ...$l },
	tray: { ...$l },
	widget: { ...sl },
	rail: {
		...$l,
		text: "color"
	},
	dashboard: {
		...$l,
		text: "color",
		font: "typography"
	},
	notifications: {
		...$l,
		text: "color"
	},
	island: {
		background: "color",
		accent: "color",
		text: "color"
	}
}, tu = B({
	id: V([
		"side",
		"main-notes",
		"stack",
		"three",
		"wide-centre",
		"grid",
		"focus"
	]),
	gap: dc([
		H(0),
		H(8),
		H(16)
	])
}), nu = B({
	border: q,
	corners: V([
		"default",
		"round",
		"small",
		"square"
	])
}), ru = B(Object.fromEntries([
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
].map((e) => [e, G.optional()]))), iu = B(Object.fromEntries([
	"click",
	"open",
	"close",
	"notify"
].map((e) => [e, G.optional()]))), au = B({
	corner: V([
		"top-left",
		"top-right",
		"bottom-left",
		"bottom-right"
	]),
	iconSize: K(32, 96),
	spacingX: K(0, 64),
	spacingY: K(0, 64),
	label: q,
	labelShadow: R(),
	tint: q,
	tintStrength: K(0, 60)
}), ou = /\.(appinstaller|application|appref-ms|appx|appxbundle|bat|chm|cmd|com|cpl|diagcab|dll|exe|gadget|hta|inf|iso|jar|jnlp|js|jse|library-ms|lnk|msc|msi|msix|msixbundle|msp|pif|ps1|psc1|psm1|reg|scf|scr|sct|search-ms|settingcontent-ms|theme|themepack|url|vbe|vbs|vhd|vhdx|ws|wsc|wsf|wsh|xll)$/i, su = (e) => I().max(e).regex(/^https:\/\/[a-z0-9-]+(\.[a-z0-9-]+)*(:\d{1,5})?(\/[^\s"<>\\^`{|}\u0000-\u001f]*)?$/i, "an https:// web address").refine(U, "an address with no hidden characters"), cu = pc("kind", [
	B({
		kind: H("app"),
		value: Dl
	}),
	B({
		kind: H("folder"),
		value: I().max(260).regex(/^[a-z]:\\([^<>"|?*:\u0000-\u001f]*[^<>"|?*:\u0000-\u001f .])?$/i, "a full path to a folder, like C:\\Users").refine((e) => !ou.test(e.replace(/\\+$/, "")), "a folder, not a file Windows would run").refine(El, "a path with no device names (like nul or com1), no name ending in a space or dot, and no hidden characters")
	}),
	B({
		kind: H("link"),
		value: su(2e3)
	}),
	B({
		kind: H("page"),
		value: G
	})
]), lu = V([
	"ctrl+alt+shift+1",
	"ctrl+alt+shift+2",
	"ctrl+alt+shift+3",
	"ctrl+alt+shift+4",
	"ctrl+alt+shift+5",
	"ctrl+alt+shift+6",
	"ctrl+alt+shift+7",
	"ctrl+alt+shift+8",
	"ctrl+alt+shift+9"
]), uu = B({
	id: G,
	label: ll.refine(U, "a name with no hidden characters"),
	target: cu,
	icon: G.optional(),
	hotkey: lu.optional(),
	col: K(0, 31),
	row: K(0, 31),
	enabled: R()
}), du = B({
	thickness: K(2, 24),
	color: q,
	radius: J
}), fu = B({
	panels: V([
		"spring",
		"glide",
		"still"
	]),
	speed: V([
		"calm",
		"normal",
		"quick"
	])
}), pu = V(["light", "dark"]), mu = B({
	appearance: B({
		windows: pu,
		apps: pu
	}).optional(),
	accent: q.optional(),
	lockScreen: G.optional()
}).refine((e) => Object.values(e).some((e) => e !== void 0), "set at least one of appearance, accent or lockScreen, or leave system out"), hu = B({
	creator: ll.refine(U, "a name with no hidden characters").optional(),
	licence: V([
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
	source: su(300).optional()
}).refine((e) => Object.values(e).some((e) => e !== void 0), "give at least one of creator, licence or source, or leave credit out"), gu = I().regex(/^[0-9a-f]{64}$/, "64 lowercase hex characters"), _u = pc("kind", [
	B({
		id: G,
		kind: H("image"),
		file: pl,
		sha256: gu,
		bytes: K(1, 5e7),
		credit: hu.optional()
	}),
	B({
		id: G,
		kind: H("cursor"),
		file: fl("cur|ani", "arrow.cur"),
		sha256: gu,
		bytes: K(1, 1e6),
		credit: hu.optional()
	}),
	B({
		id: G,
		kind: H("sound"),
		file: fl("wav", "click.wav"),
		sha256: gu,
		bytes: K(1, 2e6),
		credit: hu.optional()
	}),
	B({
		id: G,
		kind: H("icon"),
		file: fl("png|webp|ico", "folder.png"),
		sha256: gu,
		bytes: K(1, 512e3),
		credit: hu.optional()
	})
]), vu = (e) => yc(I().max(32).regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "token names are lowercase words joined by dashes"), e).refine((e) => Object.keys(e).length <= 64, "at most 64 tokens in a group"), yu = B({
	format: H("crackedui.theme"),
	schemaVersion: dc([
		H(1),
		H(2),
		H(3),
		H(4),
		H(5),
		H(6),
		H(7),
		H(8),
		H(9),
		H(10)
	]),
	metadata: B({
		id: G,
		name: ll,
		version: ul,
		author: ll.optional(),
		description: I().max(280).regex(/^[^\u0000-\u001f]*$/, "no control characters").optional(),
		remixOf: B({
			id: I().regex(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/, "a published theme's id"),
			name: ll
		}).optional()
	}),
	compatibility: B({
		minimumAppVersion: ul,
		minimumRuntimeVersion: ul,
		platforms: z(V(["windows", "macos"])).min(1).refine((e) => new Set(e).size === e.length, "each platform once")
	}),
	designTokens: B({
		color: vu(cl),
		typography: vu(gl),
		radius: vu(K(0, 48))
	}),
	assets: z(_u).max(64),
	displays: z(B({
		id: G,
		match: H("primary"),
		wallpaper: B({
			asset: G,
			fit: xl
		})
	})).length(1, "exactly one display for now"),
	components: z(Ql).max(32),
	windows: nu.optional(),
	cursor: ru.optional(),
	sounds: iu.optional(),
	desktop: au.optional(),
	shortcuts: z(uu).max(48).optional(),
	edge: du.optional(),
	motion: fu.optional(),
	layout: tu.optional(),
	system: mu.optional()
});
Object.keys(yu.shape);
var bu = (e) => e.components.some((e) => Vl.includes(e.type)) || e.assets.some((e) => e.kind !== "image") || !!(e.windows || e.cursor || e.sounds), xu = (e) => !!(e.desktop || e.shortcuts) || e.assets.some((e) => e.kind === "icon") || e.components.some((e) => e.type === "widget" || e.type === "tray" && e.props.toggles.some((e) => zl.includes(e)) || e.type === "taskbar" && e.props.look === "pills" || "font" in e.style && _l.includes(e.style.font)) || Object.values(e.designTokens?.typography ?? {}).some((e) => _l.includes(e)), Su = (e) => !!(e.edge || e.motion) || e.components.some((e) => ql.includes(e.type) || e.type === "taskbar" && (e.props.items !== void 0 || e.props.trayIcons !== void 0)), Cu = (e) => !!e.compatibility?.platforms.includes("macos"), wu = (e) => !!e.layout || e.components.some((e) => Zl.includes(e.type) || e.type === "clock" && e.props.face !== void 0 || e.type === "dock" && e.props.magnify !== void 0), Tu = (e) => !!e.system, Eu = (e) => !!e.metadata.remixOf || e.assets.some((e) => e.credit), Du = (e) => e.components.some((e) => "font" in e.style && vl.includes(e.style.font) || e.type === "widget" && e.style.face !== void 0) || Object.values(e.designTokens?.typography ?? {}).some((e) => vl.includes(e)), Ou = (e) => e.components.some((e) => e.type === "widget" && e.props.kind === "picture" || e.type === "clock" && e.props.face === "lcd" || "font" in e.style && yl.includes(e.style.font)) || Object.values(e.designTokens?.typography ?? {}).some((e) => yl.includes(e)), ku = (e, t) => Object.prototype.hasOwnProperty.call(e, t);
function Au(e, t) {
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
	}), e.schemaVersion === 1 && bu(e) && n(["schemaVersion"], "this theme uses theme format 2 parts, so schemaVersion must be 2"), e.schemaVersion < 3 && xu(e) && n(["schemaVersion"], "this theme uses theme format 3 parts, so schemaVersion must be 3"), e.schemaVersion < 4 && Su(e) && n(["schemaVersion"], "this theme uses theme format 4 parts, so schemaVersion must be 4"), e.schemaVersion < 5 && Cu(e) && n(["schemaVersion"], "this theme lists macos, a theme format 5 platform, so schemaVersion must be 5"), e.schemaVersion < 6 && wu(e) && n(["schemaVersion"], "this theme uses theme format 6 parts, so schemaVersion must be 6"), e.schemaVersion < 7 && Tu(e) && n(["schemaVersion"], "this theme sets Windows' own look, a theme format 7 part, so schemaVersion must be 7"), e.schemaVersion < 8 && Eu(e) && n(["schemaVersion"], "this theme uses credit or remixOf, theme format 8 parts, so schemaVersion must be 8"), e.schemaVersion < 9 && Du(e) && n(["schemaVersion"], "this theme uses a theme format 9 font or widget face, so schemaVersion must be 9"), e.schemaVersion < 10 && Ou(e) && n(["schemaVersion"], "this theme uses a picture widget, the LCD clock or the pixel font, theme format 10 parts, so schemaVersion must be 10"), e.components.forEach((e, t) => {
		if (e.type !== "widget" || e.props.kind !== "picture") return;
		let r = o(e.props.asset);
		r ? r !== "image" && n([
			"components",
			t,
			"props",
			"asset"
		], `"${e.props.asset}" is a ${r}, not a picture`) : n([
			"components",
			t,
			"props",
			"asset"
		], `no asset called "${e.props.asset}"`);
	});
	for (let t of [
		...Vl,
		...ql,
		...Zl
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
		let i = r === void 0 ? null : ml.exec(r);
		i && i[1] !== "color" ? n(t, `links to ${r}, but ${t[t.length - 1]} needs a color token`) : i && !ku(e.designTokens.color, i[2]) && n(t, `there's no token called ${r}`);
	};
	c(["windows", "border"], e.windows?.border), c(["desktop", "label"], e.desktop?.label), c(["desktop", "tint"], e.desktop?.tint), c(["edge", "color"], e.edge?.color), c(["system", "accent"], e.system?.accent);
	let l = e.system?.lockScreen, u = l === void 0 ? null : o(l) ?? "missing";
	u === "missing" ? n(["system", "lockScreen"], `no asset called "${l}"`) : u && u !== "image" && n(["system", "lockScreen"], `"${l}" is a ${u}, not a picture`);
	let d = typeof e.edge?.radius == "string" ? ml.exec(e.edge.radius) : null;
	d && d[1] !== "radius" ? n(["edge", "radius"], `links to ${e.edge.radius}, but radius needs a radius token`) : d && !ku(e.designTokens.radius, d[2]) && n(["edge", "radius"], `there's no token called ${e.edge.radius}`);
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
	});
	let g = (e) => e.type === "widget" && e.props.kind === "picture";
	e.components.filter((e) => e.type === "widget" && !g(e)).length > 8 && n(["components"], "at most 8 widgets"), e.components.filter(g).length > 12 && n(["components"], "at most 12 pictures"), e.components.forEach((t, r) => {
		e.displays.some((e) => e.id === t.display) || n([
			"components",
			r,
			"display"
		], `no display called "${t.display}"`);
		for (let [i, a] of Object.entries(t.style)) {
			let o = typeof a == "string" ? ml.exec(a) : null;
			if (!o) continue;
			let s = eu[t.type][i];
			o[1] === s ? ku(e.designTokens[s], o[2]) || n([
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
var ju = yu.superRefine(Au), Mu = (e, t) => {
	let [n, r] = [e, t].map((e) => e.split(".").map(Number));
	for (let e = 0; e < 3; e++) if (n[e] !== r[e]) return n[e] > r[e];
	return !1;
};
function Nu(e) {
	if (!e || typeof e != "object" || Array.isArray(e)) return "file: not a theme (expected a JSON object)";
	let t = e;
	if (t.format !== "crackedui.theme") return "format: not a QloudUI theme (expected \"crackedui.theme\")";
	if (typeof t.schemaVersion == "number" && t.schemaVersion > 10) return `schemaVersion: made for a newer QloudUI (theme format ${t.schemaVersion}). Update QloudUI to open it.`;
	let n = t.compatibility && typeof t.compatibility == "object" ? t.compatibility.minimumAppVersion : void 0;
	return typeof n == "string" && /^\d+\.\d+\.\d+$/.test(n) && Mu(n, "0.1.4") ? `compatibility.minimumAppVersion: needs QloudUI ${n} or newer (this is ${Gc})` : null;
}
function Pu(e) {
	let t = Nu(e);
	if (t) return {
		ok: !1,
		problems: [t]
	};
	let n = ju.safeParse(e);
	return n.success ? {
		ok: !0,
		theme: n.data
	} : {
		ok: !1,
		problems: n.error.issues.map((e) => `${e.path.join(".") || "file"}: ${e.message}`)
	};
}
var Fu = Object.values(/* @__PURE__ */ Object.assign({
	"../../resources/default-themes/arena.json": e,
	"../../resources/default-themes/catppuccin-mocha.json": t,
	"../../resources/default-themes/cloud-nine.json": n,
	"../../resources/default-themes/cumulus.json": r,
	"../../resources/default-themes/ink-paper.json": i,
	"../../resources/default-themes/lofi-room.json": a,
	"../../resources/default-themes/midnight-city.json": o,
	"../../resources/default-themes/study-os.json": s
})).map((e) => ju.parse(e));
Object.values(/* @__PURE__ */ Object.assign({
	"../../resources/premium-themes/aero-dream.json": c,
	"../../resources/premium-themes/attic-rain.json": l,
	"../../resources/premium-themes/blue-hour.json": u,
	"../../resources/premium-themes/cherry-counter.json": d,
	"../../resources/premium-themes/chrome-rose.json": f,
	"../../resources/premium-themes/cloud-laundry.json": p,
	"../../resources/premium-themes/cobalt-console.json": m,
	"../../resources/premium-themes/corner-shop.json": h,
	"../../resources/premium-themes/desk-grid.json": g,
	"../../resources/premium-themes/frost-lab.json": ee,
	"../../resources/premium-themes/garden-day.json": te,
	"../../resources/premium-themes/hi-fi-hour.json": ne,
	"../../resources/premium-themes/ink-frame.json": re,
	"../../resources/premium-themes/lake-cabin.json": ie,
	"../../resources/premium-themes/lantern-ferry.json": ae,
	"../../resources/premium-themes/lilac-letter.json": oe,
	"../../resources/premium-themes/night-chart.json": se,
	"../../resources/premium-themes/night-garage.json": ce,
	"../../resources/premium-themes/pastel-pop.json": le,
	"../../resources/premium-themes/pilot-seat.json": ue,
	"../../resources/premium-themes/pixel-night.json": de,
	"../../resources/premium-themes/save-point.json": fe,
	"../../resources/premium-themes/seaside-stop.json": pe,
	"../../resources/premium-themes/strawberry-milk.json": me,
	"../../resources/premium-themes/tea-room.json": he,
	"../../resources/premium-themes/two-ink-press.json": ge,
	"../../resources/premium-themes/understory.json": _e,
	"../../resources/premium-themes/velvet-stage.json": ve,
	"../../resources/premium-themes/violet-station.json": ye
})).map((e) => ju.parse(e));
// src/import-words.ts
var Iu = 40, X = "Nothing in it was run.", Lu = {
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
function Ru(e) {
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
	let i = [...new Set(e.map((e) => Lu[e.split(/[.:]/)[0]] ?? Lu.file))], a = i.length > 1 ? `${i.slice(0, -1).join(", ")} and ${i[i.length - 1]}` : i[0], o = /^([^:\s]+): /.exec(t)?.[1];
	return `It has settings this app can't read, in ${a}${o && o !== "file" ? `, starting with ${o}` : ""}, so it can't be opened. ${X}`;
}
function zu(e) {
	let t = e.slice(0, Iu);
	return /[\uD800-\uDBFF]$/.test(t) && (t = t.slice(0, -1)), t.trimEnd();
}
function Bu(e) {
	if (!e.length) return {
		ok: !1,
		say: `It's empty. ${X}`
	};
	if (e[0] === 239 && e[1] === 187 && e[2] === 191) return {
		ok: !1,
		say: `It starts with a hidden mark some editors add (a byte-order mark), which a theme file can't have. Save it as UTF-8 without one. ${X}`
	};
	let t = qc(e);
	if (!t.ok) return {
		ok: !1,
		say: Ru(t.problems)
	};
	let n = [], r = t.json?.metadata;
	r && typeof r.name == "string" && r.name.length > Iu && (r.name = zu(r.name), n.push(`Its name was longer than ${Iu} characters, so it's kept as "${r.name}".`));
	let i = Pu(t.json);
	return i.ok ? {
		ok: !0,
		theme: i.theme,
		notes: n
	} : {
		ok: !1,
		say: Ru(i.problems)
	};
}
// src/limits.ts
var Vu = 5e7, Hu = Uint32Array.from({ length: 256 }, (e, t) => {
	let n = t;
	for (let e = 0; e < 8; e++) n = n & 1 ? 0xedb88320 ^ n >>> 1 : n >>> 1;
	return n >>> 0;
});
function Uu(e) {
	let t = 0xffffffff;
	for (let n = 0; n < e.length; n++) t = Hu[(t ^ e[n]) & 255] ^ t >>> 8;
	return (t ^ 0xffffffff) >>> 0;
}
var Wu = 33;
function Gu(e) {
	let t = new TextEncoder(), n = [], r = [], i = 0;
	for (let a of e) {
		let e = t.encode(a.name), o = Uu(a.data), s = new Uint8Array(30 + e.length), c = new DataView(s.buffer);
		c.setUint32(0, 67324752, !0), c.setUint16(4, 20, !0), c.setUint16(12, Wu, !0), c.setUint32(14, o, !0), c.setUint32(18, a.data.length, !0), c.setUint32(22, a.data.length, !0), c.setUint16(26, e.length, !0), s.set(e, 30);
		let l = new Uint8Array(46 + e.length), u = new DataView(l.buffer);
		u.setUint32(0, 33639248, !0), u.setUint16(4, 20, !0), u.setUint16(6, 20, !0), u.setUint16(14, Wu, !0), u.setUint32(16, o, !0), u.setUint32(20, a.data.length, !0), u.setUint32(24, a.data.length, !0), u.setUint16(28, e.length, !0), u.setUint32(42, i, !0), l.set(e, 46), n.push(s, a.data), r.push(l), i += s.length + a.data.length;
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
var Ku = Vu, qu = {
	cursor: 1e6,
	sound: 2e6,
	icon: 512e3
}, Ju = "setup.json", Yu = Fu.map((e) => ({
	name: e.metadata.name,
	asset: e.assets.find((t) => t.id === e.displays[0].wallpaper.asset)
})), Xu = 64e6, Zu = 66, Qu = /^[a-z0-9-]+\.[a-z0-9]+$/, $u = (e) => e.kind === "image" ? Ku : qu[e.kind], ed = new Set(Yu.map((e) => e.asset.sha256)), td = (e) => e.assets.filter((e) => !ed.has(e.sha256));
function nd(e) {
	let t = new DataView(e.buffer, e.byteOffset, e.byteLength), n = -1;
	for (let r = e.length - 22; r >= Math.max(0, e.length - 22 - 65535); r--) if (t.getUint32(r, !0) === 0x6054b50) {
		n = r;
		break;
	}
	if (n < 0) return "damaged";
	let r = t.getUint16(n + 10, !0), i = t.getUint32(n + 12, !0), a = t.getUint32(n + 16, !0);
	if (r > Zu) return `has ${r} files inside. A theme carries at most 64`;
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
		if (!Qu.test(g)) return `has a file named "${[...g].slice(0, 60).join("")}" inside. A theme's files have plain names and no folders`;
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
async function rd(e) {
	if (e.method === 0) return e.data.length === e.size && Uu(e.data) === e.crc ? e.data : null;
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
	return Uu(a) === e.crc ? a : null;
}
var id = (e) => [...new Uint8Array(e)].map((e) => e.toString(16).padStart(2, "0")).join(""), ad = (e) => e >= 1e6 ? `${(e / 1e6).toFixed(1).replace(/\.0$/, "")} MB` : `${Math.max(1, Math.round(e / 1e3))} KB`;
async function od(e, t, n) {
	if (e.length > 64e6) return {
		ok: !1,
		say: `is ${ad(e.length)}. A theme with its files can be up to ${ad(Xu)}`
	};
	let r = nd(e);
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
		say: `would unpack to ${ad(i)}. A theme with its files can be up to ${ad(a)}`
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
	let s = await rd(o);
	if (!s) return {
		ok: !1,
		say: "has a damaged theme.json"
	};
	let c = Bu(s);
	if (!c.ok) return {
		ok: !1,
		say: `has a theme inside with a problem. ${c.say.replace(/\.$/, "")}`
	};
	let l = new Map(td(c.theme).map((e) => [e.file, e])), u = [], d;
	for (let e of r) {
		if (e === o) continue;
		if (t && e.name === "setup.json") {
			let n = e.size <= 5e6 ? await rd(e) : null, r = n && t(n);
			if (!r) return {
				ok: !1,
				say: `has a damaged ${Ju} inside`
			};
			d = r;
			continue;
		}
		let n = l.get(e.name);
		if (!n) return {
			ok: !1,
			say: `has ${e.name} inside, which the theme doesn't use`
		};
		if (e.size > $u(n)) return {
			ok: !1,
			say: `has ${e.name} inside at ${ad(e.size)}. ${{
				image: "Pictures",
				cursor: "Cursors",
				sound: "Sounds",
				icon: "Icons"
			}[n.kind]} can be up to ${ad($u(n))}`
		};
		let r = await rd(e), i = {
			ok: !1,
			say: `has ${e.name} inside, which was changed after the theme was made, so nothing was added`
		};
		if (!r || r.length !== n.bytes) return r ? i : {
			ok: !1,
			say: `has a damaged ${e.name} inside`
		};
		if (id(await crypto.subtle.digest("SHA-256", r)) !== n.sha256) return i;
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
var sd = {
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
function cd(e) {
	let t = /* @__PURE__ */ new Set(["wallpaper", ...e.components.map((e) => e.type)]);
	return e.windows && t.add("windows"), e.cursor && Object.values(e.cursor).some(Boolean) && t.add("cursor"), e.sounds && Object.values(e.sounds).some(Boolean) && t.add("sounds"), e.desktop && t.add("desktop"), e.edge && t.add("edge"), e.motion && t.add("motion"), e.layout && t.add("layout"), e.system && t.add("system"), e.shortcuts?.length && t.add("shortcuts"), Object.keys(sd).filter((e) => t.has(e));
}
var ld = (e) => ({
	parts: cd(e),
	platforms: e.compatibility.platforms,
	version: /^(\d{1,5}\.){2}\d{1,5}$/.test(e.metadata.version) ? e.metadata.version : null,
	format: e.schemaVersion
}), ud = {
	IHDR: 13,
	PLTE: 768,
	tRNS: 256,
	gAMA: 4,
	cHRM: 32,
	sRGB: 1,
	sBIT: 4,
	cICP: 4
}, dd = {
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
}, fd = [
	219,
	192,
	193,
	194,
	196,
	218,
	221
], pd = 2e4;
function md(e) {
	let t = new DataView(e.buffer, e.byteOffset, e.byteLength), n = (t, n) => String.fromCharCode(...e.subarray(t, t + n)), r = [], i = /* @__PURE__ */ new Set(), a = (e, t, n) => n <= (e[t] ?? -1) && !i.has(t) && !!i.add(t), o = 0;
	try {
		if (e[0] === 255 && e[1] === 216 && e[2] === 255) for (let e = 2;;) {
			if (t.getUint8(e) !== 255 || ++o > pd) return null;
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
			if (fd.includes(s) || s === 224 && n(e + 4, 5) === "JFIF\0" && a({ JFIF: 18 }, "JFIF", c) || s === 238 && n(e + 4, 5) === "Adobe" && a({ Adobe: 16 }, "Adobe", c) || r.push([e, e + c]), s === 218 && c !== 8 + 2 * t.getUint8(e + 4)) return null;
			if (e += c, s === 218) for (i.add("scan"); t.getUint8(e) !== 255 || t.getUint8(e + 1) === 0 || t.getUint8(e + 1) >= 208 && t.getUint8(e + 1) <= 215;) e++;
		}
		if (n(0, 8) === "PNG\r\n\n") {
			if (n(12, 4) !== "IHDR" || t.getUint32(8) !== 13) return null;
			for (let s = 8;;) {
				let c = t.getUint32(s), l = n(s + 4, 4), u = s;
				if (++o > pd) return null;
				if (s += 12 + c, t.getUint8(s - 1), l === "IEND") return i.has("IDAT") && c === 0 ? {
					is: "png",
					end: s,
					extra: r
				} : null;
				if (l === "IDAT") {
					if (!i.has(l) && ((e[u + 8] & 15) != 8 || t.getUint16(u + 8) % 31)) return null;
					i.add(l);
				} else a(ud, l, c) || r.push([u, s]);
			}
		}
		if (n(0, 4) === "RIFF") {
			let s = dd[n(8, 4)], c = t.getUint32(4, !0), l = 8 + c + (c % 2 && e.length > 8 + c ? 1 : 0);
			if (!s || l > e.length) return null;
			for (let i = 12; i < 8 + c;) {
				let c = n(i, 4), u = t.getUint32(i + 4, !0), d = Math.min(i + 8 + u + u % 2, l);
				if (i + 8 + u > l || ++o > pd) return null;
				if (c === "LIST" && n(i + 8, 4) !== "fram" || !a(s.most, c, u)) r.push([i, d]), i = d;
				else {
					if (c === "LIST") for (let r = i + 12; r < i + 8 + u;) {
						let a = t.getUint32(r + 4, !0), o = n(r, 4) === "icon" && r + 8 + a <= i + 8 + u ? md(e.subarray(r + 8, r + 8 + a)) : null;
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
					let t = md(e.subarray(r, i));
					if (!t || t.end !== a || t.extra.length) return null;
				} else if (t.getUint32(r, !0) !== 40 || a < hd(t, r)) return null;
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
function hd(e, t) {
	let n = e.getInt32(t + 4, !0), r = Math.abs(e.getInt32(t + 8, !0)) / 2, i = e.getUint16(t + 14, !0);
	return n > 0 && r >= 1 && i > 0 ? 40 + Math.ceil(n * i / 32) * 4 * r : 1e400;
}
var gd = 5242880, _d = I().max(40).regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "lowercase words joined by dashes"), vd = I().regex(/^\d+\.\d+\.\d+$/, "a version like 1.0.0"), Z = (e, t) => nc().min(e).max(t), yd = "no hidden or right-to-left control characters", bd = (e) => I().min(1).max(e).regex(/^[^\u0000-\u001f]*$/, "no control characters").refine(U, yd).refine((e) => !/:\/\/|\\|\.\.\//.test(e), "no web addresses or paths"), xd = I().regex(/^[0-9a-f]{64}$/, "64 lowercase hex characters"), Sd = (e) => {
	let [t, n, r] = e.split("-").map(Number), i = new Date(Date.UTC(t, n - 1, r));
	return i.getUTCMonth() === n - 1 && i.getUTCDate() === r;
}, Cd = V([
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
]), wd = [
	"cpu",
	"memory",
	"network",
	"battery",
	"volume",
	"disk"
], Td = V([
	"time",
	"date",
	"media",
	"weather",
	"calendar",
	"countdown",
	...wd
]), Ed = V(wd), Dd = dc([V([
	"accent",
	"text",
	"surface",
	"muted"
]), I().regex(/^#[0-9a-f]{6}$/i, "a colour like #5fe3cf")]), Od = [
	"dot",
	"bolt",
	"wave",
	"star",
	"chevron"
], kd = [
	"grain",
	"lines",
	"dots",
	"glow",
	"stripes",
	"grid",
	"rings",
	"waves",
	"checks"
], Ad = [
	"circle",
	"square",
	"diamond",
	"triangle",
	"cross",
	"ring"
], Q = {
	at: _c([
		Z(0, 2e3),
		Z(0, 2e3),
		Z(1, 2e3),
		Z(1, 2e3)
	]),
	color: Dd.optional(),
	opacity: Z(10, 100).optional(),
	motion: V([
		"pulse",
		"drift",
		"sweep",
		"bob",
		"spin"
	]).optional(),
	radius: V([
		"none",
		"sm",
		"md",
		"pill"
	]).optional()
}, jd = pc("block", [
	B({
		block: H("text"),
		...Q,
		reading: Td.optional(),
		text: bd(24).optional(),
		size: V([
			"sm",
			"md",
			"lg"
		]).optional()
	}).refine((e) => e.reading === void 0 != (e.text === void 0), "give either a reading or a text, not both"),
	B({
		block: H("icon"),
		...Q,
		icon: V(Od)
	}),
	B({
		block: H("ring"),
		...Q,
		reading: Ed.optional()
	}),
	B({
		block: H("bar"),
		...Q,
		reading: Ed.optional()
	}),
	B({
		block: H("graph"),
		...Q,
		reading: Ed
	}),
	B({
		block: H("waveform"),
		...Q,
		reading: V(["volume", "media"]).optional()
	}),
	B({
		block: H("picture"),
		...Q,
		art: V(kd)
	}),
	B({
		block: H("list"),
		...Q,
		rows: z(Td).min(1).max(4)
	}),
	B({
		block: H("button"),
		...Q,
		label: bd(16)
	}),
	B({
		block: H("shape"),
		...Q,
		shape: V(Ad),
		outline: R().optional()
	}),
	B({
		block: H("gradient"),
		...Q,
		to: Dd,
		angle: Z(0, 359)
	})
]), Md = B({
	box: B({
		w: Z(40, 2e3),
		h: Z(20, 2e3),
		radius: V([
			"sm",
			"md",
			"lg",
			"pill"
		]),
		plate: V([
			"glass",
			"solid",
			"none"
		]).optional(),
		shape: V([
			"round",
			"arch",
			"drop",
			"leaf",
			"tab"
		]).optional(),
		border: B({
			w: Z(1, 3),
			color: Dd
		}).optional(),
		shadow: V([
			"none",
			"soft",
			"lift",
			"hard"
		]).optional(),
		place: V(["left"]).optional()
	}),
	blocks: z(jd).max(24)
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
})), Nd = [
	"dock",
	"taskbar",
	"widget",
	"island",
	"start",
	"launcher"
], $ = I().regex(/^#[0-9a-f]{6}$/i, "a colour like #5fe3cf"), Pd = B({
	accent: $,
	text: $,
	surface: $
}), Fd = {
	format: H(1),
	name: bd(40)
}, Id = [
	"timer",
	"todo",
	"photos",
	"clock"
], Ld = B({
	...Fd,
	kind: V(Nd),
	look: Md,
	palette: Pd.optional(),
	app: V(Id).optional(),
	minutes: _c([Z(1, 120), Z(1, 60)]).optional()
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
}), Rd = B({
	angle: Z(0, 359),
	stops: z(B({
		at: Z(0, 100),
		color: $
	})).min(2).max(4),
	glow: B({
		x: Z(0, 100),
		y: Z(0, 100),
		r: Z(10, 100),
		color: $,
		opacity: Z(10, 100)
	}).optional(),
	grain: Z(0, 40).optional(),
	strokes: z(B({
		x: Z(0, 100),
		y: Z(0, 100),
		len: Z(5, 120),
		thick: Z(1, 40),
		angle: Z(0, 359),
		opacity: Z(5, 100),
		color: $
	})).max(8).optional(),
	seal: B({
		x: Z(0, 100),
		y: Z(0, 100),
		size: Z(1, 12),
		color: $,
		opacity: Z(10, 100)
	}).optional(),
	layers: z(B({
		kind: V([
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
	sun: B({
		x: Z(0, 100),
		y: Z(0, 100),
		size: Z(1, 40),
		color: $,
		opacity: Z(10, 100),
		halo: Z(0, 100).optional()
	}).optional(),
	stars: B({
		count: Z(10, 400),
		seed: Z(0, 9999),
		top: Z(5, 100),
		color: $,
		opacity: Z(10, 100)
	}).optional()
}), zd = B({
	...Fd,
	kind: H("theme"),
	palette: Pd,
	parts: B({
		dock: Md.optional(),
		taskbar: Md.optional(),
		island: Md.optional(),
		start: Md.optional(),
		launcher: Md.optional()
	}),
	scenes: z(Rd).min(6).max(12).optional()
}).refine((e) => Object.keys(e.parts).length >= 2, {
	path: ["parts"],
	message: "a theme gives looks to at least two parts"
}).refine((e) => Object.keys(e.parts).every((t) => t === "taskbar" || e.parts[t]?.box.place === void 0), {
	path: ["parts"],
	message: "only a taskbar can stand on the left"
}), Bd = I().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "a time like 07:30"), Vd = pc("type", [
	B({
		type: H("time"),
		from: Bd,
		to: Bd,
		days: z(nc().min(0).max(6)).min(1).max(7).optional()
	}).refine((e) => e.from !== e.to, { message: "from and to are different times" }).refine((e) => !e.days || new Set(e.days).size === e.days.length, { message: "each day once" }),
	B({ type: H("switch") }),
	B({
		type: H("sun"),
		while: V(["up", "down"])
	}),
	B({
		type: H("battery"),
		below: Z(5, 100)
	}),
	B({ type: H("fullscreen") }),
	B({
		type: H("hotkey"),
		keys: V([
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
]), Hd = [
	"24h",
	"seconds",
	"week",
	"short",
	"utc",
	"new-york",
	"tokyo",
	"sydney"
], Ud = dc([R(), H("toggle")]), Wd = V(["light", "dark"]), Gd = pc("do", [
	B({
		do: H("scheme"),
		then: V([
			"light",
			"dark",
			"toggle"
		]),
		otherwise: Wd.optional()
	}),
	B({
		do: H("wallpaper-timetable"),
		then: R(),
		otherwise: R().optional()
	}),
	B({
		do: H("hide-widgets"),
		then: Ud,
		otherwise: R().optional()
	}),
	B({
		do: H("quiet"),
		then: R(),
		otherwise: R().optional()
	}),
	B({
		do: H("bar-size"),
		then: V([
			"tiny",
			"small",
			"normal",
			"large"
		]),
		otherwise: V([
			"tiny",
			"small",
			"normal",
			"large"
		]).optional()
	}),
	B({
		do: H("bar-labels"),
		then: R(),
		otherwise: R().optional()
	}),
	B({
		do: H("bar-clock"),
		then: V(Hd),
		otherwise: V(Hd).optional()
	}),
	B({
		do: H("bar-material"),
		then: V([
			"clear",
			"frosted",
			"tinted",
			"solid"
		]),
		otherwise: V([
			"clear",
			"frosted",
			"tinted",
			"solid"
		]).optional()
	}),
	B({
		do: H("scroll-volume"),
		then: R(),
		otherwise: R().optional()
	}),
	B({
		do: H("middle-click-close"),
		then: R(),
		otherwise: R().optional()
	}),
	B({
		do: H("running-marks"),
		then: V([
			"dot",
			"bar",
			"underline",
			"glow"
		]),
		otherwise: V([
			"dot",
			"bar",
			"underline",
			"glow"
		]).optional()
	}),
	B({
		do: H("keep-awake"),
		then: Ud,
		otherwise: R().optional()
	}),
	B({
		do: H("wallpaper-rotate"),
		then: V([
			"5",
			"15",
			"60",
			"shuffle"
		]),
		otherwise: V([
			"5",
			"15",
			"60",
			"shuffle"
		]).optional()
	}),
	B({
		do: H("volume"),
		then: Z(0, 100),
		otherwise: Z(0, 100).optional()
	}),
	B({
		do: H("mute"),
		then: Ud,
		otherwise: R().optional()
	}),
	B({
		do: H("open-app"),
		then: Z(1, 3)
	})
]), Kd = [
	"volume",
	"mute",
	"open-app"
], qd = (e) => Kd.includes(e), Jd = [
	"scheme",
	"hide-widgets",
	"keep-awake",
	"mute",
	"volume",
	"open-app"
], Yd = B({
	...Fd,
	kind: H("plugin"),
	when: Vd,
	do: z(Gd).min(1).max(4)
}).refine((e) => new Set(e.do.map((e) => e.do)).size === e.do.length, {
	path: ["do"],
	message: "each thing is done once"
}).refine((e) => e.when.type === "time" || e.when.type === "sun" || e.when.type === "battery" || e.when.type === "fullscreen" || e.do.every((e) => !("otherwise" in e) || e.otherwise === void 0), {
	path: ["do"],
	message: "only a trigger with an outside has an otherwise"
}).refine((e) => e.when.type === "hotkey" || e.do.every((e) => e.then !== "toggle"), {
	path: ["do"],
	message: "toggle is for a hotkey"
}).refine((e) => e.when.type !== "hotkey" || e.do.every((e) => Jd.includes(e.do)), {
	path: ["do"],
	message: "a hotkey can do one thing: switch the look, widgets, keep awake, mute, volume or open an app"
}).refine((e) => e.when.type !== "switch" || e.do.every((e) => !qd(e.do)), {
	path: ["do"],
	message: "a switch holds things; volume, mute and open-app happen once"
}), Xd = B({
	...Fd,
	kind: H("wallpaper"),
	scenes: z(Rd).min(6).max(12)
}), Zd = /* @__PURE__ */ "modern-black.soft-white.studio-black.rgb-flow.neon-glow.pixel-3d.galaxy.cat-paw.liquid-chrome.koi-pond.sakura.wildfire.diamond.sumi-ink.liquid-glass.northern-lights.thunder.glitch.synthwave.firefly-forest.paint-splash.stained-glass.embroidery.clockwork.holo-sticker.pop-art.balloon.disco.jellyfish.butterfly.day-and-night.boba.snow-globe.final-punch.void-burst.giant-hunter.shadow-king.power-up.moon-blade.shadow-ninja.jade-dragon.mecha.magical-girl.spirit-fox.spell-circle.great-wave.sky-whale.star-train.midnight-witch.lantern-night.shimul".split("."), Qd = pc("kind", [
	Ld,
	zd,
	Yd,
	Xd,
	B({
		...Fd,
		kind: H("cursor"),
		pack: V(Zd)
	})
]), $d = I().max(120).regex(/^[a-z]+\/[a-z0-9]+(-[a-z0-9]+)*\/\d+\.\d+\.\d+\/(item\.json|preview\.webp)$/, "a path like dock/dock-harbor/1.0.0/item.json");
z(B({
	id: _d,
	kind: Cd,
	name: bd(40),
	line: bd(120),
	tags: z(I().max(24).regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "lowercase words")).max(8),
	preview: $d.nullable(),
	file: $d,
	bytes: Z(1, gd),
	sha256: xd,
	version: vd,
	min_app: vd,
	systems: z(V(["windows", "mac"])).min(1).max(2),
	popular: Z(0, 1e9),
	added: I().regex(/^\d{4}-\d{2}-\d{2}$/).refine(Sd, "a day on the calendar"),
	disabled: R()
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
function ef(e) {
	if (e.length > 20480) return {
		ok: !1,
		problems: ["file: larger than 20 KB"]
	};
	let t = qc(e);
	if (!t.ok) return t;
	let n = Qd.safeParse(t.json);
	return n.success ? {
		ok: !0,
		item: n.data
	} : {
		ok: !1,
		problems: n.error.issues.map((e) => `${e.path.join(".") || "file"}: ${e.message}`)
	};
}
// src/picture-size.ts
function tf(e) {
	let t = (t, n) => String.fromCharCode(...e.subarray(t, n));
	return e[0] === 255 && e[1] === 216 && e[2] === 255 ? "image/jpeg" : t(0, 8) === "PNG\r\n\n" ? "image/png" : t(0, 4) === "RIFF" && t(8, 12) === "WEBP" ? "image/webp" : null;
}
function nf(e, t) {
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
var rf = [
	"theme",
	"dock",
	"taskbar",
	"widget",
	"island",
	"start",
	"launcher",
	"plugin",
	"wallpaper"
], af = 1e6, of = 300, sf = 21e6, cf = [
	[/[^\s@]{1,64}@[^\s@.]{1,63}\.[^\s@]{1,63}|(?:^|[\s(:])@[a-z0-9_.]{3,}/i, (e) => `“${e}” is a contact or an account name. Your own name is shown next to it already.`],
	[/* @__PURE__ */ RegExp("\\b(?:https?|ftp):\\S*|\\bwww\\.\\S+|\\b[a-z0-9-]{2,}(?:\\.[a-z0-9-]{2,})*\\.(?:com|net|org|info|biz|io|gg|shop|store|xyz|site|online|app|dev|link|live|club|top|art|design|studio|tv|co|uk|de|fr|es|eu|ru|cn|bd|ly|ee|ai|cc|gl|page|website|tech|su|vip)\\b(?:/\\S*)?|\\b[a-z0-9-]+\\.[a-z]{2,}/\\S+", "i"), (e) => `“${e}” is a web address. Links aren't allowed.`],
	[/\+\d[\d\s().-]{7,}\d|\b(?:insta(?:gram)?|snap(?:chat)?|tik ?tok|discord|twitter|e-?mail|phone)\s*[:=]\s*\S+|\b[a-z][\w.]+#\d{4}\b/i, (e) => `“${e}” is a way to reach someone. Your own name is shown next to it already.`],
	[/\b(?:us\$|usd|eur|gbp|btc)\s?\d[\d.,]*|[$€£¥₹₿]\s?\d[\d.,]*|\b\d[\d.,]*\s?(?:[$€£¥₹₿]|(?:usd|eur|euros?|dollars?|gbp|btc)\b)/i, (e) => `“${e}” is a price. Everything on the Marketplace is free.`],
	[/\b(?:for sale|buy (?:now|it|my|me|this|the)|shop now|order now|purchase|discount|coupon|promo(?: ?code)?|\d+ ?% off|paid version|full version|pro version|premium version|unlock(?:s)? (?:the )?(?:full|pro|premium)|subscription|affiliate)\b/i, (e) => `“${e}” sounds like something for sale. Everything on the Marketplace is free.`],
	[/\b(?:donat(?:e|ions?)|patreon|ko-?fi|buymeacoffee|paypal|cash ?app|venmo|onlyfans|telegram|whatsapp|subscribe|sponsor(?:ed)?|giveaway|advert(?:isement)?|follow (?:me|us)|dm (?:me|us)|check out my|join (?:my|our)|visit (?:my|our))\b/i, (e) => `“${e}” sounds like an advert. Nothing on the Marketplace may promote something else.`]
], lf = /<\s*script|<\?php|javascript:|\bpowershell\b|\bcmd(?:\.exe)?\s*\/c|\bwscript\b|\bcreateobject\s*\(|\binvoke-(?:expression|webrequest)\b|\brundll32\b|\bmshta\b|#!\s*\/(?:usr\/)?bin\/|eicar-standard-antivirus-test-file/i, uf = (e) => e.normalize("NFKD").replace(/[\p{Default_Ignorable_Code_Point}\p{M}\p{Cf}]|(?!\s)\p{Cc}/gu, "").replace(/\s+/g, " "), df = {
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
}, ff = (e) => {
	let t = [...uf(e).toLowerCase()].map((e) => df[e] ?? e).join("");
	return /\bofficial\b/.test(t) || /q[li1][o0]ud|cloudui|crackedui/.test(t.replace(/[^a-z0-9]/g, ""));
};
function pf(e, t) {
	if (!U(e)) return `${t} has hidden characters in it. Type it again.`;
	let n = uf(e);
	if (lf.test(n)) return `${t} has text that looks like code (“${n.match(lf)[0].trim().slice(0, 40)}”). Take it out.`;
	for (let [e, r] of cf) {
		let i = n.match(e);
		if (i) return `${t}: ${r(i[0].trim().slice(0, 40))}`;
	}
	return null;
}
var mf = (e) => "licence" in e && e.licence !== "own-work", hf = (e, t = "") => typeof e == "string" ? [e] : e && typeof e == "object" ? Object.entries(e).flatMap(([n, r]) => t === "credit" && n === "source" && mf(e) ? [] : hf(r, n)) : [];
function gf(e, t, n, r) {
	let i = [
		pf(e, "Its name"),
		ff(e) ? "Its name sounds like it's from QloudUI. Give it a name of its own." : null,
		pf(t, "The line about it"),
		pf(n, "What's new")
	], a = /* @__PURE__ */ new Set([e]);
	for (let e of hf(r)) if (!a.has(e)) {
		a.add(e);
		let t = pf(e, "A text inside it");
		t && i.push(t);
	}
	return i.filter((e) => e !== null);
}
var _f = {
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
}, vf = {
	image: "a picture",
	cursor: "a cursor",
	sound: "a sound",
	icon: "an icon"
}, yf = [
	"elf",
	"elf",
	"Ïúíþ\x07\0\0",
	"Ïúíþ\f\0\0",
	"pk\n\0",
	"pk\0",
	"pk-\0",
	"this program cannot be run",
	"this program must be run"
], bf = [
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
], xf = [];
for (let [e, t] of [["program", yf], ["script", bf]]) for (let n of t) {
	let t = [...n].map((e) => e.charCodeAt(0)), r = t[0];
	for (let n of /* @__PURE__ */ new Set([r, r >= 97 && r <= 122 ? r - 32 : r])) (xf[n] ??= []).push({
		bytes: t,
		is: e
	});
}
var Sf = (e) => e >= 65 && e <= 90 ? e + 32 : e;
function Cf(e) {
	let t = new DataView(e.buffer, e.byteOffset, e.byteLength);
	for (let n = 0; n < e.length; n++) {
		let r = e[n], i = xf[r];
		if (i) for (let { bytes: t, is: r } of i) {
			let i = 1;
			for (; i < t.length && Sf(e[n + i]) === t[i];) i++;
			if (i === t.length) return r;
		}
		if (r === 77 && e[n + 1] === 90 && n + 64 <= e.length) {
			let r = n + t.getUint32(n + 60, !0);
			if (r + 4 <= e.length && t.getUint32(r) === 0x50450000) return "program";
		}
	}
	return null;
}
function wf(e, t, n) {
	let r = md(n);
	if (!r || !_f[t].includes(r.is)) return `${e} isn't really ${vf[t]}.`;
	if (r.end !== n.length) return `${e} has something hidden after its end. Save it again in any picture or sound editor.`;
	if (r.extra.length) return `${e} carries something besides ${vf[t]}. Submit it from the app, which takes that out.`;
	let i = Cf(n);
	return i && `${e} has a ${i} hidden inside.`;
}
function Tf(e) {
	let t = e.components.reduce((e, t) => e + (t.type === "dock" || t.type === "start" ? t.props.pinned.length : 0), 0), n = (e.shortcuts ?? []).filter((e) => e.target.kind !== "page").length;
	return [t && "It pins apps. A shared theme can't start programs on someone's computer.", n && "It has shortcuts to an app, a folder or a web page. A shared theme can't open those on someone's computer."].filter((e) => typeof e == "string");
}
var Ef = async (e) => id(await crypto.subtle.digest("SHA-256", e)), Df = new TextEncoder();
function Of(e, t) {
	let n = nf(e, "image/jpeg");
	return !n || !t ? "Its preview picture can't be read." : Math.max(n.width, n.height) > 1920 ? "Its preview picture is bigger than Full HD." : Math.abs(n.width / n.height - t.width / t.height) > .01 * (t.width / t.height) ? "Its preview picture isn't the same shape as the picture." : null;
}
async function kf(e) {
	let t = (...e) => ({
		ok: !1,
		problems: [...new Set(e)].slice(0, 8)
	});
	if (!rf.includes(e.kind)) return t("This kind of thing can't be published yet.");
	if ([...e.about].length > 300 || !U(e.about)) return t("The line about it can be up to 300 characters, with no hidden ones.");
	let n = e.note ?? "";
	if ([...n].length > 300 || !U(n)) return t("What's new can be up to 300 characters, with no hidden ones.");
	let r = e.maker.trim(), i = pf(r, "Your profile name") ?? (ff(r) ? "Your profile name sounds like it's from QloudUI. Change it on your Profile first." : null);
	if (i) return t(i);
	let a = e.picture && (e.picture.length > 1e6 ? "Its preview picture is too big." : wf("Its preview picture", "image", e.picture) ?? (md(e.picture).is === "jpg" ? null : "Its preview picture isn't a JPEG."));
	if (e.kind === "wallpaper") {
		let r = tf(e.file), i = r && nf(e.file, r), o = (e.name ?? "").trim(), s = wf("The picture", "image", e.file), c = [
			s,
			!s && (!i || Math.min(i.width, i.height) < 1080 || Math.max(i.width, i.height) < 1920) ? "The picture is smaller than Full HD (1920 x 1080). A wallpaper needs at least that." : null,
			i && (i.width > 16384 || i.height > 16384 || i.width * i.height > 1e8) ? "The picture is too big to open on most computers." : null,
			o ? null : "Give it a name.",
			...gf(o, e.about, n, null),
			e.picture ? a ?? Of(e.picture, i) : "It needs its preview picture.",
			e.look ? e.look.length > 1e6 || md(e.look)?.is !== "jpg" ? "Its clean preview isn't a JPEG of 1 MB or less." : wf("Its clean preview", "image", e.look) ?? Of(e.look, i) : null
		].filter((e) => typeof e == "string");
		return c.length ? t(...c) : {
			ok: !0,
			name: o,
			file: e.file,
			ext: md(e.file).is,
			sha256: await Ef(e.file),
			facts: {
				parts: ["wallpaper"],
				platforms: ["windows", "macos"],
				version: null,
				format: null
			}
		};
	}
	if (e.kind !== "theme") {
		let r = ef(e.file);
		if (!r.ok) return t("The file has settings QloudUI doesn't know, so it can't be published. Make it again with Qloudy or in the app.");
		if (r.item.kind !== e.kind) return t("The file isn't the kind you picked.");
		let i = [...gf(r.item.name, e.about, n, r.item), a].filter((e) => typeof e == "string");
		if (i.length) return t(...i);
		let o = Df.encode(JSON.stringify(r.item));
		return {
			ok: !0,
			name: r.item.name,
			file: o,
			ext: "json",
			sha256: await Ef(o),
			facts: {
				parts: r.item.kind === "plugin" ? [] : [r.item.kind],
				platforms: ["windows"],
				version: null,
				format: null
			}
		};
	}
	let o = await od(e.file, void 0, sf);
	if (!o.ok) return t(`The theme ${o.say}.`);
	let s = o.theme, c = new Set(o.files.map((e) => e.asset)), l = td(s).filter((e) => !c.has(e)).map((e) => `It uses ${e.file}, which isn't in the file.`), u = Fu.some((e) => e.metadata.name.toLowerCase() === uf(s.metadata.name).trim().toLowerCase()) ? `${s.metadata.name} is the name of a theme QloudUI made. Save yours under a name of its own first.` : null, d = [...l, ...Tf(s)];
	if (d.length) return t(...d);
	let f = [
		u,
		...gf(s.metadata.name, e.about, n, s),
		...o.files.map((e) => wf(e.asset.file, e.asset.kind, e.bytes)),
		a
	].filter((e) => typeof e == "string");
	if (f.length) return t(...f);
	let p = Pu({
		...s,
		metadata: {
			...s.metadata,
			author: r
		}
	});
	if (!p.ok) return t("Your profile name can't go into the theme. Change it on your Profile first.");
	let m = p.theme, h = Gu([{
		name: "theme.json",
		data: Df.encode(JSON.stringify(m))
	}, ...o.files.map((e) => ({
		name: e.asset.file,
		data: e.bytes
	}))]);
	return {
		ok: !0,
		name: s.metadata.name,
		file: h,
		ext: "crackedui",
		sha256: await Ef(h),
		facts: ld(m)
	};
}
export { rf as KINDS, of as MAX_ABOUT, af as MAX_COVER, sf as MAX_HELD, kf as checkSubmission, pf as wordsProblem };
