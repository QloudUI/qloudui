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
}, f = {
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
}, p = {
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
}, m = {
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
}, h = {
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
}, g = {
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
};
// node_modules/zod/v4/core/util.js
function ee(e) {
	let t = Object.values(e).filter((e) => typeof e == "number");
	return Object.entries(e).filter(([e, n]) => t.indexOf(+e) === -1).map(([e, t]) => t);
}
function te(e, t = "|") {
	return e.map((e) => Se(e)).join(t);
}
function ne(e, t) {
	return typeof t == "bigint" ? t.toString() : t;
}
var re = class {
	constructor(e) {
		this._getter = e, this._value = void 0;
	}
	get value() {
		let e = this._getter;
		return e !== void 0 && (this._value = e(), this._getter = void 0), this._value;
	}
};
function ie(e) {
	return new re(e);
}
function ae(e) {
	return e == null;
}
function oe(e) {
	let t = +!!e.startsWith("^"), n = e.endsWith("$") ? e.length - 1 : e.length;
	return e.slice(t, n);
}
function se(e, t) {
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
function ce(e) {
	let t = Object.getOwnPropertyDescriptor(e, "shape");
	return t?.get ? t.get.raw : t?.value;
}
function v(e) {
	return ce(e._zod.def) ?? e._zod.def.shape;
}
function le(e, t, n) {
	Object.defineProperty(e, t, {
		get() {
			let e = n();
			return _(this, t, e), e;
		},
		enumerable: !0,
		configurable: !0
	});
}
function ue(e, t, n) {
	t in e ? _(e, t, n) : e[t] = n;
}
function de(e, t, n, r) {
	let i = v(t);
	for (let a of n) {
		let n = Object.getOwnPropertyDescriptor(i, a);
		n.enumerable && (n.get ? le(e, a, () => {
			let e = t._zod.def.shape[a];
			return r ? r(e, a) : e;
		}) : ue(e, a, r ? r(n.value, a) : n.value));
	}
}
function fe(e, t) {
	for (let n of Reflect.ownKeys(t)) {
		let r = Object.getOwnPropertyDescriptor(t, n);
		r.enumerable && (r.get ? le(e, n, () => t[n]) : ue(e, n, r.value));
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
function pe(e) {
	return JSON.stringify(e);
}
function me(e) {
	return e.toLowerCase().trim().replace(/[^\w\s-]/g, "").replace(/[\s_-]+/g, "-").replace(/^-+|-+$/g, "");
}
var he = "captureStackTrace" in Error ? Error.captureStackTrace : (...e) => {};
function ge(e) {
	return typeof e == "object" && !!e && !Array.isArray(e);
}
var _e = /* @__PURE__*/ ie(() => {
	if (T.jitless || typeof navigator < "u" && navigator?.userAgent?.includes("Cloudflare")) return !1;
	try {
		return Function(""), !0;
	} catch {
		return !1;
	}
});
function ve(e) {
	if (ge(e) === !1) return !1;
	let t = e.constructor;
	if (t === void 0 || typeof t != "function") return !0;
	let n = t.prototype;
	return ge(n) !== !1 && Object.prototype.hasOwnProperty.call(n, "isPrototypeOf") !== !1;
}
function ye(e) {
	return ve(e) ? { ...e } : Array.isArray(e) ? [...e] : e instanceof Map ? new Map(e) : e instanceof Set ? new Set(e) : e;
}
var be = /* @__PURE__*/ new Set([
	"string",
	"number",
	"symbol"
]);
function xe(e) {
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
function Se(e) {
	return typeof e == "bigint" ? e.toString() + "n" : typeof e == "string" ? `"${e}"` : `${e}`;
}
function Ce(e) {
	return Object.keys(e).filter((t) => e[t]._zod.optin !== void 0 && e[t]._zod.optout === "optional");
}
var we = {
	safeint: [-(2 ** 53 - 1), 2 ** 53 - 1],
	int32: [-0x80000000, 0x7fffffff],
	uint32: [0, 0xffffffff],
	float32: [-34028234663852886e22, 34028234663852886e22],
	float64: [-Number.MAX_VALUE, Number.MAX_VALUE]
}, Te = {
	int64: [/* @__PURE__*/ BigInt("-9223372036854775808"), /* @__PURE__*/ BigInt("9223372036854775807")],
	uint64: [/* @__PURE__*/ BigInt(0), /* @__PURE__*/ BigInt("18446744073709551615")]
};
function Ee(e, t) {
	let n = e._zod.def, r = n.checks;
	if (r && r.length > 0) throw Error(".pick() cannot be used on object schemas containing refinements");
	let i = {};
	return de(i, e, De(e, t)), b(e, y(n, {
		shape: i,
		checks: []
	}));
}
function De(e, t) {
	let n = v(e), r = [];
	for (let e of Reflect.ownKeys(t)) {
		if (!Object.getOwnPropertyDescriptor(n, e)?.enumerable) throw Error(`Unrecognized key: "${String(e)}"`);
		t[e] && r.push(e);
	}
	return r;
}
function Oe(e, t) {
	let n = e._zod.def, r = n.checks;
	if (r && r.length > 0) throw Error(".omit() cannot be used on object schemas containing refinements");
	let i = new Set(De(e, t)), a = {};
	return de(a, e, Reflect.ownKeys(v(e)).filter((e) => !i.has(e))), b(e, y(n, {
		shape: a,
		checks: []
	}));
}
function ke(e, t) {
	if (!ve(t)) throw Error("Invalid input to extend: expected a plain object");
	let n = e._zod.def.checks;
	if (n && n.length > 0) {
		let n = v(e);
		for (let e of Reflect.ownKeys(t)) if (Object.getOwnPropertyDescriptor(n, e) !== void 0) throw Error("Cannot overwrite keys on object schemas containing refinements. Use `.safeExtend()` instead.");
	}
	return b(e, y(e._zod.def, { shape: Ae(e, t) }));
}
function Ae(e, t) {
	let n = {};
	return de(n, e, Reflect.ownKeys(v(e))), fe(n, t), n;
}
function je(e, t) {
	if (!ve(t)) throw Error("Invalid input to safeExtend: expected a plain object");
	return b(e, y(e._zod.def, { shape: Ae(e, t) }));
}
function Me(e, t) {
	if (!t?._zod?.def) throw Error("Invalid input to merge: expected an object schema. To merge a plain shape, use `.extend()`.");
	if (e._zod.def.checks?.length) throw Error(".merge() cannot be used on object schemas containing refinements. Use .safeExtend() instead.");
	let n = {};
	return de(n, e, Reflect.ownKeys(v(e))), de(n, t, Reflect.ownKeys(v(t))), b(e, y(e._zod.def, {
		shape: n,
		get catchall() {
			return t._zod.def.catchall;
		},
		checks: t._zod.def.checks ?? []
	}));
}
function Ne(e, t, n, r = "partial") {
	let i = t._zod.def.checks;
	if (i && i.length > 0) throw Error(`.${r}() cannot be used on object schemas containing refinements`);
	let a = n ? new Set(De(t, n)) : void 0, o = {};
	return de(o, t, Reflect.ownKeys(v(t)), e && ((t, n) => a && !a.has(n) ? t : new e({
		type: "optional",
		innerType: t
	}))), b(t, y(t._zod.def, {
		shape: o,
		checks: []
	}));
}
function Pe(e, t, n) {
	let r = n ? new Set(De(t, n)) : void 0, i = {};
	return de(i, t, Reflect.ownKeys(v(t)), (t, n) => r && !r.has(n) ? t : new e({
		type: "nonoptional",
		innerType: t
	})), b(t, y(t._zod.def, { shape: i }));
}
function S(e, t = 0) {
	if (e.aborted === !0) return !0;
	for (let n = t; n < e.issues.length; n++) if (e.issues[n]?.continue !== !0) return !0;
	return !1;
}
function Fe(e, t = 0) {
	if (e.aborted === !0) return !0;
	for (let n = t; n < e.issues.length; n++) if (e.issues[n]?.continue === !1) return !0;
	return !1;
}
function Ie(e, t) {
	return t.map((t) => {
		var n;
		return (n = t).path ?? (n.path = []), t.path.unshift(e), t;
	});
}
function Le(e) {
	return typeof e == "string" ? e : e?.message;
}
function Re(e) {
	let t = [];
	for (let n of e ?? []) {
		let e = n._zod.def;
		if (!/_(length|size)$|_equals$/.test(e.check)) break;
		let r = e.maximum ?? e.length ?? e.size;
		r >= 0 && t.push([r, n]);
	}
	return t;
}
function ze(e, t, n) {
	var r;
	for (let i = t; i < e.length; i++) (r = e[i]).schema ?? (r.schema = n);
}
function Be(e, t, n) {
	var r;
	let i = e.inst?._zod?.traits;
	i?.has("$ZodType") && (i.has("$ZodCheck") ? (r = e).schema ?? (r.schema = e.inst) : e.schema = e.inst);
	let a = e.schema === e.inst ? void 0 : e.schema?._zod.def?.error, o = e.message ? e.message : Le(e.inst?._zod.def?.error?.(e)) ?? Le(a?.(e)) ?? Le(t?.error?.(e)) ?? Le(n.customError?.(e)) ?? Le(n.localeError?.(e)) ?? "Invalid input", s = {};
	for (let t of Object.keys(e)) t !== "inst" && t !== "schema" && t !== "continue" && t !== "input" && t !== "__proto__" && (s[t] = e[t]);
	return s.path ??= [], s.message = o, t?.reportInput && (s.input = e.input), s;
}
var Ve = /[\uD800-\uDBFF]/;
function He(e) {
	let t = e.length;
	if (!Ve.test(e)) return t;
	let n = t;
	for (let r = 0; r < t - 1; r++) (e.charCodeAt(r) & 64512) == 55296 && (e.charCodeAt(r + 1) & 64512) == 56320 && (n--, r++);
	return n;
}
function Ue(e) {
	return Array.isArray(e) ? "array" : typeof e == "string" ? "string" : "unknown";
}
function We(e) {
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
function Ge(...e) {
	let [t, n, r] = e;
	return typeof t == "string" ? {
		message: t,
		code: "custom",
		input: n,
		inst: r
	} : { ...t };
}
function Ke(e, t) {
	for (let n in t) {
		let r = Object.getOwnPropertyDescriptor(t, n);
		r.get ? Object.defineProperty(e, n, {
			...r,
			enumerable: !1
		}) : Xe(e, n, r.value);
	}
}
function qe(e, t, n, r = !0) {
	return Object.defineProperty(e, t, {
		configurable: !0,
		writable: !0,
		enumerable: r,
		value: n
	}), n;
}
function Je(e, t, n) {
	return qe(e, t, n, !1);
}
/* @__NO_SIDE_EFFECTS__ */
function Ye(e, t) {
	for (let n in e) {
		let r = e[n];
		Object.defineProperty(t, n, {
			configurable: !0,
			enumerable: !0,
			get() {
				return qe(this, n, r(this));
			},
			set(e) {
				qe(this, n, e);
			}
		});
	}
	return t;
}
function Xe(e, t, n) {
	Object.defineProperty(e, t, {
		configurable: !0,
		get() {
			return this == null ? n : qe(this, t, n.bind(this));
		},
		set(e) {
			qe(this, t, e);
		}
	});
}
function Ze(e, t) {
	let n = Object.getPrototypeOf(e);
	return t in n ? void 0 : n;
}
var Qe, $e = !1, et = {
	configurable: !0,
	get() {
		$e = !0;
	}
};
function C(e, t, n) {
	let r = Object.getPrototypeOf(e._zod);
	t in r && Qe !== e._zod ? Qe = void 0 : (Qe = e._zod, Object.defineProperty(r, t, {
		configurable: !0,
		get() {
			Object.defineProperty(this, t, et);
			let e = $e;
			$e = !1;
			try {
				let r = n(this);
				return $e ? delete this[t] : Object.defineProperty(this, t, {
					configurable: !0,
					writable: !0,
					value: r
				}), $e ||= e, r;
			} catch (n) {
				throw delete this[t], $e ||= e, n;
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
function tt(e, t, n, r) {
	let i = Ze(e, t);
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
var nt = "~constantCatch";
function rt(e) {
	let t = () => e;
	return t[nt] = !0, t;
}
// node_modules/zod/v4/core/core.js
var it, at = {
	value: void 0,
	enumerable: !1
}, ot = "captureStackTrace" in Error ? Error : null;
function st(e) {
	let t = ot;
	if (t) {
		let n = t.stackTraceLimit;
		if (typeof n == "number") {
			try {
				t.stackTraceLimit = 0;
			} catch {
				return ot = null, new e();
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
			at.value = new a(r);
			try {
				Object.defineProperty(n, "_zod", at);
			} finally {
				at.value = void 0;
			}
		} else if (n._zod.traits.has(e)) return;
		if (n._zod.traits.add(e), t(n, r), s) {
			let e = Object.getPrototypeOf(n), t = n._zod.constr.prototype, r = e;
			for (; r && r !== t;) r = Object.getPrototypeOf(r);
			let i = r ?? e;
			s.has(i) || (s.add(i), Ke(i, o));
		}
		let i = d.prototype;
		for (let e in i) Object.prototype.hasOwnProperty.call(i, e) && (e in n || (n[e] = i[e].bind(n)));
	}
	let l = r?.Parent ?? Object;
	class u extends l {}
	Object.defineProperty(u, "name", { value: e });
	function d(e) {
		let t = r?.Parent ? st(u) : this;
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
var ct = class extends Error {
	constructor() {
		super("Encountered Promise during synchronous parse. Use .parseAsync() instead.");
	}
}, lt = class extends Error {
	constructor(e) {
		super(`Encountered unidirectional transform during encode: ${e}`), this.name = "ZodEncodeError";
	}
};
(it = globalThis).__zod_globalConfig ?? (it.__zod_globalConfig = {});
var T = globalThis.__zod_globalConfig;
function E(e) {
	return e && Object.assign(T, e), T;
}
// node_modules/zod/v4/core/errors.js
function ut() {
	let e = this._zod;
	return e.message ??= JSON.stringify(e.def, ne, 2), e.message;
}
function dt(e) {
	this._zod.message = e;
}
var ft = {
	get: ut,
	set: dt,
	enumerable: !0,
	configurable: !0
}, pt = {
	value: void 0,
	enumerable: !1
}, mt = /* @__PURE__ */ new WeakSet([Object.prototype, Error.prototype]), ht = /* @__PURE__ */ w("$ZodError", (e, t) => {
	e.name = "$ZodError", pt.value = t, Object.defineProperty(e, "issues", pt), pt.value = void 0, Object.defineProperty(e, "message", ft);
	let n = Object.getPrototypeOf(e);
	mt.has(n) || (mt.add(n), Object.defineProperty(n, "toString", {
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
function gt(e, t, n) {
	return Object.prototype.hasOwnProperty.call(e, t) || (t === "__proto__" ? Object.defineProperty(e, t, {
		value: n(),
		writable: !0,
		enumerable: !0,
		configurable: !0
	}) : e[t] = n()), e[t];
}
function _t(e, t = (e) => e.message) {
	let n = {}, r = [];
	for (let i of e.issues) i.path.length > 0 ? gt(n, i.path[0], () => []).push(t(i)) : r.push(t(i));
	return {
		formErrors: r,
		fieldErrors: n
	};
}
function vt(e, t = (e) => e.message) {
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
function yt(e, t) {
	return {
		callee: t?.callee ?? e,
		Err: t?.Err
	};
}
var bt = (e) => {
	let t = (n, r, i, a) => {
		let o = i ? {
			...i,
			async: !1
		} : { async: !1 }, s = n._zod.run({
			value: r,
			issues: []
		}, o);
		if (s instanceof Promise) throw new ct();
		if (s.issues.length) {
			let n = new ((a?.Err) ?? e)(s.issues.map((e) => Be(e, o, E())));
			throw he(n, a?.callee ?? t), n;
		}
		return s.value;
	};
	return t;
}, xt = (e) => {
	let t = async (n, r, i, a) => {
		let o = i ? {
			...i,
			async: !0
		} : { async: !0 }, s = n._zod.run({
			value: r,
			issues: []
		}, o);
		if (s instanceof Promise && (s = await s), s.issues.length) {
			let n = new ((a?.Err) ?? e)(s.issues.map((e) => Be(e, o, E())));
			throw he(n, a?.callee ?? t), n;
		}
		return s.value;
	};
	return t;
}, St = (e) => (t, n, r) => {
	let i = r ? {
		...r,
		async: !1
	} : { async: !1 }, a = t._zod.run({
		value: n,
		issues: []
	}, i);
	if (a instanceof Promise) throw new ct();
	return a.issues.length ? Ct(e, a.issues, i) : {
		success: !0,
		data: a.value
	};
};
function Ct(e, t, n) {
	let r;
	return {
		success: !1,
		get error() {
			return r || (r = new e(t.map((e) => Be(e, n, E()))), t = void 0, n = void 0), r;
		},
		set error(e) {
			r = e, t = void 0, n = void 0;
		}
	};
}
var wt = (e) => async (t, n, r) => {
	let i = r ? {
		...r,
		async: !0
	} : { async: !0 }, a = t._zod.run({
		value: n,
		issues: []
	}, i);
	return a instanceof Promise && (a = await a), a.issues.length ? Ct(e, a.issues, i) : {
		success: !0,
		data: a.value
	};
}, Tt = /* @__PURE__ */ Symbol.for("zod.compile.invalid"), Et = /* @__PURE__ */ Symbol.for("zod.compile.fallback"), Dt = ((e, t, n) => {
	let r = e._zod.bag.validator;
	if (r !== void 0) {
		if (r(t) !== Tt) return !0;
		if (r.definite === !0 && n === void 0) return !1;
	}
	return Ot(e, t, n);
});
function Ot(e, t, n) {
	let r = n ? {
		...n,
		async: !1,
		abortEarly: !0
	} : {
		async: !1,
		abortEarly: !0
	}, i = e._zod.bag.fallbackRun, a;
	if (i ? (r[Et] = !0, a = i({
		value: t,
		issues: []
	}, r)) : a = e._zod.run({
		value: t,
		issues: []
	}, r), a instanceof Promise) throw new ct();
	return a.issues.length === 0;
}
var kt = async (e, t, n) => {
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
}, At = (e) => {
	let t = bt(e), n = (e, r, i, a) => {
		let o = i ? {
			...i,
			direction: "backward"
		} : { direction: "backward" };
		return t(e, r, o, yt(n, a));
	};
	return n;
}, jt = (e) => {
	let t = bt(e), n = (e, r, i, a) => t(e, r, i, yt(n, a));
	return n;
}, Mt = (e) => {
	let t = xt(e), n = async (e, r, i, a) => {
		let o = i ? {
			...i,
			direction: "backward"
		} : { direction: "backward" };
		return await t(e, r, o, yt(n, a));
	};
	return n;
}, Nt = (e) => {
	let t = xt(e), n = async (e, r, i, a) => await t(e, r, i, yt(n, a));
	return n;
}, Pt = (e) => (t, n, r) => {
	let i = r ? {
		...r,
		direction: "backward"
	} : { direction: "backward" };
	return St(e)(t, n, i);
}, Ft = (e) => (t, n, r) => St(e)(t, n, r), It = (e) => async (t, n, r) => {
	let i = r ? {
		...r,
		direction: "backward"
	} : { direction: "backward" };
	return wt(e)(t, n, i);
}, Lt = (e) => async (t, n, r) => wt(e)(t, n, r), Rt = /^[cC][0-9a-z]{6,}$/, zt = /^[0-9a-z]+$/, Bt = /^[0-7][0-9A-HJKMNP-TV-Za-hjkmnp-tv-z]{25}$/, Vt = /^[0-9a-vA-V]{20}$/, Ht = /^[A-Za-z0-9]{27}$/, Ut = /^[a-zA-Z0-9_-]{21}$/;
function Wt(e) {
	return RegExp(`^[a-zA-Z0-9_-]{${e}}$`);
}
var Gt = /^P(?:(\d+W)|(?!.*W)(?=\d|T\d)(\d+Y)?(\d+M)?(\d+D)?(T(?=\d)(\d+H)?(\d+M)?(\d+([.,]\d+)?S)?)?)$/, Kt = /^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12})$/, qt = (e) => e ? RegExp(`^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-${e}[0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12})$`) : /^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$/, Jt = /^(?:[A-Za-z0-9_'+\-]+\.)*[A-Za-z0-9_'+\-]*[A-Za-z0-9_+-]@(?:[A-Za-z0-9][A-Za-z0-9\-]*\.)+[A-Za-z]{2,}$/, Yt = "^(?=[\\s\\S]*[\\p{Extended_Pictographic}\\p{Regional_Indicator}\\u20E3])[\\p{Extended_Pictographic}\\p{Emoji_Component}]+$";
function Xt() {
	return new RegExp(Yt, "u");
}
var Zt = /^(?:(?:25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])\.){3}(?:25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])$/, Qt = /^(([0-9a-fA-F]{1,4}:){7}[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,7}:|([0-9a-fA-F]{1,4}:){1,6}:[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,5}(:[0-9a-fA-F]{1,4}){1,2}|([0-9a-fA-F]{1,4}:){1,4}(:[0-9a-fA-F]{1,4}){1,3}|([0-9a-fA-F]{1,4}:){1,3}(:[0-9a-fA-F]{1,4}){1,4}|([0-9a-fA-F]{1,4}:){1,2}(:[0-9a-fA-F]{1,4}){1,5}|[0-9a-fA-F]{1,4}:((:[0-9a-fA-F]{1,4}){1,6})|:((:[0-9a-fA-F]{1,4}){1,7}|:))$/, $t = /^((25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])\.){3}(25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])\/([0-9]|[1-2][0-9]|3[0-2])$/, en = /^(([0-9a-fA-F]{1,4}:){7}[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,7}:|([0-9a-fA-F]{1,4}:){1,6}:[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,5}(:[0-9a-fA-F]{1,4}){1,2}|([0-9a-fA-F]{1,4}:){1,4}(:[0-9a-fA-F]{1,4}){1,3}|([0-9a-fA-F]{1,4}:){1,3}(:[0-9a-fA-F]{1,4}){1,4}|([0-9a-fA-F]{1,4}:){1,2}(:[0-9a-fA-F]{1,4}){1,5}|[0-9a-fA-F]{1,4}:((:[0-9a-fA-F]{1,4}){1,6})|:((:[0-9a-fA-F]{1,4}){1,7}|:))\/(12[0-8]|1[01][0-9]|[1-9]?[0-9])$/, tn = /^$|^(?:[0-9a-zA-Z+/]{4})*(?:(?:[0-9a-zA-Z+/]{2}==)|(?:[0-9a-zA-Z+/]{3}=))?$/, nn = /^(?:[A-Za-z0-9_-]{4})*(?:[A-Za-z0-9_-]{2,3})?$/, rn = /^https?$/, an = /^\+[1-9]\d{6,14}$/, on = "(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))";
function sn(e) {
	return RegExp(`^${e}$`);
}
var cn = /*@__PURE__*/ sn(on);
function ln(e) {
	let t = "(?:[01]\\d|2[0-3]):[0-5]\\d";
	return typeof e.precision == "number" ? e.precision === -1 ? `${t}` : e.precision === 0 ? `${t}:[0-5]\\d` : `${t}:[0-5]\\d\\.\\d{${e.precision}}` : e.seconds ? `${t}:[0-5]\\d(?:\\.\\d+)?` : `${t}(?::[0-5]\\d(?:\\.\\d+)?)?`;
}
function un(e) {
	return RegExp(`^${ln(e)}$`);
}
function dn(e) {
	let t = ["Z"];
	e.offset && t.push("([+-](?:[01]\\d|2[0-3]):[0-5]\\d)");
	let n = `${ln({
		precision: e.precision,
		seconds: !0
	})}(?:${t.join("|")})`, r = e.local ? `${n}|${ln({ precision: e.precision })}` : n;
	return RegExp(`^${on}T(?:${r})$`);
}
var fn = /^[\s\S]{0,}$/, pn = /^-?\d+$/, mn = /^-?\d+(?:\.\d+)?$/, hn = /^(?:true|false)$/i, gn = /^[^A-Z]*$/, _n = /^[^a-z]*$/, D = /*@__PURE__*/ w("$ZodCheck", (e, t) => {
	var n;
	e._zod ??= {}, e._zod.def = t, (n = e._zod).onattach ?? (n.onattach = []);
}), vn = (e) => {
	let t = e.value;
	return !ae(t) && t.length !== void 0;
}, yn = {
	number: "number",
	bigint: "bigint",
	object: "date"
}, bn = /*@__PURE__*/ w("$ZodCheckLessThan", (e, t) => {
	D.init(e, t);
	let n = yn[typeof t.value];
	e._zod.check = (r) => {
		(t.inclusive ? r.value <= t.value : r.value < t.value) || r.issues.push({
			origin: yn[typeof r.value] ?? n,
			code: "too_big",
			maximum: typeof t.value == "object" ? t.value.getTime() : t.value,
			input: r.value,
			inclusive: t.inclusive,
			inst: e,
			continue: !t.abort
		});
	};
}), xn = /*@__PURE__*/ w("$ZodCheckGreaterThan", (e, t) => {
	D.init(e, t);
	let n = yn[typeof t.value];
	e._zod.check = (r) => {
		(t.inclusive ? r.value >= t.value : r.value > t.value) || r.issues.push({
			origin: yn[typeof r.value] ?? n,
			code: "too_small",
			minimum: typeof t.value == "object" ? t.value.getTime() : t.value,
			input: r.value,
			inclusive: t.inclusive,
			inst: e,
			continue: !t.abort
		});
	};
}), Sn = /*@__PURE__*/ w("$ZodCheckMultipleOf", (e, t) => {
	D.init(e, t), e._zod.check = (n) => {
		if (typeof n.value != typeof t.value) throw Error("Cannot mix number and bigint in multiple_of check.");
		(typeof n.value == "bigint" ? t.value !== BigInt(0) && n.value % t.value === BigInt(0) : se(n.value, t.value) === 0) || n.issues.push({
			origin: typeof n.value,
			code: "not_multiple_of",
			divisor: t.value,
			input: n.value,
			inst: e,
			continue: !t.abort
		});
	};
}), Cn = /*@__PURE__*/ w("$ZodCheckNumberFormat", (e, t) => {
	D.init(e, t), t.format = t.format || "float64";
	let n = t.format?.includes("int"), r = n ? "int" : "number", [i, a] = we[t.format];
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
}), wn = /*@__PURE__*/ w("$ZodCheckMaxLength", (e, t) => {
	var n;
	D.init(e, t), (n = e._zod.def).when ?? (n.when = vn), e._zod.check = (n) => {
		let r = n.value, i = r.length;
		if ((typeof r == "string" && i > t.maximum ? He(r) : i) <= t.maximum) return;
		let a = Ue(r);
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
}), Tn = /*@__PURE__*/ w("$ZodCheckMinLength", (e, t) => {
	var n;
	D.init(e, t), (n = e._zod.def).when ?? (n.when = vn), e._zod.check = (n) => {
		let r = n.value, i = r.length;
		if ((typeof r == "string" && i >= t.minimum && i < t.minimum * 2 ? He(r) : i) >= t.minimum) return;
		let a = Ue(r);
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
}), En = /*@__PURE__*/ w("$ZodCheckLengthEquals", (e, t) => {
	var n;
	D.init(e, t), (n = e._zod.def).when ?? (n.when = vn), e._zod.check = (n) => {
		let r = n.value, i = r.length, a = typeof r == "string" && i >= t.length && i <= t.length * 2 ? He(r) : i;
		if (a === t.length) return;
		let o = Ue(r), s = a > t.length;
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
}), Dn = /*@__PURE__*/ w("$ZodCheckStringFormat", (e, t) => {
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
}), On = /*@__PURE__*/ w("$ZodCheckRegex", (e, t) => {
	Dn.init(e, t), e._zod.check = (n) => {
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
}), kn = /*@__PURE__*/ w("$ZodCheckLowerCase", (e, t) => {
	t.pattern ??= gn, Dn.init(e, t);
}), An = /*@__PURE__*/ w("$ZodCheckUpperCase", (e, t) => {
	t.pattern ??= _n, Dn.init(e, t);
}), jn = /*@__PURE__*/ w("$ZodCheckIncludes", (e, t) => {
	D.init(e, t);
	let n = xe(t.includes);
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
}), Mn = /*@__PURE__*/ w("$ZodCheckStartsWith", (e, t) => {
	D.init(e, t);
	let n = RegExp(`^${xe(t.prefix)}.*`);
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
}), Nn = /*@__PURE__*/ w("$ZodCheckEndsWith", (e, t) => {
	D.init(e, t);
	let n = RegExp(`.*${xe(t.suffix)}$`);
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
}), Pn = /*@__PURE__*/ w("$ZodCheckOverwrite", (e, t) => {
	D.init(e, t), e._zod.check = (e) => {
		e.value = t.tx(e.value);
	};
}), Fn = class {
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
}, In = {
	major: 4,
	minor: 6,
	patch: 7
}, O = /*@__PURE__*/ w("$ZodType", (e, t) => {
	var n;
	e ??= {}, e._zod.def = t, e._zod.bag = e._zod.bag || {}, e._zod.version = In;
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
					if (Fe(t) || !o._zod.def.when(t)) continue;
				} else if (i) continue;
				let n = t.issues.length, s = o._zod.check(t);
				if (s instanceof Promise && r?.async === !1) throw new ct();
				if (a || s instanceof Promise) a = (a ?? Promise.resolve()).then(async () => {
					await s, t.issues.length !== n && (ze(t.issues, n, e), i ||= S(t, n));
				});
				else {
					if (t.issues.length === n) continue;
					ze(t.issues, n, e), i ||= S(t, n);
				}
			}
			return a ? a.then(() => t) : t;
		}, n = (n, r, a) => {
			if (S(n)) return n.aborted = !0, n;
			let o = t(r, i, a);
			if (o instanceof Promise) {
				if (a.async === !1) throw new ct();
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
				if (a.async === !1) throw new ct();
				return o.then((e) => t(e, i, a));
			}
			return t(o, i, a);
		};
	}
}, {
	get "~standard"() {
		return Je(this, "~standard", zn(this));
	},
	set "~standard"(e) {
		qe(this, "~standard", e);
	}
}), Ln = (e, t) => e.issues.length ? { issues: e.issues.map((e) => Be(e, t, E())) } : { value: e.value };
async function Rn(e, t) {
	let n = { async: !0 };
	return Ln(await e._zod.run({
		value: t,
		issues: []
	}, n), n);
}
function zn(e) {
	return {
		validate: (t) => {
			let n = { async: !1 };
			try {
				let r = e._zod.run({
					value: t,
					issues: []
				}, n);
				if (!(r instanceof Promise)) return Ln(r, n);
			} catch {}
			return Rn(e, t);
		},
		vendor: "zod",
		version: 1
	};
}
var Bn = /*@__PURE__*/ w("$ZodString", (e, t) => {
	O.init(e, t), e._zod.pattern = t.pattern ?? fn, e._zod.parse = (n, r) => {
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
	Dn.init(e, t), Bn.init(e, t);
}), Vn = /*@__PURE__*/ w("$ZodGUID", (e, t) => {
	t.pattern ??= Kt, k.init(e, t);
}), Hn = /*@__PURE__*/ w("$ZodUUID", (e, t) => {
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
		t.pattern ??= qt(e);
	} else t.pattern ??= qt();
	k.init(e, t);
}), Un = /*@__PURE__*/ w("$ZodEmail", (e, t) => {
	t.pattern ??= Jt, k.init(e, t);
});
function Wn(e) {
	try {
		return typeof URL < "u" && typeof URL.canParse == "function" ? URL.canParse(e) : (new URL(e), !0);
	} catch {
		return !1;
	}
}
function Gn(e, t) {
	return !("normalize" in t) && !("hostname" in t) && !("protocol" in t) ? Wn(e) || 2 : Kn(e, t);
}
function Kn(e, t) {
	if (!t.normalize && t.protocol?.source === rn.source && !/^https?:\/\//i.test(e)) return 1;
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
var qn = /[\t\n\r]/g;
function Jn(e) {
	return e.replace(qn, "");
}
function Yn(e, t) {
	return t.lastIndex = 0, t.test(e.hostname);
}
function Xn(e, t) {
	return t.lastIndex = 0, t.test(e.protocol.endsWith(":") ? e.protocol.slice(0, -1) : e.protocol);
}
var Zn = /*@__PURE__*/ w("$ZodURL", (e, t) => {
	k.init(e, t), e._zod.check = (n) => {
		try {
			let r = n.value.trim(), i = Gn(r, t);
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
				n.value = Jn(r);
				return;
			}
			t.hostname && !Yn(i, t.hostname) && n.issues.push({
				code: "invalid_format",
				format: "url",
				note: "Invalid hostname",
				pattern: t.hostname.source,
				input: n.value,
				inst: e,
				continue: !t.abort
			}), t.protocol && !Xn(i, t.protocol) && n.issues.push({
				code: "invalid_format",
				format: "url",
				note: "Invalid protocol",
				pattern: t.protocol.source,
				input: n.value,
				inst: e,
				continue: !t.abort
			}), n.value = t.normalize ? i.href : Jn(r);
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
}), Qn = /*@__PURE__*/ w("$ZodEmoji", (e, t) => {
	t.pattern ??= Xt(), k.init(e, t);
}), $n = /*@__PURE__*/ w("$ZodNanoID", (e, t) => {
	if (t.length !== void 0 && (!Number.isInteger(t.length) || t.length < 1)) throw Error(`Invalid nanoid length: ${t.length}`);
	t.pattern ??= t.length === void 0 ? Ut : Wt(t.length), k.init(e, t);
}), er = /*@__PURE__*/ w("$ZodCUID", (e, t) => {
	t.pattern ??= Rt, k.init(e, t);
}), tr = /*@__PURE__*/ w("$ZodCUID2", (e, t) => {
	t.pattern ??= zt, k.init(e, t);
}), nr = /*@__PURE__*/ w("$ZodULID", (e, t) => {
	t.pattern ??= Bt, k.init(e, t);
}), rr = /*@__PURE__*/ w("$ZodXID", (e, t) => {
	t.pattern ??= Vt, k.init(e, t);
}), ir = /*@__PURE__*/ w("$ZodKSUID", (e, t) => {
	t.pattern ??= Ht, k.init(e, t);
}), ar = /*@__PURE__*/ w("$ZodISODateTime", (e, t) => {
	t.pattern ??= dn(t), k.init(e, t);
}), or = /*@__PURE__*/ w("$ZodISODate", (e, t) => {
	t.pattern ??= cn, k.init(e, t);
}), sr = /*@__PURE__*/ w("$ZodISOTime", (e, t) => {
	t.pattern ??= un(t), k.init(e, t);
}), cr = /*@__PURE__*/ w("$ZodISODuration", (e, t) => {
	t.pattern ??= Gt, k.init(e, t);
}), lr = /*@__PURE__*/ w("$ZodIPv4", (e, t) => {
	t.pattern ??= Zt, k.init(e, t);
}), ur = /^[0-9a-fA-F:.]+$/;
function dr(e) {
	return ur.test(e) ? Wn(`http://[${e}]`) : !1;
}
var fr = /*@__PURE__*/ w("$ZodIPv6", (e, t) => {
	t.pattern ??= Qt, k.init(e, t), e._zod.check = (n) => {
		dr(n.value) || n.issues.push({
			code: "invalid_format",
			format: "ipv6",
			input: n.value,
			inst: e,
			continue: !t.abort
		});
	};
}), pr = /*@__PURE__*/ w("$ZodCIDRv4", (e, t) => {
	t.pattern ??= $t, k.init(e, t);
});
function mr(e) {
	let t = e.split("/");
	if (t.length !== 2) return !1;
	let [n, r] = t;
	if (!r) return !1;
	let i = Number(r);
	return `${i}` !== r || i < 0 || i > 128 ? !1 : dr(n);
}
var hr = /*@__PURE__*/ w("$ZodCIDRv6", (e, t) => {
	t.pattern ??= en, k.init(e, t), e._zod.check = (n) => {
		mr(n.value) || n.issues.push({
			code: "invalid_format",
			format: "cidrv6",
			input: n.value,
			inst: e,
			continue: !t.abort
		});
	};
});
function gr(e) {
	if (e === "") return !0;
	if (/\s/.test(e) || e.length % 4 != 0) return !1;
	try {
		return atob(e), !0;
	} catch {
		return !1;
	}
}
var _r = /^[0-9a-zA-Z+/]*={0,2}$/, vr = /*@__PURE__*/ w("$ZodBase64", (e, t) => {
	t.pattern ??= _r, k.init(e, t), e._zod.check = (n) => {
		gr(n.value) || n.issues.push({
			code: "invalid_format",
			format: "base64",
			input: n.value,
			inst: e,
			continue: !t.abort
		});
	};
}), yr = /^[A-Za-z0-9_-]*$/;
function br(e) {
	if (!yr.test(e)) return !1;
	let t = e.replace(/[-_]/g, (e) => e === "-" ? "+" : "/");
	return gr(t.padEnd(Math.ceil(t.length / 4) * 4, "="));
}
var xr = /*@__PURE__*/ w("$ZodBase64URL", (e, t) => {
	t.pattern ??= yr, k.init(e, t), e._zod.check = (n) => {
		br(n.value) || n.issues.push({
			code: "invalid_format",
			format: "base64url",
			input: n.value,
			inst: e,
			continue: !t.abort
		});
	};
}), Sr = /*@__PURE__*/ w("$ZodE164", (e, t) => {
	t.pattern ??= an, k.init(e, t);
});
function Cr(e, t = null) {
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
var wr = /*@__PURE__*/ w("$ZodJWT", (e, t) => {
	k.init(e, t), e._zod.check = (n) => {
		Cr(n.value, t.alg) || n.issues.push({
			code: "invalid_format",
			format: "jwt",
			input: n.value,
			inst: e,
			continue: !t.abort
		});
	};
}), Tr = /*@__PURE__*/ w("$ZodNumber", (e, t) => {
	O.init(e, t), e._zod.pattern = mn, e._zod.parse = (n, r) => {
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
}), Er = /*@__PURE__*/ w("$ZodNumberFormat", (e, t) => {
	Cn.init(e, t), Tr.init(e, t);
}), Dr = /*@__PURE__*/ w("$ZodBoolean", (e, t) => {
	O.init(e, t), e._zod.pattern = hn, e._zod.parse = (n, r) => {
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
}), Or = /*@__PURE__*/ w("$ZodUnknown", (e, t) => {
	O.init(e, t), e._zod.parse = (e) => e;
}), kr = /*@__PURE__*/ w("$ZodNever", (e, t) => {
	O.init(e, t), e._zod.parse = (t, n) => (t.issues.push({
		expected: "never",
		code: "invalid_type",
		input: t.value,
		inst: e
	}), t);
});
function Ar(e, t) {
	let n = Re(e._zod.def.checks);
	if (!n.length) return;
	let r = Math.min(...n.map((e) => e[0])), i = e._zod.parse;
	e._zod.parse = (n, a) => {
		let o = t(n.value);
		if (o > r && !a?.skipChecks && a?.direction !== "backward") {
			for (let [t, r] of Re(e._zod.def.checks)) if (o > t && r._zod.def.when(n)) {
				let t = n.issues.length;
				return r._zod.check(n), n.issues[t].continue = !1, ze(n.issues, t, e), n;
			}
		}
		return i(n, a);
	};
}
var jr = (e) => Array.isArray(e) ? e.length : -1;
function Mr(e, t, n) {
	e.issues.length && t.issues.push(...Ie(n, e.issues)), t.value[n] = e.value;
}
var Nr = /*@__PURE__*/ w("$ZodArray", (e, t) => {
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
			if (c instanceof Promise) o.push(c.then((t) => Mr(t, r, e)));
			else if (Mr(c, r, e), s && c.issues.length !== 0 && S(c)) break;
		}
		return o.length ? Promise.all(o).then(() => r) : r;
	}, Ar(e, jr);
});
function Pr(e, t, n, r, i, a) {
	let o = n in r, s = a === "optional";
	if (o || !s || i !== "optional") {
		if (e.issues.length) {
			if (i !== void 0 && s && !o) return;
			t.issues.push(...Ie(n, e.issues));
		}
		!o && i === void 0 ? e.issues.length || t.issues.push({
			code: "invalid_type",
			expected: "nonoptional",
			input: void 0,
			path: [n]
		}) : e.value === void 0 ? (o || i === "defaulted" && !s) && (t.value[n] = void 0) : t.value[n] = e.value;
	}
}
var Fr = [];
function Ir(e) {
	let t = Object.keys(e.shape), n = Object.getOwnPropertySymbols(e.shape), r = n.length ? n : Fr, i = r.length ? [...t, ...r] : t;
	for (let t of i) if (!e.shape?.[t]?._zod?.traits?.has("$ZodType")) throw Error(`Invalid element at key "${String(t)}": expected a Zod schema`);
	let a = Ce(e.shape);
	return {
		...e,
		allKeys: i,
		symbolKeys: r,
		keySet: new Set(t),
		numKeys: t.length,
		optionalKeys: new Set(a)
	};
}
function Lr(e, t, n, r, i, a, o) {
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
		a instanceof Promise ? e.push(a.then((e) => Pr(e, n, i, t, d, f))) : Pr(a, n, i, t, d, f);
	}
	return s.length && n.issues.push({
		code: "unrecognized_keys",
		keys: s,
		input: t,
		inst: a,
		continue: !0
	}), e.length ? Promise.all(e).then(() => n) : n;
}
var Rr = /*@__PURE__*/ w("$ZodObject", (e, t) => {
	O.init(e, t);
	let n = Object.getOwnPropertyDescriptor(t, "shape"), r = n?.get ? n.get.raw : t.shape ?? {};
	if (r) {
		let e = () => {
			let n = { ...r };
			return Object.defineProperty(t, "shape", { value: n }), e.raw = n, n;
		};
		e.raw = r, Object.defineProperty(t, "shape", { get: e });
	}
	let i = ie(() => Ir(t));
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
	let a = ge, o = t.catchall, s, c = T.memoizer;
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
			s instanceof Promise ? l.push(s.then((n) => Pr(n, t, e, r, a, o))) : Pr(s, t, e, r, a, o);
		}
		return o ? Lr(l, r, t, n, i.value, e, d === !0) : l.length ? Promise.all(l).then(() => t) : t;
	};
}), zr = /*@__PURE__*/ w("$ZodObjectJIT", (e, t) => {
	Rr.init(e, t);
	let n = e._zod.parse, r = ie(() => Ir(t)), i = T.memoizer, a = (t) => {
		let n = r.value, a = n.symbolKeys, o = new Fn(["payload", "ctx"], {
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
			let n = l[e], r = typeof e == "symbol" ? `syms[${a.indexOf(e)}]` : pe(e), i = `${r} in input`, u = t[e], d = u?._zod?.optin, f = d !== void 0, p = u?._zod?.optout === "optional";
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
	}, o, s = ge, c = !T.jitless, l = c && _e.value, u = t.catchall, d;
	e._zod.parse = (i, f) => {
		d ??= r.value;
		let p = i.value;
		return s(p) ? c && l && f?.async === !1 && f.jitless !== !0 ? (o ||= a(t.shape), i = o(i, f), u ? Lr([], p, i, f, d, e, f?.abortEarly === !0) : i) : n(i, f) : (i.issues.push({
			expected: "object",
			code: "invalid_type",
			input: p,
			inst: e
		}), i);
	};
});
function Br(e, t, n, r) {
	for (let n of e) if (n.issues.length === 0) return t.value = n.value, t;
	let i = e.filter((e) => !S(e));
	return i.length === 1 ? (t.value = i[0].value, i[0]) : (t.issues.push({
		code: "invalid_union",
		input: t.value,
		inst: n,
		errors: e.map((e) => e.issues.map((e) => Be(e, r, E())))
	}), t);
}
var Vr = /*@__PURE__*/ w("$ZodUnion", (e, t) => {
	O.init(e, t), C(e, "optin", (e) => e.def.options.some((e) => e._zod.optin === "defaulted") ? "defaulted" : e.def.options.some((e) => e._zod.optin !== void 0) ? "optional" : void 0), C(e, "optout", (e) => e.def.options.some((e) => e._zod.optout === "optional") ? "optional" : void 0), C(e, "values", (e) => {
		if (e.def.options.every((e) => e._zod.values)) return new Set(e.def.options.flatMap((e) => Array.from(e._zod.values)));
	}), C(e, "pattern", (e) => {
		if (e.def.options.every((e) => e._zod.pattern)) {
			let t = e.def.options.map((e) => e._zod.pattern);
			return RegExp(`^(${t.map((e) => oe(e.source)).join("|")})$`);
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
		return a ? Promise.all(o).then((t) => Br(t, r, e, i)) : Br(o, r, e, i);
	};
});
function Hr(e) {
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
var Ur = /*@__PURE__*/ w("$ZodDiscriminatedUnion", (e, t) => {
	t.inclusive = !1, Vr.init(e, t);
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
		let r = ce(e._zod.def);
		if (r && !Object.prototype.hasOwnProperty.call(r, t.discriminator)) throw Error(`Invalid discriminated union option at index "${n}"`);
	});
	let r = ie(() => Hr(t));
	e._zod.parse = (i, a) => {
		let o = i.value;
		if (!ge(o)) return i.issues.push({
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
}), Wr = /*@__PURE__*/ w("$ZodIntersection", (e, t) => {
	O.init(e, t), e._zod.parse = (e, n) => {
		let r = e.value, i = t.left._zod.run({
			value: r,
			issues: []
		}, n), a = t.right._zod.run({
			value: r,
			issues: []
		}, n);
		return i instanceof Promise || a instanceof Promise ? Promise.all([i, a]).then(([t, n]) => Kr(e, t, n)) : Kr(e, i, a);
	};
});
function Gr(e, t) {
	if (e === t || e instanceof Date && t instanceof Date && +e == +t) return {
		valid: !0,
		data: e
	};
	if (ve(e) && ve(t)) {
		let n = Object.keys(t), r = Object.keys(e).filter((e) => n.indexOf(e) !== -1), i = {
			...e,
			...t
		};
		Object.prototype.hasOwnProperty.call(i, "__proto__") && delete i.__proto__;
		for (let n of r) {
			if (n === "__proto__") continue;
			let r = Gr(e[n], t[n]);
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
			let i = Gr(e[r], t[r]);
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
function Kr(e, t, n) {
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
	let c = Gr(t.value, n.value);
	if (!c.valid) {
		if (S(e)) return e;
		throw Error(`Unmergable intersection. Error path: ${JSON.stringify(c.mergeErrorPath)}`);
	}
	return e.value = c.data, e;
}
var qr = /*@__PURE__*/ w("$ZodTuple", (e, t) => {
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
		let s = [], c = Jr(n, "optin"), l = Jr(n, "optout");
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
				r instanceof Promise ? s.push(r.then((t) => Yr(t, i, e))) : Yr(r, i, e);
			}
		}
		return s.length ? Promise.all(s).then(() => Xr(u, i, n, o, l)) : Xr(u, i, n, o, l);
	};
});
function Jr(e, t) {
	for (let n = e.length - 1; n >= 0; n--) if (!(t === "optin" ? e[n]._zod.optin !== void 0 : e[n]._zod.optout === "optional")) return n + 1;
	return 0;
}
function Yr(e, t, n) {
	e.issues.length && t.issues.push(...Ie(n, e.issues)), t.value[n] = e.value;
}
function Xr(e, t, n, r, i) {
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
			t.issues.push(...Ie(a, o.issues));
		}
		t.value[a] = o.value;
	}
	for (let e = t.value.length - 1; e >= r.length && n[e]._zod.optout === "optional" && t.value[e] === void 0; e--) t.value.length = e;
	return t;
}
var Zr = /*@__PURE__*/ w("$ZodRecord", (e, t) => {
	O.init(e, t);
	let n = T.memoizer;
	n?.attach(e), e._zod.parse = (r, i) => {
		let a = r.value;
		if (!ve(a)) return r.issues.push({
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
						issues: s.issues.map((e) => Be(e, i, E())),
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
					e.issues.length && r.issues.push(...Ie(n, e.issues)), r.value[l] = e.value;
				})) : (u.issues.length && r.issues.push(...Ie(n, u.issues)), r.value[l] = u.value);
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
				if (typeof n == "string" && mn.test(n) && l.issues.length) {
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
						issues: l.issues.map((e) => Be(e, i, E())),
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
					e.issues.length && r.issues.push(...Ie(n, e.issues)), r.value[u] = e.value;
				})) : (d.issues.length && r.issues.push(...Ie(n, d.issues)), r.value[u] = d.value);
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
}), Qr = /*@__PURE__*/ w("$ZodEnum", (e, t) => {
	O.init(e, t);
	let n = ee(t.entries), r = new Set(n);
	e._zod.values = r, C(e, "pattern", (e) => {
		let t = ee(e.def.entries).filter((e) => be.has(typeof e));
		return RegExp(t.length ? `^(${t.map((e) => xe(e.toString())).join("|")})$` : "^[^\\s\\S]$");
	}), e._zod.parse = (t, i) => {
		let a = t.value;
		return r.has(a) || t.issues.push({
			code: "invalid_value",
			values: n,
			input: a,
			inst: e
		}), t;
	};
}), $r = /*@__PURE__*/ w("$ZodLiteral", (e, t) => {
	O.init(e, t);
	let n = new Set(t.values);
	e._zod.values = n, C(e, "pattern", (e) => {
		let t = e.def.values;
		return RegExp(t.length ? `^(${t.map((e) => typeof e == "string" ? xe(e) : e ? xe(e.toString()) : String(e)).join("|")})$` : "^[^\\s\\S]$");
	}), e._zod.parse = (r, i) => {
		let a = r.value;
		return n.has(a) || r.issues.push({
			code: "invalid_value",
			values: t.values,
			input: a,
			inst: e
		}), r;
	};
}), ei = /*@__PURE__*/ w("$ZodTransform", (e, t) => {
	O.init(e, t), e._zod.optin = "optional", T.memoizer?.guard(e), e._zod.parse = (n, r) => {
		if (r.direction === "backward") throw new lt(e.constructor.name);
		let i = t.transform(n.value, n);
		if (r.async) return (i instanceof Promise ? i : Promise.resolve(i)).then((e) => (n.value = e, n));
		if (i instanceof Promise) throw new ct();
		return n.value = i, n;
	};
});
function ti(e, t) {
	return e.value = t.issues.length ? void 0 : t.value, e;
}
var ni = /*@__PURE__*/ w("$ZodOptional", (e, t) => {
	O.init(e, t), C(e, "optin", (e) => e.def.innerType._zod.optin === "defaulted" ? "defaulted" : "optional"), e._zod.optout = "optional", C(e, "values", (e) => {
		let t = e.def.innerType._zod.values;
		return t ? /* @__PURE__ */ new Set([...t, void 0]) : void 0;
	}), C(e, "pattern", (e) => {
		let t = e.def.innerType._zod.pattern;
		return t ? RegExp(`^(${oe(t.source)})?$`) : void 0;
	}), e._zod.parse = (e, n) => {
		if (e.value === void 0) {
			if (t.innerType._zod.optin !== "defaulted") return e;
			let r = t.innerType._zod.run({
				value: e.value,
				issues: []
			}, n);
			return r instanceof Promise ? r.then((t) => ti(e, t)) : ti(e, r);
		}
		return t.innerType._zod.run(e, n);
	};
}), ri = /*@__PURE__*/ w("$ZodExactOptional", (e, t) => {
	ni.init(e, t), C(e, "values", (e) => e.def.innerType._zod.values), C(e, "pattern", (e) => e.def.innerType._zod.pattern), e._zod.parse = (e, n) => t.innerType._zod.run(e, n);
}), ii = /*@__PURE__*/ w("$ZodNullable", (e, t) => {
	O.init(e, t), C(e, "optin", (e) => e.def.innerType._zod.optin), C(e, "optout", (e) => e.def.innerType._zod.optout), C(e, "pattern", (e) => {
		let t = e.def.innerType._zod.pattern;
		return t ? RegExp(`^(${oe(t.source)}|null)$`) : void 0;
	}), C(e, "values", (e) => e.def.innerType._zod.values ? /* @__PURE__ */ new Set([...e.def.innerType._zod.values, null]) : void 0), e._zod.parse = (e, n) => e.value === null ? e : t.innerType._zod.run(e, n);
}), ai = /*@__PURE__*/ w("$ZodDefault", (e, t) => {
	O.init(e, t), e._zod.optin = "defaulted", C(e, "values", (e) => e.def.innerType._zod.values), e._zod.parse = (e, n) => {
		if (n.direction === "backward") return t.innerType._zod.run(e, n);
		if (e.value === void 0) return e.value = t.defaultValue, e;
		let r = t.innerType._zod.run(e, n);
		return r instanceof Promise ? r.then((e) => oi(e, t)) : oi(r, t);
	};
});
function oi(e, t) {
	return e.value === void 0 && (e.value = t.defaultValue), e;
}
var si = /*@__PURE__*/ w("$ZodPrefault", (e, t) => {
	O.init(e, t), e._zod.optin = "defaulted", C(e, "values", (e) => e.def.innerType._zod.values), e._zod.parse = (e, n) => (n.direction === "backward" || e.value === void 0 && (e.value = t.defaultValue), t.innerType._zod.run(e, n));
}), ci = /*@__PURE__*/ w("$ZodNonOptional", (e, t) => {
	O.init(e, t), C(e, "values", (e) => {
		let t = e.def.innerType._zod.values;
		return t ? new Set([...t].filter((e) => e !== void 0)) : void 0;
	}), e._zod.parse = (n, r) => {
		let i = t.innerType._zod.run(n, r);
		return i instanceof Promise ? i.then((t) => li(t, e)) : li(i, e);
	};
});
function li(e, t) {
	return !e.issues.length && e.value === void 0 && e.issues.push({
		code: "invalid_type",
		expected: "nonoptional",
		input: e.value,
		inst: t
	}), e;
}
function ui(e, t, n, r) {
	return t.issues.length ? (e.value = n.catchValue({
		...t,
		value: e.value,
		error: { issues: t.issues.map((e) => Be(e, r, E())) },
		input: e.value
	}), e) : (e.value = t.value, t.memo && (e.memo = !0), e);
}
var di = /*@__PURE__*/ w("$ZodCatch", (e, t) => {
	O.init(e, t), C(e, "optin", (e) => e.def.innerType._zod.optin === "defaulted" ? "defaulted" : "optional"), C(e, "optout", (e) => e.def.innerType._zod.optout), C(e, "values", (e) => e.def.innerType._zod.values), e._zod.parse = (e, n) => {
		if (n.direction === "backward") return t.innerType._zod.run(e, n);
		let r = t.innerType._zod.run({
			value: e.value,
			issues: []
		}, n);
		return r instanceof Promise ? r.then((r) => ui(e, r, t, n)) : ui(e, r, t, n);
	};
}), fi = /*@__PURE__*/ w("$ZodPipe", (e, t) => {
	O.init(e, t), C(e, "values", (e) => e.def.in._zod.values), C(e, "optin", (e) => e.def.in._zod.optin), C(e, "optout", (e) => e.def.out._zod.optout), C(e, "propValues", (e) => e.def.in._zod.propValues), e._zod.parse = (e, n) => {
		if (n.direction === "backward") {
			let r = t.out._zod.run(e, n);
			return r instanceof Promise ? r.then((e) => pi(e, t.in, n)) : pi(r, t.in, n);
		}
		let r = t.in._zod.run(e, n);
		return r instanceof Promise ? r.then((e) => pi(e, t.out, n)) : pi(r, t.out, n);
	};
});
function pi(e, t, n) {
	return e.issues.some((e) => e.code !== "unrecognized_keys") ? (e.aborted = !0, e) : t._zod.run({
		value: e.value,
		issues: e.issues
	}, n);
}
var mi = /*@__PURE__*/ w("$ZodReadonly", (e, t) => {
	O.init(e, t), C(e, "propValues", (e) => e.def.innerType._zod.propValues), C(e, "values", (e) => e.def.innerType._zod.values), C(e, "optin", (e) => e.def.innerType?._zod?.optin), C(e, "optout", (e) => e.def.innerType?._zod?.optout), e._zod.parse = (e, n) => {
		if (n.direction === "backward") return t.innerType._zod.run(e, n);
		let r = t.innerType._zod.run(e, n);
		return r instanceof Promise ? r.then(hi) : hi(r);
	};
});
function hi(e) {
	return e.memo || (e.value = Object.freeze(e.value)), e;
}
var gi = /*@__PURE__*/ w("$ZodCustom", (e, t) => {
	D.init(e, t), O.init(e, t), e._zod.parse = (e, t) => e, e._zod.check = (n) => {
		let r = n.value, i = t.fn(r);
		if (i instanceof Promise) return i.then((t) => _i(t, n, r, e));
		_i(i, n, r, e);
	};
});
function _i(e, t, n, r) {
	if (!e) {
		let e = {
			code: "custom",
			input: n,
			inst: r,
			path: [...r._zod.def.path ?? []],
			continue: !r._zod.def.abort
		};
		r._zod.def.params && (e.params = r._zod.def.params), t.issues.push(Ge(e));
	}
}
// node_modules/zod/v4/core/memoizer.js
var vi = class extends Error {
	constructor() {
		super("Cannot parse a reference cycle that closes through a transform"), this.name = "ZodCyclicError";
	}
}, yi = "~memo", bi = [];
function xi(e) {
	return typeof e == "object" && !!e;
}
function Si(e) {
	return e.map((e) => e.path ? {
		...e,
		path: e.path.slice()
	} : { ...e });
}
var Ci = /*@__PURE__*/ new WeakMap(), wi = 0, Ti = 1, Ei = 2;
function Di(e, t, n) {
	let r = Ci.get(e);
	if (r !== void 0) return r ? Ei : wi;
	if (t.has(e)) return Ei;
	t.add(e);
	let i = wi, a = (e) => {
		if (i !== Ei && e?._zod) {
			let r = Di(e, t, n);
			r > i && (i = r);
		}
	}, o = (e, r) => {
		let i = wi;
		for (let a of Reflect.ownKeys(e)) {
			let o = Object.getOwnPropertyDescriptor(e, a);
			if (r && !o.enumerable) continue;
			let s = o.get ? Ti : o.value?._zod ? Di(o.value, t, n) : wi;
			s > i && (i = s);
		}
		return i;
	}, s = (e) => {
		e > i && (i = e);
	}, c = e._zod.def;
	switch (c.type) {
		case "object": {
			let e = ce(c);
			s(e ? o(e, !0) : Ti), a(c.catchall);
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
			s(r ? Di(r, t, !1) : Ti);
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
	return t.delete(e), Oi(e, i);
}
function Oi(e, t) {
	return t !== Ti && Ci.set(e, t === Ei), t;
}
function ki(e, t) {
	let n = e.buckets.get(t);
	return n || (n = /* @__PURE__ */ new WeakMap(), e.buckets.set(t, n)), n;
}
var Ai, ji = [], Mi = {
	alloc(e, t, n) {
		let r = Ai;
		if (!r) return n;
		Ai = void 0;
		let i = {
			value: n,
			issues: null
		};
		return r.set(t.value, i), ji.push(i), n;
	},
	guard(e) {
		var t;
		(t = e._zod).deferred ?? (t.deferred = []), e._zod.deferred.push(() => {
			let t = e._zod.parse, n = (e, n) => {
				if (n.direction !== "backward" && Pi(n, e.value)) throw new vi();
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
					let i = Di(e, /* @__PURE__ */ new Set(), !1);
					if (i === wi) return e._zod.parse = t, e._zod.run === o && (e._zod.run = t), t(s, c);
					i === Ei || r ? n = !0 : r = !0;
				}
				let l = s.value;
				if (!xi(l)) return t(s, c);
				let u = c[yi];
				u || (u = {
					buckets: /* @__PURE__ */ new WeakMap(),
					backEdges: void 0
				}, c[yi] = u);
				let d;
				i === c ? d = a : (d = ki(u, e), i = c, a = d);
				let f = d.get(l);
				if (f) return s.value = f.value, f.issues ? f.issues.length && s.issues.push(...Si(f.issues)) : (s.memo = !0, u.backEdges ?? (u.backEdges = /* @__PURE__ */ new WeakSet()), u.backEdges.add(f.value)), s;
				Ai = d;
				let p = ji.length, m = t(s, c);
				Ai = void 0;
				let h = ji.length > p ? ji.pop() : void 0;
				return m instanceof Promise ? m.then((e) => (h && (h.issues = e.issues.length ? Si(e.issues) : bi), e)) : (h && (h.issues = m.issues.length ? Si(m.issues) : bi), m);
			};
			e._zod.parse = o, e._zod.run === t && (e._zod.run = o);
		});
	}
};
function Ni() {
	return Mi;
}
function Pi(e, t) {
	let n = e[yi]?.backEdges;
	return n !== void 0 && xi(t) && n.has(t);
}
// node_modules/zod/v4/locales/en.js
var Fi = () => {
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
			case "invalid_type": return `Invalid input: expected ${i(e.expected)}, received ${i(We(e.input), e.input)}`;
			case "invalid_value": return e.values.length === 1 ? `Invalid input: expected ${Se(e.values[0])}` : `Invalid option: expected one of ${te(e.values, "|")}`;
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
			case "unrecognized_keys": return `Unrecognized key${e.keys.length > 1 ? "s" : ""}: ${te(e.keys, ", ")}`;
			case "invalid_key": return `Invalid key in ${e.origin}`;
			case "invalid_union": return e.options && Array.isArray(e.options) && e.options.length > 0 ? `Invalid discriminator value. Expected ${e.options.map((e) => `'${e}'`).join(" | ")}` : e.inclusive === !1 ? "Invalid input: more than one option matched" : "Invalid input";
			case "invalid_element": return `Invalid value in ${e.origin}`;
			default: return "Invalid input";
		}
	};
};
function Ii() {
	return { localeError: Fi() };
}
// node_modules/zod/v4/core/registries.js
var Li, Ri = class {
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
function zi() {
	return new Ri();
}
(Li = globalThis).__zod_globalRegistry ?? (Li.__zod_globalRegistry = zi());
var Bi = globalThis.__zod_globalRegistry;
// node_modules/zod/v4/core/api.js
function Vi(e) {
	return e.checks &&= [...e.checks], e;
}
// @__NO_SIDE_EFFECTS__
function Hi(e, t) {
	return new e(Vi({
		type: "string",
		...x(t)
	}));
}
// @__NO_SIDE_EFFECTS__
function Ui(e, t) {
	return new e({
		type: "string",
		format: "email",
		check: "string_format",
		abort: !1,
		...x(t)
	});
}
// @__NO_SIDE_EFFECTS__
function Wi(e, t) {
	return new e({
		type: "string",
		format: "guid",
		check: "string_format",
		abort: !1,
		...x(t)
	});
}
// @__NO_SIDE_EFFECTS__
function Gi(e, t) {
	return new e({
		type: "string",
		format: "uuid",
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
		version: "v4",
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
		version: "v6",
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
		version: "v7",
		...x(t)
	});
}
// @__NO_SIDE_EFFECTS__
function Yi(e, t) {
	return new e({
		type: "string",
		format: "url",
		check: "string_format",
		abort: !1,
		...x(t)
	});
}
// @__NO_SIDE_EFFECTS__
function Xi(e, t) {
	return new e({
		type: "string",
		format: "emoji",
		check: "string_format",
		abort: !1,
		...x(t)
	});
}
// @__NO_SIDE_EFFECTS__
function Zi(e, t) {
	return new e({
		type: "string",
		format: "nanoid",
		check: "string_format",
		abort: !1,
		...x(t)
	});
}
// @__NO_SIDE_EFFECTS__
function Qi(e, t) {
	return new e({
		type: "string",
		format: "cuid",
		check: "string_format",
		abort: !1,
		...x(t)
	});
}
// @__NO_SIDE_EFFECTS__
function $i(e, t) {
	return new e({
		type: "string",
		format: "cuid2",
		check: "string_format",
		abort: !1,
		...x(t)
	});
}
// @__NO_SIDE_EFFECTS__
function ea(e, t) {
	return new e({
		type: "string",
		format: "ulid",
		check: "string_format",
		abort: !1,
		...x(t)
	});
}
// @__NO_SIDE_EFFECTS__
function ta(e, t) {
	return new e({
		type: "string",
		format: "xid",
		check: "string_format",
		abort: !1,
		...x(t)
	});
}
// @__NO_SIDE_EFFECTS__
function na(e, t) {
	return new e({
		type: "string",
		format: "ksuid",
		check: "string_format",
		abort: !1,
		...x(t)
	});
}
// @__NO_SIDE_EFFECTS__
function ra(e, t) {
	return new e({
		type: "string",
		format: "ipv4",
		check: "string_format",
		abort: !1,
		...x(t)
	});
}
// @__NO_SIDE_EFFECTS__
function ia(e, t) {
	return new e({
		type: "string",
		format: "ipv6",
		check: "string_format",
		abort: !1,
		...x(t)
	});
}
// @__NO_SIDE_EFFECTS__
function aa(e, t) {
	return new e({
		type: "string",
		format: "cidrv4",
		check: "string_format",
		abort: !1,
		...x(t)
	});
}
// @__NO_SIDE_EFFECTS__
function oa(e, t) {
	return new e({
		type: "string",
		format: "cidrv6",
		check: "string_format",
		abort: !1,
		...x(t)
	});
}
// @__NO_SIDE_EFFECTS__
function sa(e, t) {
	return new e({
		type: "string",
		format: "base64",
		check: "string_format",
		abort: !1,
		...x(t)
	});
}
// @__NO_SIDE_EFFECTS__
function ca(e, t) {
	return new e({
		type: "string",
		format: "base64url",
		check: "string_format",
		abort: !1,
		...x(t)
	});
}
// @__NO_SIDE_EFFECTS__
function la(e, t) {
	return new e({
		type: "string",
		format: "e164",
		check: "string_format",
		abort: !1,
		...x(t)
	});
}
// @__NO_SIDE_EFFECTS__
function ua(e, t) {
	return new e({
		type: "string",
		format: "jwt",
		check: "string_format",
		abort: !1,
		...x(t)
	});
}
// @__NO_SIDE_EFFECTS__
function da(e, t) {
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
function fa(e, t) {
	return new e({
		type: "string",
		format: "date",
		check: "string_format",
		...x(t)
	});
}
// @__NO_SIDE_EFFECTS__
function pa(e, t) {
	return new e({
		type: "string",
		format: "time",
		check: "string_format",
		precision: null,
		...x(t)
	});
}
// @__NO_SIDE_EFFECTS__
function ma(e, t) {
	return new e({
		type: "string",
		format: "duration",
		check: "string_format",
		...x(t)
	});
}
// @__NO_SIDE_EFFECTS__
function ha(e, t) {
	return new e(Vi({
		type: "number",
		checks: [],
		...x(t)
	}));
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
	return new bn({
		check: "less_than",
		...x(t),
		value: e,
		inclusive: !1
	});
}
// @__NO_SIDE_EFFECTS__
function xa(e, t) {
	return new bn({
		check: "less_than",
		...x(t),
		value: e,
		inclusive: !0
	});
}
// @__NO_SIDE_EFFECTS__
function Sa(e, t) {
	return new xn({
		check: "greater_than",
		...x(t),
		value: e,
		inclusive: !1
	});
}
// @__NO_SIDE_EFFECTS__
function Ca(e, t) {
	return new xn({
		check: "greater_than",
		...x(t),
		value: e,
		inclusive: !0
	});
}
// @__NO_SIDE_EFFECTS__
function wa(e, t) {
	return new Sn({
		check: "multiple_of",
		...x(t),
		value: e
	});
}
// @__NO_SIDE_EFFECTS__
function Ta(e, t) {
	return new wn({
		check: "max_length",
		...x(t),
		maximum: e
	});
}
// @__NO_SIDE_EFFECTS__
function Ea(e, t) {
	return new Tn({
		check: "min_length",
		...x(t),
		minimum: e
	});
}
// @__NO_SIDE_EFFECTS__
function Da(e, t) {
	return new En({
		check: "length_equals",
		...x(t),
		length: e
	});
}
// @__NO_SIDE_EFFECTS__
function Oa(e, t) {
	return new On({
		check: "string_format",
		format: "regex",
		...x(t),
		pattern: e
	});
}
// @__NO_SIDE_EFFECTS__
function ka(e) {
	return new kn({
		check: "string_format",
		format: "lowercase",
		...x(e)
	});
}
// @__NO_SIDE_EFFECTS__
function Aa(e) {
	return new An({
		check: "string_format",
		format: "uppercase",
		...x(e)
	});
}
// @__NO_SIDE_EFFECTS__
function ja(e, t) {
	return new jn({
		check: "string_format",
		format: "includes",
		...x(t),
		includes: e
	});
}
// @__NO_SIDE_EFFECTS__
function Ma(e, t) {
	return new Mn({
		check: "string_format",
		format: "starts_with",
		...x(t),
		prefix: e
	});
}
// @__NO_SIDE_EFFECTS__
function Na(e, t) {
	return new Nn({
		check: "string_format",
		format: "ends_with",
		...x(t),
		suffix: e
	});
}
// @__NO_SIDE_EFFECTS__
function Pa(e) {
	return new Pn({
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
	return /* @__PURE__ */ Pa((e) => me(e));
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
		if (typeof e == "string") t.issues.push(Ge(e, t.value, n._zod.def));
		else {
			let r = e;
			r.fatal && (r.continue = !1), r.code ??= "custom", "input" in r || (r.input = t.value), r.inst ??= n, r.continue ??= !n._zod.def.abort, t.issues.push(Ge(r));
		}
	}, e(t.value, t)), t);
	return n;
}
// @__NO_SIDE_EFFECTS__
function Ua(e, t) {
	let n = new D({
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
		metadataRegistry: e?.metadata ?? Bi,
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
	return c && Wa(o.schema, c), t.io === "input" && M(e) && (delete o.schema.examples, delete o.schema.default), t.io === "input" && "_prefault" in o.schema && ((r = o.schema).default ?? (r.default = o.schema._prefault)), delete o.schema._prefault, t.seen.get(e).schema;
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
var to = (e, t = {}) => (n) => {
	let r = Ga({
		...n,
		processors: t
	});
	return j(e, r), qa(r, e), eo(r, e);
}, no = (e, t, n = {}) => (r) => {
	let { libraryOptions: i, target: a } = r ?? {}, o = Ga({
		...i ?? {},
		target: a,
		io: t,
		processors: n
	});
	return j(e, o), qa(o, e), eo(o, e);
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
	number_format: po(we),
	bigint_format: po(Te),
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
function N(e) {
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
}, go = /* @__PURE__ */ new Map([[_r, tn], [yr, nn]]), _o = (e) => go.get(e) ?? e, vo = (e, t, n, r) => {
	let i = n;
	i.type = "string";
	let { minimum: a, maximum: o, format: s, patterns: c, contentEncoding: l, laxFormat: u } = N(e);
	if (typeof a == "number" && (i.minLength = a), typeof o == "number" && (i.maxLength = o), s && (i.format = ho[s] ?? s, i.format === "" && delete i.format, (s === "time" || u) && delete i.format), l && (i.contentEncoding = l), c && c.size > 0) {
		let e = [...c].map(_o);
		e.length === 1 ? i.pattern = e[0].source : e.length > 1 && (i.allOf = [...e.map((e) => ({
			...t.target === "draft-07" || t.target === "draft-04" || t.target === "openapi-3.0" ? { type: "string" } : {},
			pattern: e.source
		}))]);
	}
}, yo = (e, t, n, r) => {
	let i = n, { minimum: a, maximum: o, multipleOf: s, exclusiveMaximum: c, exclusiveMinimum: l, isInt: u } = N(e);
	i.type = u ? "integer" : "number";
	let d = typeof l == "number" && l >= (a ?? -1e400), f = typeof c == "number" && c <= (o ?? 1e400), p = t.target === "draft-04" || t.target === "openapi-3.0";
	if (d ? p ? (i.minimum = l, i.exclusiveMinimum = !0) : i.exclusiveMinimum = l : typeof a == "number" && (i.minimum = a), f ? p ? (i.maximum = c, i.exclusiveMaximum = !0) : i.exclusiveMaximum = c : typeof o == "number" && (i.maximum = o), s) {
		let n = /* @__PURE__ */ new Set();
		for (let a of s) Number.isFinite(a) && a !== 0 ? n.add(Math.abs(a)) : A(e, t, i, r, `A multipleOf divisor of ${a} cannot be represented in JSON Schema`);
		let [a, ...o] = n;
		a !== void 0 && (i.multipleOf = a), o.length && (i.allOf = [...i.allOf ?? [], ...o.map((e) => ({ multipleOf: e }))]);
	}
}, bo = (e, t, n, r) => {
	n.type = "boolean";
}, xo = (e, t, n, r) => {
	n.not = {};
}, So = (e, t, n, r) => {
	let i = ee(e._zod.def.entries);
	i.length === 0 ? n.not = {} : (i.every((e) => typeof e == "number") && (n.type = "number"), i.every((e) => typeof e == "string") && (n.type = "string"), n.enum = i);
}, Co = (e, t, n, r) => {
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
}, wo = (e, t, n, r) => {
	A(e, t, n, r, "Custom types cannot be represented in JSON Schema");
}, To = (e, t, n, r) => {
	A(e, t, n, r, "Transforms cannot be represented in JSON Schema");
}, Eo = (e, t, n, r) => {
	let i = n, a = e._zod.def, { minimum: o, maximum: s } = N(e);
	typeof o == "number" && (i.minItems = o), typeof s == "number" && (i.maxItems = s), i.type = "array", i.items = j(a.element, t, {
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
		(t.io === "input" ? Do(n) === void 0 : n._zod.optout === void 0) && s.push(e);
	}
	s.length > 0 && (i.required = s), a.catchall?._zod.def.type === "never" ? i.additionalProperties = !1 : a.catchall ? a.catchall && (i.additionalProperties = j(a.catchall, t, {
		...r,
		path: [...r.path, "additionalProperties"]
	})) : t.io === "output" && (i.additionalProperties = !1);
}, ko = (e, t, n, r) => {
	let i = e._zod.def, a = i.inclusive === !1, o = i.options.map((e, n) => j(e, t, {
		...r,
		path: [
			...r.path,
			a ? "oneOf" : "anyOf",
			n
		]
	}));
	a ? n.oneOf = o : n.anyOf = o;
}, Ao = (e, t, n, r) => {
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
}, jo = (e, t, n, r) => {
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
		if (!(t.io === "input" ? Do(e) !== void 0 : e._zod.optout === "optional")) break;
		u--;
	}
	let d = a.items.length, f = !a.rest;
	t.target === "draft-2020-12" ? (i.prefixItems = c, f ? i.items = !1 : l && (i.items = l), u > 0 && (i.minItems = u), f && (i.maxItems = d)) : t.target === "openapi-3.0" ? (i.items = { anyOf: c }, l && i.items.anyOf.push(l), u > 0 && (i.minItems = u), f && (i.maxItems = d)) : (i.items = c, f ? i.additionalItems = !1 : l && (i.additionalItems = l), u > 0 && (i.minItems = u), f && (i.maxItems = d));
	let { minimum: p, maximum: m } = N(e);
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
	return p.enum ? p.enum = p.enum.map((e) => typeof e == "number" ? String(e) : e) : typeof p.const == "number" && (p.const = String(p.const)), i && (p.type = "string", a || (p.pattern = (r.includes("number") ? mn : pn).source)), p;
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
		for (let t of s) _(i.patternProperties, _o(t).source, e);
	} else {
		if (t.target === "draft-07" || t.target === "draft-2020-12") {
			i.propertyNames = j(a.keyType, t, {
				...r,
				path: [...r.path, "propertyNames"]
			});
			let n = No.get(t);
			n || (n = [], No.set(t, n), t.deferred.push(() => Po(t))), n.push(e);
		}
		i.additionalProperties = j(a.valueType, t, {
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
	let i = e._zod.def, a = j(i.innerType, t, r), o = t.seen.get(e);
	t.target === "openapi-3.0" ? (o.ref = i.innerType, n.nullable = !0) : n.anyOf = [a, { type: "null" }];
}, Lo = (e, t, n, r) => {
	let i = e._zod.def;
	j(i.innerType, t, r);
	let a = t.seen.get(e);
	a.ref = i.innerType;
}, Ro = Symbol();
function zo(e, t, n, r, i) {
	let a = !1, o = JSON.stringify(e, (e, t) => typeof t == "bigint" ? (a = !0, null) : t);
	return a ? (A(t, n, r, i, "BigInt defaults cannot be represented in JSON Schema"), Ro) : JSON.parse(o);
}
var Bo = (e, t, n, r) => {
	let i = e._zod.def;
	j(i.innerType, t, r);
	let a = t.seen.get(e);
	a.ref = i.innerType;
	let o = zo(i.defaultValue, e, t, n, r);
	o !== Ro && (n.default = o);
}, Vo = (e, t, n, r) => {
	let i = e._zod.def;
	j(i.innerType, t, r);
	let a = t.seen.get(e);
	if (a.ref = i.innerType, t.io !== "input") return;
	let o = zo(i.defaultValue, e, t, n, r);
	o !== Ro && (n._prefault = o);
}, Ho = (e, t, n, r) => {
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
}, Uo = (e, t, n, r) => {
	let i = e._zod.def, a = i.in._zod.traits.has("$ZodTransform"), o = t.io === "input" ? a ? i.out : i.in : i.out;
	j(o, t, r);
	let s = t.seen.get(e);
	s.ref = o;
}, Wo = (e, t, n, r) => {
	let i = e._zod.def;
	j(i.innerType, t, r);
	let a = t.seen.get(e);
	a.ref = i.innerType, n.readOnly = !0;
}, Go = (e, t, n, r) => {
	let i = e._zod.def;
	j(i.innerType, t, r);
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
var P = /*@__PURE__*/ w("ZodError", (e, t) => {
	ht.init(e, t), e.name = "ZodError";
	let n = Object.getPrototypeOf(e);
	Ko.has(n) || (Ko.add(n), qo(n, "format", (e) => (t) => vt(e, t)), qo(n, "flatten", (e) => (t) => _t(e, t)), qo(n, "addIssue", (e) => (t) => {
		e.issues.push(t), e.message = JSON.stringify(e.issues, ne, 2);
	}), qo(n, "addIssues", (e) => (t) => {
		e.issues.push(...t), e.message = JSON.stringify(e.issues, ne, 2);
	}), Object.defineProperty(n, "isEmpty", {
		configurable: !0,
		enumerable: !1,
		get() {
			return this.issues.length === 0;
		}
	}));
}, void 0, { Parent: Error }), Jo = /* @__PURE__ */ bt(P), Yo = /* @__PURE__ */ xt(P), Xo = /* @__PURE__ */ St(P), Zo = /* @__PURE__ */ wt(P), Qo = /* @__PURE__ */ At(P), $o = /* @__PURE__ */ jt(P), es = /* @__PURE__ */ Mt(P), ts = /* @__PURE__ */ Nt(P), ns = /* @__PURE__ */ Pt(P), rs = /* @__PURE__ */ Ft(P), is = /* @__PURE__ */ It(P), as = /* @__PURE__ */ Lt(P);
// node_modules/zod/v4/classic/schemas.js
function os() {
	T.localeError || E(Ii());
}
function ss() {
	T.memoizer || E({ memoizer: Ni() });
}
var F = /*@__PURE__*/ w("ZodType", (e, t) => (os(), O.init(e, t), e.def = t, e.type = t.type, e), {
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
		return this.check(Cc(e, t));
	},
	superRefine(e, t) {
		return this.check(wc(e, t));
	},
	overwrite(e) {
		return this.check(/* @__PURE__ */ Pa(e));
	},
	optional() {
		return ac(this);
	},
	exactOptional() {
		return sc(this);
	},
	nullable() {
		return lc(this);
	},
	nullish() {
		return ac(lc(this));
	},
	nonoptional(e) {
		return hc(this, e);
	},
	array() {
		return z(this);
	},
	or(e) {
		return Gs([this, e]);
	},
	and(e) {
		return Ys(this, e);
	},
	transform(e) {
		return yc(this, rc(e));
	},
	default(e) {
		return dc(this, e);
	},
	prefault(e) {
		return pc(this, e);
	},
	catch(e) {
		return _c(this, e);
	},
	pipe(e) {
		return yc(this, e);
	},
	readonly() {
		return xc(this);
	},
	describe(e) {
		let t = this.clone();
		return Bi.add(t, { description: e }), t;
	},
	meta(...e) {
		if (e.length === 0) return Bi.get(this);
		let t = this.clone();
		return Bi.add(t, e[0]), t;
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
		return Je(this, "~standard", {
			...zn(this),
			jsonSchema: {
				input: no(this, "input"),
				output: no(this, "output")
			}
		});
	},
	set "~standard"(e) {
		qe(this, "~standard", e);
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
		qe(this, "spa", e);
	},
	validate(e, t) {
		return Dt(this, e, t);
	},
	validateAsync(e, t) {
		return kt(this, e, t);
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
		return Bi.get(this)?.description;
	},
	get _def() {
		return this._zod.def;
	}
}), cs = /*@__PURE__*/ w("_ZodString", (e, t) => {
	Bn.init(e, t), F.init(e, t), e._zod.processJSONSchema = (t, n, r) => vo(e, t, n, r);
}, /*@__PURE__*/ Ye({
	format: (e) => N(e).format ?? null,
	minLength: (e) => N(e).minimum ?? null,
	maxLength: (e) => N(e).maximum ?? null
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
})), ls = /*@__PURE__*/ w("ZodString", (e, t) => {
	Bn.init(e, t), cs.init(e, t);
}, {
	email(e) {
		return this.check(/* @__PURE__ */ Ui(ms, e));
	},
	url(e) {
		return this.check(/* @__PURE__ */ Yi(_s, e));
	},
	jwt(e) {
		return this.check(/* @__PURE__ */ ua(Ms, e));
	},
	emoji(e) {
		return this.check(/* @__PURE__ */ Xi(vs, e));
	},
	guid(e) {
		return this.check(/* @__PURE__ */ Wi(hs, e));
	},
	uuid(e) {
		return this.check(/* @__PURE__ */ Gi(gs, e));
	},
	uuidv4(e) {
		return this.check(/* @__PURE__ */ Ki(gs, e));
	},
	uuidv6(e) {
		return this.check(/* @__PURE__ */ qi(gs, e));
	},
	uuidv7(e) {
		return this.check(/* @__PURE__ */ Ji(gs, e));
	},
	nanoid(e) {
		return this.check(/* @__PURE__ */ Zi(ys, e));
	},
	cuid(e) {
		return this.check(/* @__PURE__ */ Qi(bs, e));
	},
	cuid2(e) {
		return this.check(/* @__PURE__ */ $i(xs, e));
	},
	ulid(e) {
		return this.check(/* @__PURE__ */ ea(Ss, e));
	},
	base64(e) {
		return this.check(/* @__PURE__ */ sa(ks, e));
	},
	base64url(e) {
		return this.check(/* @__PURE__ */ ca(As, e));
	},
	xid(e) {
		return this.check(/* @__PURE__ */ ta(Cs, e));
	},
	ksuid(e) {
		return this.check(/* @__PURE__ */ na(ws, e));
	},
	ipv4(e) {
		return this.check(/* @__PURE__ */ ra(Ts, e));
	},
	ipv6(e) {
		return this.check(/* @__PURE__ */ ia(Es, e));
	},
	cidrv4(e) {
		return this.check(/* @__PURE__ */ aa(Ds, e));
	},
	cidrv6(e) {
		return this.check(/* @__PURE__ */ oa(Os, e));
	},
	e164(e) {
		return this.check(/* @__PURE__ */ la(js, e));
	},
	datetime(e) {
		return this.check(/* @__PURE__ */ da(us, e));
	},
	date(e) {
		return this.check(/* @__PURE__ */ fa(ds, e));
	},
	time(e) {
		return this.check(/* @__PURE__ */ pa(fs, e));
	},
	duration(e) {
		return this.check(/* @__PURE__ */ ma(ps, e));
	}
});
function I(e) {
	return /* @__PURE__ */ Hi(ls, e);
}
var L = /*@__PURE__*/ w("ZodStringFormat", (e, t) => {
	k.init(e, t), cs.init(e, t);
}), us = /*@__PURE__*/ w("ZodISODateTime", (e, t) => {
	ar.init(e, t), L.init(e, t);
}), ds = /*@__PURE__*/ w("ZodISODate", (e, t) => {
	or.init(e, t), L.init(e, t);
}), fs = /*@__PURE__*/ w("ZodISOTime", (e, t) => {
	sr.init(e, t), L.init(e, t);
}), ps = /*@__PURE__*/ w("ZodISODuration", (e, t) => {
	cr.init(e, t), L.init(e, t);
}), ms = /*@__PURE__*/ w("ZodEmail", (e, t) => {
	Un.init(e, t), L.init(e, t);
}), hs = /*@__PURE__*/ w("ZodGUID", (e, t) => {
	Vn.init(e, t), L.init(e, t);
}), gs = /*@__PURE__*/ w("ZodUUID", (e, t) => {
	Hn.init(e, t), L.init(e, t);
}), _s = /*@__PURE__*/ w("ZodURL", (e, t) => {
	Zn.init(e, t), L.init(e, t);
}), vs = /*@__PURE__*/ w("ZodEmoji", (e, t) => {
	Qn.init(e, t), L.init(e, t);
}), ys = /*@__PURE__*/ w("ZodNanoID", (e, t) => {
	$n.init(e, t), L.init(e, t);
}), bs = /*@__PURE__*/ w("ZodCUID", (e, t) => {
	er.init(e, t), L.init(e, t);
}), xs = /*@__PURE__*/ w("ZodCUID2", (e, t) => {
	tr.init(e, t), L.init(e, t);
}), Ss = /*@__PURE__*/ w("ZodULID", (e, t) => {
	nr.init(e, t), L.init(e, t);
}), Cs = /*@__PURE__*/ w("ZodXID", (e, t) => {
	rr.init(e, t), L.init(e, t);
}), ws = /*@__PURE__*/ w("ZodKSUID", (e, t) => {
	ir.init(e, t), L.init(e, t);
}), Ts = /*@__PURE__*/ w("ZodIPv4", (e, t) => {
	lr.init(e, t), L.init(e, t);
}), Es = /*@__PURE__*/ w("ZodIPv6", (e, t) => {
	fr.init(e, t), L.init(e, t);
}), Ds = /*@__PURE__*/ w("ZodCIDRv4", (e, t) => {
	pr.init(e, t), L.init(e, t);
}), Os = /*@__PURE__*/ w("ZodCIDRv6", (e, t) => {
	hr.init(e, t), L.init(e, t);
}), ks = /*@__PURE__*/ w("ZodBase64", (e, t) => {
	vr.init(e, t), L.init(e, t);
}), As = /*@__PURE__*/ w("ZodBase64URL", (e, t) => {
	xr.init(e, t), L.init(e, t);
}), js = /*@__PURE__*/ w("ZodE164", (e, t) => {
	Sr.init(e, t), L.init(e, t);
}), Ms = /*@__PURE__*/ w("ZodJWT", (e, t) => {
	wr.init(e, t), L.init(e, t);
}), Ns = /*@__PURE__*/ w("ZodNumber", (e, t) => {
	Tr.init(e, t), F.init(e, t), e._zod.processJSONSchema = (t, n, r) => yo(e, t, n, r), e.isFinite = !0;
}, /*@__PURE__*/ Ye({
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
		return this.check(Is(e));
	},
	safe(e) {
		return this.check(Is(e));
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
}));
function Ps(e) {
	return /* @__PURE__ */ ha(Ns, e);
}
var Fs = /*@__PURE__*/ w("ZodNumberFormat", (e, t) => {
	Er.init(e, t), Ns.init(e, t);
});
function Is(e) {
	return /* @__PURE__ */ ga(Fs, e);
}
var Ls = /*@__PURE__*/ w("ZodBoolean", (e, t) => {
	Dr.init(e, t), F.init(e, t), e._zod.processJSONSchema = (t, n, r) => bo(e, t, n, r);
});
function R(e) {
	return /* @__PURE__ */ _a(Ls, e);
}
var Rs = /*@__PURE__*/ w("ZodUnknown", (e, t) => {
	Or.init(e, t), F.init(e, t), e._zod.processJSONSchema = (e, t, n) => void 0;
});
function zs() {
	return /* @__PURE__ */ va(Rs);
}
var Bs = /*@__PURE__*/ w("ZodNever", (e, t) => {
	kr.init(e, t), F.init(e, t), e._zod.processJSONSchema = (t, n, r) => xo(e, t, n, r);
});
function Vs(e) {
	return /* @__PURE__ */ ya(Bs, e);
}
var Hs = /*@__PURE__*/ w("ZodArray", (e, t) => {
	ss(), Nr.init(e, t), F.init(e, t), e._zod.processJSONSchema = (t, n, r) => Eo(e, t, n, r), e.element = t.element;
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
function z(e, t) {
	return /* @__PURE__ */ Ba(Hs, e, t);
}
var Us = /*@__PURE__*/ w("ZodObject", (e, t) => {
	ss(), zr.init(e, t), F.init(e, t), e._zod.processJSONSchema = (t, n, r) => Oo(e, t, n, r), tt(e, "shape", (e) => e._zod.def.shape, !1);
}, {
	keyof() {
		return V(Object.keys(this._zod.def.shape));
	},
	catchall(e) {
		return this.clone(y(this._zod.def, { catchall: e }));
	},
	passthrough() {
		return this.clone(y(this._zod.def, { catchall: zs() }));
	},
	loose() {
		return this.clone(y(this._zod.def, { catchall: zs() }));
	},
	strict() {
		return this.clone(y(this._zod.def, { catchall: Vs() }));
	},
	strip() {
		return this.clone(y(this._zod.def, { catchall: void 0 }));
	},
	extend(e) {
		return ke(this, e);
	},
	safeExtend(e) {
		return je(this, e);
	},
	merge(e) {
		return Me(this, e);
	},
	pick(e) {
		return Ee(this, e);
	},
	omit(e) {
		return Oe(this, e);
	},
	partial(...e) {
		return Ne(ic, this, e[0]);
	},
	exactPartial(...e) {
		return Ne(oc, this, e[0], "exactPartial");
	},
	required(...e) {
		return Pe(mc, this, e[0]);
	}
});
function B(e, t) {
	return new Us({
		type: "object",
		shape: e,
		catchall: Vs(),
		...x(t)
	});
}
var Ws = /*@__PURE__*/ w("ZodUnion", (e, t) => {
	Vr.init(e, t), F.init(e, t), e._zod.processJSONSchema = (t, n, r) => ko(e, t, n, r), e.options = t.options;
});
function Gs(e, t) {
	return new Ws({
		type: "union",
		options: e,
		...x(t)
	});
}
var Ks = /*@__PURE__*/ w("ZodDiscriminatedUnion", (e, t) => {
	Ws.init(e, t), Ur.init(e, t);
});
function qs(e, t, n) {
	return new Ks({
		type: "union",
		options: t,
		discriminator: e,
		...x(n)
	});
}
var Js = /*@__PURE__*/ w("ZodIntersection", (e, t) => {
	Wr.init(e, t), F.init(e, t), e._zod.processJSONSchema = (t, n, r) => Ao(e, t, n, r);
});
function Ys(e, t) {
	return new Js({
		type: "intersection",
		left: e,
		right: t
	});
}
var Xs = /*@__PURE__*/ w("ZodTuple", (e, t) => {
	ss(), qr.init(e, t), F.init(e, t), e._zod.processJSONSchema = (t, n, r) => jo(e, t, n, r);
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
			items: e.items.map((e) => new ic({
				type: "optional",
				innerType: e
			}))
		});
	}
});
function Zs(e, t, n) {
	let r = t instanceof O;
	return new Xs({
		type: "tuple",
		items: e,
		rest: r ? t : null,
		...x(r ? n : t)
	});
}
var Qs = /*@__PURE__*/ w("ZodRecord", (e, t) => {
	ss(), Zr.init(e, t), F.init(e, t), e._zod.processJSONSchema = (t, n, r) => Fo(e, t, n, r), e.keyType = t.keyType, e.valueType = t.valueType;
});
function $s(e, t, n) {
	return !t || !t._zod ? new Qs({
		type: "record",
		keyType: I(),
		valueType: e,
		...x(t)
	}) : new Qs({
		type: "record",
		keyType: e,
		valueType: t,
		...x(n)
	});
}
var ec = /*@__PURE__*/ w("ZodEnum", (e, t) => {
	Qr.init(e, t), F.init(e, t), e._zod.processJSONSchema = (t, n, r) => So(e, t, n, r), e.enum = t.entries, e.options = [...e._zod.values];
	let n = new Set(Object.keys(t.entries));
	e.extract = (e, r) => {
		let i = {};
		for (let r of e) if (n.has(r)) i[r] = t.entries[r];
		else throw Error(`Key ${r} not found in enum`);
		return new ec({
			...t,
			checks: [],
			...x(r),
			entries: i
		});
	}, e.exclude = (e, r) => {
		let i = { ...t.entries };
		for (let t of e) if (n.has(t)) delete i[t];
		else throw Error(`Key ${t} not found in enum`);
		return new ec({
			...t,
			checks: [],
			...x(r),
			entries: i
		});
	};
});
function V(e, t) {
	return new ec({
		type: "enum",
		entries: Array.isArray(e) ? Object.fromEntries(e.map((e) => [e, e])) : e,
		...x(t)
	});
}
var tc = /*@__PURE__*/ w("ZodLiteral", (e, t) => {
	$r.init(e, t), F.init(e, t), e._zod.processJSONSchema = (t, n, r) => Co(e, t, n, r), e.values = new Set(t.values), Object.defineProperty(e, "value", { get() {
		if (t.values.length > 1) throw Error("This schema contains multiple valid literal values. Use `.values` instead.");
		return t.values[0];
	} });
});
function H(e, t) {
	return new tc({
		type: "literal",
		values: Array.isArray(e) ? e : [e],
		...x(t)
	});
}
var nc = /*@__PURE__*/ w("ZodTransform", (e, t) => {
	ss(), ei.init(e, t), F.init(e, t), e._zod.processJSONSchema = (t, n, r) => To(e, t, n, r), e._zod.parse = (n, r) => {
		if (r.direction === "backward") throw new lt(e.constructor.name);
		n.addIssue = (r) => {
			if (typeof r == "string") n.issues.push(Ge(r, n.value, t));
			else {
				let t = r;
				t.fatal && (t.continue = !1), t.code ??= "custom", "input" in t || (t.input = n.value), t.inst ??= e, n.issues.push(Ge(t));
			}
		};
		let i = t.transform(n.value, n);
		return i instanceof Promise ? i.then((e) => (n.value = e, n)) : (n.value = i, n);
	};
});
function rc(e) {
	return new nc({
		type: "transform",
		transform: e
	});
}
var ic = /*@__PURE__*/ w("ZodOptional", (e, t) => {
	ni.init(e, t), F.init(e, t), e._zod.processJSONSchema = (t, n, r) => Go(e, t, n, r), e.unwrap = () => e._zod.def.innerType;
});
function ac(e) {
	return new ic({
		type: "optional",
		innerType: e
	});
}
var oc = /*@__PURE__*/ w("ZodExactOptional", (e, t) => {
	ri.init(e, t), F.init(e, t), e._zod.processJSONSchema = (t, n, r) => Go(e, t, n, r), e.unwrap = () => e._zod.def.innerType;
});
function sc(e) {
	return new oc({
		type: "optional",
		innerType: e
	});
}
var cc = /*@__PURE__*/ w("ZodNullable", (e, t) => {
	ii.init(e, t), F.init(e, t), e._zod.processJSONSchema = (t, n, r) => Io(e, t, n, r), e.unwrap = () => e._zod.def.innerType;
});
function lc(e) {
	return new cc({
		type: "nullable",
		innerType: e
	});
}
var uc = /*@__PURE__*/ w("ZodDefault", (e, t) => {
	ai.init(e, t), F.init(e, t), e._zod.processJSONSchema = (t, n, r) => Bo(e, t, n, r), e.unwrap = () => e._zod.def.innerType, e.removeDefault = e.unwrap;
});
function dc(e, t) {
	return new uc({
		type: "default",
		innerType: e,
		get defaultValue() {
			return typeof t == "function" ? t() : ye(t);
		}
	});
}
var fc = /*@__PURE__*/ w("ZodPrefault", (e, t) => {
	si.init(e, t), F.init(e, t), e._zod.processJSONSchema = (t, n, r) => Vo(e, t, n, r), e.unwrap = () => e._zod.def.innerType;
});
function pc(e, t) {
	return new fc({
		type: "prefault",
		innerType: e,
		get defaultValue() {
			return typeof t == "function" ? t() : ye(t);
		}
	});
}
var mc = /*@__PURE__*/ w("ZodNonOptional", (e, t) => {
	ci.init(e, t), F.init(e, t), e._zod.processJSONSchema = (t, n, r) => Lo(e, t, n, r), e.unwrap = () => e._zod.def.innerType;
});
function hc(e, t) {
	return new mc({
		type: "nonoptional",
		innerType: e,
		...x(t)
	});
}
var gc = /*@__PURE__*/ w("ZodCatch", (e, t) => {
	di.init(e, t), F.init(e, t), e._zod.processJSONSchema = (t, n, r) => Ho(e, t, n, r), e.unwrap = () => e._zod.def.innerType, e.removeCatch = e.unwrap;
});
function _c(e, t) {
	return new gc({
		type: "catch",
		innerType: e,
		catchValue: typeof t == "function" ? t : rt(t)
	});
}
var vc = /*@__PURE__*/ w("ZodPipe", (e, t) => {
	fi.init(e, t), F.init(e, t), e._zod.processJSONSchema = (t, n, r) => Uo(e, t, n, r), e.in = t.in, e.out = t.out;
});
function yc(e, t) {
	return new vc({
		type: "pipe",
		in: e,
		out: t
	});
}
var bc = /*@__PURE__*/ w("ZodReadonly", (e, t) => {
	mi.init(e, t), F.init(e, t), e._zod.processJSONSchema = (t, n, r) => Wo(e, t, n, r), e.unwrap = () => e._zod.def.innerType;
});
function xc(e) {
	return new bc({
		type: "readonly",
		innerType: e
	});
}
var Sc = /*@__PURE__*/ w("ZodCustom", (e, t) => {
	gi.init(e, t), F.init(e, t), e._zod.processJSONSchema = (t, n, r) => wo(e, t, n, r);
});
function Cc(e, t = {}) {
	return /* @__PURE__ */ Va(Sc, e, t);
}
function wc(e, t) {
	return /* @__PURE__ */ Ha(e, t);
}
// src/zod-setup.ts
E({ jitless: !0 });
// package.json
var Tc = "0.1.4", Ec = (e) => ({
	ok: !1,
	problems: [`file: ${e}`]
});
function Dc(e) {
	if (e.length > 262144) return Ec("larger than 256 KB");
	let t;
	try {
		t = new TextDecoder("utf-8", {
			fatal: !0,
			ignoreBOM: !0
		}).decode(e);
	} catch {
		return Ec("not valid UTF-8 text");
	}
	let n;
	try {
		n = JSON.parse(t);
	} catch (e) {
		return Ec(`not valid JSON (${e.message})`);
	}
	let r;
	try {
		r = Oc(t);
	} catch {
		return Ec("nested more than 32 levels deep");
	}
	return r === null ? Ac(n) ? Ec("contains invalid Unicode (a lone surrogate)") : {
		ok: !0,
		json: n
	} : Ec(`the key "${r}" appears twice in one object`);
}
function Oc(e) {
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
var kc = /[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/;
function Ac(e) {
	return typeof e == "string" ? kc.test(e) : Array.isArray(e) ? e.some(Ac) : e && typeof e == "object" ? Object.entries(e).some(([e, t]) => kc.test(e) || Ac(t)) : !1;
}
// src/schema/text.ts
var jc = /[\u007f-\u009f\u00ad\u034f\u061c\u115f-\u1160\u17b4-\u17b5\u180e\u200b-\u200f\u2028-\u202e\u2060-\u206f\u2800\u3164\ufeff\uffa0\ufff9-\ufffb]|[\u{e0000}-\u{e007f}]/u, U = (e) => !jc.test(e);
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
]), Mc = "no hidden or right-to-left control characters", Nc = (e) => I().max(e).regex(/^[^\u0000-\u001f]*$/, "no control characters").refine(U, Mc), Pc = I().min(1).max(40).regex(/^[^\u0000-\u001f ]([^\u0000-\u001f]*[^\u0000-\u001f ])?$/, "1 to 40 characters, no control characters, no space at either end").refine(U, Mc), Fc = I().regex(/^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/, "a date like 2027-06-30").refine((e) => {
	let [t, n, r] = e.split("-").map(Number), i = new Date(Date.UTC(t, n - 1, r));
	return i.getUTCMonth() === n - 1 && i.getUTCDate() === r;
}, "a date that exists on the calendar"), Ic = I().max(40).regex(/^[A-Za-z][A-Za-z_]*(\/[A-Za-z0-9_+-]+){0,2}$/, "a time zone like Asia/Tokyo"), Lc = V([
	"frame",
	"round",
	"sticker"
]), Rc = qs("kind", [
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
		label: Pc,
		date: Fc
	}),
	B({
		kind: H("note"),
		look: W,
		text: Nc(200)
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
		zones: z(Ic).min(1).max(4)
	}),
	B({
		kind: H("launch"),
		look: W
	}),
	B({
		kind: H("picture"),
		look: W,
		asset: I().max(40).regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "lowercase words joined by dashes"),
		shape: Lc,
		tilt: Ps().int().min(-20).max(20).optional()
	})
]), zc = V(["classic", "pop"]);
function Bc(e, t, n, r) {
	return B({
		...e,
		type: H("widget"),
		style: B({
			background: t,
			text: t,
			accent: t,
			radius: n,
			font: r,
			face: zc.optional()
		}),
		props: Rc
	});
}
var Vc = {
	background: "color",
	text: "color",
	accent: "color",
	radius: "radius",
	font: "typography"
}, Hc = I().regex(/^#[0-9a-f]{6}$/i, "a colour like #5fe3cf"), Uc = I().min(1).max(40).regex(/^[^\u0000-\u001f ]([^\u0000-\u001f]*[^\u0000-\u001f ])?$/, "1 to 40 characters, no control characters, no space at either end"), G = I().max(40).regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "lowercase words joined by dashes"), Wc = I().max(20).regex(/^\d+\.\d+\.\d+$/, "a version like 1.0.0"), K = (e, t) => Is().min(e).max(t), Gc = (e) => !/^(con|prn|aux|nul|com[1-9\u00b9\u00b2\u00b3]|lpt[1-9\u00b9\u00b2\u00b3]|conin\$|conout\$)$/i.test(e.split(".")[0].trimEnd()), Kc = (e, t) => I().max(80).regex(RegExp(`^[a-z0-9][a-z0-9._-]*\\.(${e})$`, "i"), `a file name like ${t}`).refine(Gc, "a reserved Windows name"), qc = Kc("jpe?g|png|webp", "midnight-city.jpg"), Jc = /^\{([a-z]+)\.([a-z0-9]+(?:-[a-z0-9]+)*)\}$/, Yc = Jc.source.slice(1, -1), q = I().regex(RegExp(`^(#[0-9a-fA-F]{6}|${Yc})$`), "a colour like #5fe3cf, or a token link like {color.accent}"), J = Gs([K(0, 48), I().regex(Jc, "a token link like {radius.md}")]), Xc = V([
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
]), Zc = [
	"display",
	"handwritten",
	"condensed",
	"modern",
	"geometric"
], Qc = [
	"inter",
	"poppins",
	"montserrat",
	"dmsans",
	"jetbrains",
	"bebas"
], $c = ["pixel"], el = Gs([Xc, I().regex(Jc, "a token link like {typography.ui}")]), tl = V([
	"cover",
	"contain",
	"center",
	"tile"
]), nl = V([
	"top-left",
	"top-center",
	"top-right",
	"center-left",
	"center",
	"center-right",
	"bottom-left",
	"bottom-center",
	"bottom-right"
]), rl = V(["above-windows", "desktop"]), il = Gs([K(1, 1e4), H("auto")]), al = B({
	anchor: nl,
	x: K(-1e4, 1e4),
	y: K(-1e4, 1e4),
	width: il,
	height: il
}), ol = (e) => U(e) && e.split("\\").slice(1).filter(Boolean).every((e) => Gc(e) && !/[ .]$/.test(e)), sl = I().max(260).regex(/^[a-z]:\\[^<>"|?*:\u0000-\u001f]+\.(exe|lnk)$/i, "a full path to an .exe or .lnk file").refine(ol, "a path with no device names (like nul or com1), no name ending in a space or dot, and no hidden characters"), cl = I().max(260).regex(/^\/[^\u0000-\u001f\u007f]*[^/\u0000-\u001f\u007f]\.app$/i, "a full path to an .app, like /Applications/Notes.app").refine((e) => U(e) && !e.split("/").some((e) => e === "..") && !e.split("/").slice(0, -1).some((e) => /\.app$/i.test(e)), "a path with no .. , no .app folder inside another and no hidden characters"), ll = B({
	name: Uc.refine(U, "a name with no hidden characters"),
	path: I().max(260).superRefine((e, t) => {
		let n = (e.startsWith("/") ? cl : sl).safeParse(e);
		if (!n.success) for (let e of n.error.issues) t.addIssue({
			code: "custom",
			message: e.message
		});
	})
}), Y = {
	id: G,
	display: G,
	layer: rl,
	frame: al
}, ul = B({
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
		pinned: z(ll).max(24),
		magnify: K(110, 200).optional()
	})
}), dl = B({
	...Y,
	type: H("clock"),
	style: B({
		color: q,
		font: el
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
}), fl = B({
	background: q,
	accent: q,
	radius: J
}), pl = V([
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
]), ml = V([
	"start",
	"search",
	"apps",
	"tray",
	"clock"
]), hl = B({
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
		items: z(ml).max(5).refine((e) => new Set(e).size === e.length, "each item once").optional(),
		trayIcons: z(pl).max(10).refine((e) => new Set(e).size === e.length, "each icon once").optional()
	})
}), gl = V([
	"alt+space",
	"ctrl+space",
	"ctrl+alt+space",
	"win+shift+space"
]), _l = B({
	...Y,
	type: H("launcher"),
	style: B({
		background: q,
		accent: q,
		radius: J,
		font: el
	}),
	props: B({
		hotkey: gl,
		width: K(480, 900),
		results: K(4, 12),
		webSearch: R()
	})
}), vl = B({
	...Y,
	type: H("start"),
	style: fl,
	props: B({
		columns: K(3, 8),
		showRecent: R(),
		pinned: z(ll).max(48)
	})
}), yl = [
	"notifications",
	"language",
	"power"
], bl = B({
	...Y,
	type: H("tray"),
	style: fl,
	props: B({
		toggles: z(pl).max(10).refine((e) => new Set(e).size === e.length, "each toggle once"),
		showMedia: R()
	})
}), xl = [
	"taskbar",
	"launcher",
	"start",
	"tray"
], Sl = Bc(Y, q, J, el), Cl = B({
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
}), wl = V([
	"overview",
	"media",
	"performance",
	"workspaces"
]), Tl = V(["win+shift+d", "ctrl+alt+shift+d"]), El = B({
	...Y,
	type: H("dashboard"),
	style: B({
		background: q,
		accent: q,
		text: q,
		radius: J,
		font: el
	}),
	props: B({
		edge: V([
			"top",
			"left",
			"right"
		]),
		tabs: z(wl).min(1).max(4).refine((e) => new Set(e).size === e.length, "each tab once"),
		hotkey: Tl
	})
}), Dl = ["rail", "dashboard"], Ol = B({
	...Y,
	type: H("notifications"),
	style: B({
		background: q,
		accent: q,
		text: q,
		radius: J
	}),
	props: B({ showCalendar: R() })
}), kl = [
	"media",
	"volume",
	"battery"
], Al = B({
	...Y,
	type: H("island"),
	style: B({
		background: q,
		accent: q,
		text: q
	}),
	props: B({
		shows: z(V(kl)).min(1).max(3).refine((e) => new Set(e).size === e.length, "each one once"),
		expandOnHover: R()
	})
}), jl = ["notifications", "island"], Ml = qs("type", [
	ul,
	dl,
	hl,
	_l,
	vl,
	bl,
	Sl,
	Cl,
	El,
	Ol,
	Al
]), Nl = {
	background: "color",
	accent: "color",
	radius: "radius"
}, Pl = {
	dock: { ...Nl },
	clock: {
		color: "color",
		font: "typography"
	},
	taskbar: {
		...Nl,
		text: "color"
	},
	launcher: {
		...Nl,
		font: "typography"
	},
	start: { ...Nl },
	tray: { ...Nl },
	widget: { ...Vc },
	rail: {
		...Nl,
		text: "color"
	},
	dashboard: {
		...Nl,
		text: "color",
		font: "typography"
	},
	notifications: {
		...Nl,
		text: "color"
	},
	island: {
		background: "color",
		accent: "color",
		text: "color"
	}
}, Fl = B({
	id: V([
		"side",
		"main-notes",
		"stack",
		"three",
		"wide-centre",
		"grid",
		"focus"
	]),
	gap: Gs([
		H(0),
		H(8),
		H(16)
	])
}), Il = B({
	border: q,
	corners: V([
		"default",
		"round",
		"small",
		"square"
	])
}), Ll = B(Object.fromEntries([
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
].map((e) => [e, G.optional()]))), Rl = B(Object.fromEntries([
	"click",
	"open",
	"close",
	"notify"
].map((e) => [e, G.optional()]))), zl = B({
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
}), Bl = /\.(appinstaller|application|appref-ms|appx|appxbundle|bat|chm|cmd|com|cpl|diagcab|dll|exe|gadget|hta|inf|iso|jar|jnlp|js|jse|library-ms|lnk|msc|msi|msix|msixbundle|msp|pif|ps1|psc1|psm1|reg|scf|scr|sct|search-ms|settingcontent-ms|theme|themepack|url|vbe|vbs|vhd|vhdx|ws|wsc|wsf|wsh|xll)$/i, Vl = (e) => I().max(e).regex(/^https:\/\/[a-z0-9-]+(\.[a-z0-9-]+)*(:\d{1,5})?(\/[^\s"<>\\^`{|}\u0000-\u001f]*)?$/i, "an https:// web address").refine(U, "an address with no hidden characters"), Hl = qs("kind", [
	B({
		kind: H("app"),
		value: sl
	}),
	B({
		kind: H("folder"),
		value: I().max(260).regex(/^[a-z]:\\([^<>"|?*:\u0000-\u001f]*[^<>"|?*:\u0000-\u001f .])?$/i, "a full path to a folder, like C:\\Users").refine((e) => !Bl.test(e.replace(/\\+$/, "")), "a folder, not a file Windows would run").refine(ol, "a path with no device names (like nul or com1), no name ending in a space or dot, and no hidden characters")
	}),
	B({
		kind: H("link"),
		value: Vl(2e3)
	}),
	B({
		kind: H("page"),
		value: G
	})
]), Ul = V([
	"ctrl+alt+shift+1",
	"ctrl+alt+shift+2",
	"ctrl+alt+shift+3",
	"ctrl+alt+shift+4",
	"ctrl+alt+shift+5",
	"ctrl+alt+shift+6",
	"ctrl+alt+shift+7",
	"ctrl+alt+shift+8",
	"ctrl+alt+shift+9"
]), Wl = B({
	id: G,
	label: Uc.refine(U, "a name with no hidden characters"),
	target: Hl,
	icon: G.optional(),
	hotkey: Ul.optional(),
	col: K(0, 31),
	row: K(0, 31),
	enabled: R()
}), Gl = B({
	thickness: K(2, 24),
	color: q,
	radius: J
}), Kl = B({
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
}), ql = V(["light", "dark"]), Jl = B({
	appearance: B({
		windows: ql,
		apps: ql
	}).optional(),
	accent: q.optional(),
	lockScreen: G.optional()
}).refine((e) => Object.values(e).some((e) => e !== void 0), "set at least one of appearance, accent or lockScreen, or leave system out"), Yl = B({
	creator: Uc.refine(U, "a name with no hidden characters").optional(),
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
	source: Vl(300).optional()
}).refine((e) => Object.values(e).some((e) => e !== void 0), "give at least one of creator, licence or source, or leave credit out"), Xl = I().regex(/^[0-9a-f]{64}$/, "64 lowercase hex characters"), Zl = qs("kind", [
	B({
		id: G,
		kind: H("image"),
		file: qc,
		sha256: Xl,
		bytes: K(1, 5e7),
		credit: Yl.optional()
	}),
	B({
		id: G,
		kind: H("cursor"),
		file: Kc("cur|ani", "arrow.cur"),
		sha256: Xl,
		bytes: K(1, 1e6),
		credit: Yl.optional()
	}),
	B({
		id: G,
		kind: H("sound"),
		file: Kc("wav", "click.wav"),
		sha256: Xl,
		bytes: K(1, 2e6),
		credit: Yl.optional()
	}),
	B({
		id: G,
		kind: H("icon"),
		file: Kc("png|webp|ico", "folder.png"),
		sha256: Xl,
		bytes: K(1, 512e3),
		credit: Yl.optional()
	})
]), Ql = (e) => $s(I().max(32).regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "token names are lowercase words joined by dashes"), e).refine((e) => Object.keys(e).length <= 64, "at most 64 tokens in a group"), $l = B({
	format: H("crackedui.theme"),
	schemaVersion: Gs([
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
		name: Uc,
		version: Wc,
		author: Uc.optional(),
		description: I().max(280).regex(/^[^\u0000-\u001f]*$/, "no control characters").optional(),
		remixOf: B({
			id: I().regex(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/, "a published theme's id"),
			name: Uc
		}).optional()
	}),
	compatibility: B({
		minimumAppVersion: Wc,
		minimumRuntimeVersion: Wc,
		platforms: z(V(["windows", "macos"])).min(1).refine((e) => new Set(e).size === e.length, "each platform once")
	}),
	designTokens: B({
		color: Ql(Hc),
		typography: Ql(Xc),
		radius: Ql(K(0, 48))
	}),
	assets: z(Zl).max(64),
	displays: z(B({
		id: G,
		match: H("primary"),
		wallpaper: B({
			asset: G,
			fit: tl
		})
	})).length(1, "exactly one display for now"),
	components: z(Ml).max(32),
	windows: Il.optional(),
	cursor: Ll.optional(),
	sounds: Rl.optional(),
	desktop: zl.optional(),
	shortcuts: z(Wl).max(48).optional(),
	edge: Gl.optional(),
	motion: Kl.optional(),
	layout: Fl.optional(),
	system: Jl.optional()
});
Object.keys($l.shape);
var eu = (e) => e.components.some((e) => xl.includes(e.type)) || e.assets.some((e) => e.kind !== "image") || !!(e.windows || e.cursor || e.sounds), tu = (e) => !!(e.desktop || e.shortcuts) || e.assets.some((e) => e.kind === "icon") || e.components.some((e) => e.type === "widget" || e.type === "tray" && e.props.toggles.some((e) => yl.includes(e)) || e.type === "taskbar" && e.props.look === "pills" || "font" in e.style && Zc.includes(e.style.font)) || Object.values(e.designTokens?.typography ?? {}).some((e) => Zc.includes(e)), nu = (e) => !!(e.edge || e.motion) || e.components.some((e) => Dl.includes(e.type) || e.type === "taskbar" && (e.props.items !== void 0 || e.props.trayIcons !== void 0)), ru = (e) => !!e.compatibility?.platforms.includes("macos"), iu = (e) => !!e.layout || e.components.some((e) => jl.includes(e.type) || e.type === "clock" && e.props.face !== void 0 || e.type === "dock" && e.props.magnify !== void 0), au = (e) => !!e.system, ou = (e) => !!e.metadata.remixOf || e.assets.some((e) => e.credit), su = (e) => e.components.some((e) => "font" in e.style && Qc.includes(e.style.font) || e.type === "widget" && e.style.face !== void 0) || Object.values(e.designTokens?.typography ?? {}).some((e) => Qc.includes(e)), cu = (e) => e.components.some((e) => e.type === "widget" && e.props.kind === "picture" || e.type === "clock" && e.props.face === "lcd" || "font" in e.style && $c.includes(e.style.font)) || Object.values(e.designTokens?.typography ?? {}).some((e) => $c.includes(e)), lu = (e, t) => Object.prototype.hasOwnProperty.call(e, t);
function uu(e, t) {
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
	}), e.schemaVersion === 1 && eu(e) && n(["schemaVersion"], "this theme uses theme format 2 parts, so schemaVersion must be 2"), e.schemaVersion < 3 && tu(e) && n(["schemaVersion"], "this theme uses theme format 3 parts, so schemaVersion must be 3"), e.schemaVersion < 4 && nu(e) && n(["schemaVersion"], "this theme uses theme format 4 parts, so schemaVersion must be 4"), e.schemaVersion < 5 && ru(e) && n(["schemaVersion"], "this theme lists macos, a theme format 5 platform, so schemaVersion must be 5"), e.schemaVersion < 6 && iu(e) && n(["schemaVersion"], "this theme uses theme format 6 parts, so schemaVersion must be 6"), e.schemaVersion < 7 && au(e) && n(["schemaVersion"], "this theme sets Windows' own look, a theme format 7 part, so schemaVersion must be 7"), e.schemaVersion < 8 && ou(e) && n(["schemaVersion"], "this theme uses credit or remixOf, theme format 8 parts, so schemaVersion must be 8"), e.schemaVersion < 9 && su(e) && n(["schemaVersion"], "this theme uses a theme format 9 font or widget face, so schemaVersion must be 9"), e.schemaVersion < 10 && cu(e) && n(["schemaVersion"], "this theme uses a picture widget, the LCD clock or the pixel font, theme format 10 parts, so schemaVersion must be 10"), e.components.forEach((e, t) => {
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
		...xl,
		...Dl,
		...jl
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
		let i = r === void 0 ? null : Jc.exec(r);
		i && i[1] !== "color" ? n(t, `links to ${r}, but ${t[t.length - 1]} needs a color token`) : i && !lu(e.designTokens.color, i[2]) && n(t, `there's no token called ${r}`);
	};
	c(["windows", "border"], e.windows?.border), c(["desktop", "label"], e.desktop?.label), c(["desktop", "tint"], e.desktop?.tint), c(["edge", "color"], e.edge?.color), c(["system", "accent"], e.system?.accent);
	let l = e.system?.lockScreen, u = l === void 0 ? null : o(l) ?? "missing";
	u === "missing" ? n(["system", "lockScreen"], `no asset called "${l}"`) : u && u !== "image" && n(["system", "lockScreen"], `"${l}" is a ${u}, not a picture`);
	let d = typeof e.edge?.radius == "string" ? Jc.exec(e.edge.radius) : null;
	d && d[1] !== "radius" ? n(["edge", "radius"], `links to ${e.edge.radius}, but radius needs a radius token`) : d && !lu(e.designTokens.radius, d[2]) && n(["edge", "radius"], `there's no token called ${e.edge.radius}`);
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
			let o = typeof a == "string" ? Jc.exec(a) : null;
			if (!o) continue;
			let s = Pl[t.type][i];
			o[1] === s ? lu(e.designTokens[s], o[2]) || n([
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
var du = $l.superRefine(uu), fu = (e, t) => {
	let [n, r] = [e, t].map((e) => e.split(".").map(Number));
	for (let e = 0; e < 3; e++) if (n[e] !== r[e]) return n[e] > r[e];
	return !1;
};
function pu(e) {
	if (!e || typeof e != "object" || Array.isArray(e)) return "file: not a theme (expected a JSON object)";
	let t = e;
	if (t.format !== "crackedui.theme") return "format: not a QloudUI theme (expected \"crackedui.theme\")";
	if (typeof t.schemaVersion == "number" && t.schemaVersion > 10) return `schemaVersion: made for a newer QloudUI (theme format ${t.schemaVersion}). Update QloudUI to open it.`;
	let n = t.compatibility && typeof t.compatibility == "object" ? t.compatibility.minimumAppVersion : void 0;
	return typeof n == "string" && /^\d+\.\d+\.\d+$/.test(n) && fu(n, "0.1.4") ? `compatibility.minimumAppVersion: needs QloudUI ${n} or newer (this is ${Tc})` : null;
}
function mu(e) {
	let t = pu(e);
	if (t) return {
		ok: !1,
		problems: [t]
	};
	let n = du.safeParse(e);
	return n.success ? {
		ok: !0,
		theme: n.data
	} : {
		ok: !1,
		problems: n.error.issues.map((e) => `${e.path.join(".") || "file"}: ${e.message}`)
	};
}
var hu = Object.values(/* @__PURE__ */ Object.assign({
	"../../resources/default-themes/arena.json": e,
	"../../resources/default-themes/catppuccin-mocha.json": t,
	"../../resources/default-themes/cloud-nine.json": n,
	"../../resources/default-themes/cumulus.json": r,
	"../../resources/default-themes/ink-paper.json": i,
	"../../resources/default-themes/lofi-room.json": a,
	"../../resources/default-themes/midnight-city.json": o,
	"../../resources/default-themes/study-os.json": s
})).map((e) => du.parse(e));
Object.values(/* @__PURE__ */ Object.assign({
	"../../resources/premium-themes/aero-dream.json": c,
	"../../resources/premium-themes/attic-rain.json": l,
	"../../resources/premium-themes/blue-hour.json": u,
	"../../resources/premium-themes/cobalt-console.json": d,
	"../../resources/premium-themes/desk-grid.json": f,
	"../../resources/premium-themes/garden-day.json": p,
	"../../resources/premium-themes/ink-frame.json": m,
	"../../resources/premium-themes/pastel-pop.json": h,
	"../../resources/premium-themes/pixel-night.json": g
})).map((e) => du.parse(e));
// src/import-words.ts
var gu = 40, X = "Nothing in it was run.", _u = {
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
function vu(e) {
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
	let i = [...new Set(e.map((e) => _u[e.split(/[.:]/)[0]] ?? _u.file))], a = i.length > 1 ? `${i.slice(0, -1).join(", ")} and ${i[i.length - 1]}` : i[0], o = /^([^:\s]+): /.exec(t)?.[1];
	return `It has settings this app can't read, in ${a}${o && o !== "file" ? `, starting with ${o}` : ""}, so it can't be opened. ${X}`;
}
function yu(e) {
	let t = e.slice(0, gu);
	return /[\uD800-\uDBFF]$/.test(t) && (t = t.slice(0, -1)), t.trimEnd();
}
function bu(e) {
	if (!e.length) return {
		ok: !1,
		say: `It's empty. ${X}`
	};
	if (e[0] === 239 && e[1] === 187 && e[2] === 191) return {
		ok: !1,
		say: `It starts with a hidden mark some editors add (a byte-order mark), which a theme file can't have. Save it as UTF-8 without one. ${X}`
	};
	let t = Dc(e);
	if (!t.ok) return {
		ok: !1,
		say: vu(t.problems)
	};
	let n = [], r = t.json?.metadata;
	r && typeof r.name == "string" && r.name.length > gu && (r.name = yu(r.name), n.push(`Its name was longer than ${gu} characters, so it's kept as "${r.name}".`));
	let i = mu(t.json);
	return i.ok ? {
		ok: !0,
		theme: i.theme,
		notes: n
	} : {
		ok: !1,
		say: vu(i.problems)
	};
}
// src/limits.ts
var xu = 5e7, Su = Uint32Array.from({ length: 256 }, (e, t) => {
	let n = t;
	for (let e = 0; e < 8; e++) n = n & 1 ? 0xedb88320 ^ n >>> 1 : n >>> 1;
	return n >>> 0;
});
function Cu(e) {
	let t = 0xffffffff;
	for (let n = 0; n < e.length; n++) t = Su[(t ^ e[n]) & 255] ^ t >>> 8;
	return (t ^ 0xffffffff) >>> 0;
}
var wu = 33;
function Tu(e) {
	let t = new TextEncoder(), n = [], r = [], i = 0;
	for (let a of e) {
		let e = t.encode(a.name), o = Cu(a.data), s = new Uint8Array(30 + e.length), c = new DataView(s.buffer);
		c.setUint32(0, 67324752, !0), c.setUint16(4, 20, !0), c.setUint16(12, wu, !0), c.setUint32(14, o, !0), c.setUint32(18, a.data.length, !0), c.setUint32(22, a.data.length, !0), c.setUint16(26, e.length, !0), s.set(e, 30);
		let l = new Uint8Array(46 + e.length), u = new DataView(l.buffer);
		u.setUint32(0, 33639248, !0), u.setUint16(4, 20, !0), u.setUint16(6, 20, !0), u.setUint16(14, wu, !0), u.setUint32(16, o, !0), u.setUint32(20, a.data.length, !0), u.setUint32(24, a.data.length, !0), u.setUint16(28, e.length, !0), u.setUint32(42, i, !0), l.set(e, 46), n.push(s, a.data), r.push(l), i += s.length + a.data.length;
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
var Eu = xu, Du = {
	cursor: 1e6,
	sound: 2e6,
	icon: 512e3
}, Ou = "setup.json", ku = hu.map((e) => ({
	name: e.metadata.name,
	asset: e.assets.find((t) => t.id === e.displays[0].wallpaper.asset)
})), Au = 64e6, ju = 66, Mu = /^[a-z0-9-]+\.[a-z0-9]+$/, Nu = (e) => e.kind === "image" ? Eu : Du[e.kind], Pu = new Set(ku.map((e) => e.asset.sha256)), Fu = (e) => e.assets.filter((e) => !Pu.has(e.sha256));
function Iu(e) {
	let t = new DataView(e.buffer, e.byteOffset, e.byteLength), n = -1;
	for (let r = e.length - 22; r >= Math.max(0, e.length - 22 - 65535); r--) if (t.getUint32(r, !0) === 0x6054b50) {
		n = r;
		break;
	}
	if (n < 0) return "damaged";
	let r = t.getUint16(n + 10, !0), i = t.getUint32(n + 12, !0), a = t.getUint32(n + 16, !0);
	if (r > ju) return `has ${r} files inside. A theme carries at most 64`;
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
		if (!Mu.test(g)) return `has a file named "${[...g].slice(0, 60).join("")}" inside. A theme's files have plain names and no folders`;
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
async function Lu(e) {
	if (e.method === 0) return e.data.length === e.size && Cu(e.data) === e.crc ? e.data : null;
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
	return Cu(a) === e.crc ? a : null;
}
var Ru = (e) => [...new Uint8Array(e)].map((e) => e.toString(16).padStart(2, "0")).join(""), zu = (e) => e >= 1e6 ? `${(e / 1e6).toFixed(1).replace(/\.0$/, "")} MB` : `${Math.max(1, Math.round(e / 1e3))} KB`;
async function Bu(e, t, n) {
	if (e.length > 64e6) return {
		ok: !1,
		say: `is ${zu(e.length)}. A theme with its files can be up to ${zu(Au)}`
	};
	let r = Iu(e);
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
		say: `would unpack to ${zu(i)}. A theme with its files can be up to ${zu(a)}`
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
	let s = await Lu(o);
	if (!s) return {
		ok: !1,
		say: "has a damaged theme.json"
	};
	let c = bu(s);
	if (!c.ok) return {
		ok: !1,
		say: `has a theme inside with a problem. ${c.say.replace(/\.$/, "")}`
	};
	let l = new Map(Fu(c.theme).map((e) => [e.file, e])), u = [], d;
	for (let e of r) {
		if (e === o) continue;
		if (t && e.name === "setup.json") {
			let n = e.size <= 5e6 ? await Lu(e) : null, r = n && t(n);
			if (!r) return {
				ok: !1,
				say: `has a damaged ${Ou} inside`
			};
			d = r;
			continue;
		}
		let n = l.get(e.name);
		if (!n) return {
			ok: !1,
			say: `has ${e.name} inside, which the theme doesn't use`
		};
		if (e.size > Nu(n)) return {
			ok: !1,
			say: `has ${e.name} inside at ${zu(e.size)}. ${{
				image: "Pictures",
				cursor: "Cursors",
				sound: "Sounds",
				icon: "Icons"
			}[n.kind]} can be up to ${zu(Nu(n))}`
		};
		let r = await Lu(e), i = {
			ok: !1,
			say: `has ${e.name} inside, which was changed after the theme was made, so nothing was added`
		};
		if (!r || r.length !== n.bytes) return r ? i : {
			ok: !1,
			say: `has a damaged ${e.name} inside`
		};
		if (Ru(await crypto.subtle.digest("SHA-256", r)) !== n.sha256) return i;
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
var Vu = {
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
function Hu(e) {
	let t = /* @__PURE__ */ new Set(["wallpaper", ...e.components.map((e) => e.type)]);
	return e.windows && t.add("windows"), e.cursor && Object.values(e.cursor).some(Boolean) && t.add("cursor"), e.sounds && Object.values(e.sounds).some(Boolean) && t.add("sounds"), e.desktop && t.add("desktop"), e.edge && t.add("edge"), e.motion && t.add("motion"), e.layout && t.add("layout"), e.system && t.add("system"), e.shortcuts?.length && t.add("shortcuts"), Object.keys(Vu).filter((e) => t.has(e));
}
var Uu = (e) => ({
	parts: Hu(e),
	platforms: e.compatibility.platforms,
	version: /^(\d{1,5}\.){2}\d{1,5}$/.test(e.metadata.version) ? e.metadata.version : null,
	format: e.schemaVersion
}), Wu = {
	IHDR: 13,
	PLTE: 768,
	tRNS: 256,
	gAMA: 4,
	cHRM: 32,
	sRGB: 1,
	sBIT: 4,
	cICP: 4
}, Gu = {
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
}, Ku = [
	219,
	192,
	193,
	194,
	196,
	218,
	221
], qu = 2e4;
function Ju(e) {
	let t = new DataView(e.buffer, e.byteOffset, e.byteLength), n = (t, n) => String.fromCharCode(...e.subarray(t, t + n)), r = [], i = /* @__PURE__ */ new Set(), a = (e, t, n) => n <= (e[t] ?? -1) && !i.has(t) && !!i.add(t), o = 0;
	try {
		if (e[0] === 255 && e[1] === 216 && e[2] === 255) for (let e = 2;;) {
			if (t.getUint8(e) !== 255 || ++o > qu) return null;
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
			if (Ku.includes(s) || s === 224 && n(e + 4, 5) === "JFIF\0" && a({ JFIF: 18 }, "JFIF", c) || s === 238 && n(e + 4, 5) === "Adobe" && a({ Adobe: 16 }, "Adobe", c) || r.push([e, e + c]), s === 218 && c !== 8 + 2 * t.getUint8(e + 4)) return null;
			if (e += c, s === 218) for (i.add("scan"); t.getUint8(e) !== 255 || t.getUint8(e + 1) === 0 || t.getUint8(e + 1) >= 208 && t.getUint8(e + 1) <= 215;) e++;
		}
		if (n(0, 8) === "PNG\r\n\n") {
			if (n(12, 4) !== "IHDR" || t.getUint32(8) !== 13) return null;
			for (let s = 8;;) {
				let c = t.getUint32(s), l = n(s + 4, 4), u = s;
				if (++o > qu) return null;
				if (s += 12 + c, t.getUint8(s - 1), l === "IEND") return i.has("IDAT") && c === 0 ? {
					is: "png",
					end: s,
					extra: r
				} : null;
				if (l === "IDAT") {
					if (!i.has(l) && ((e[u + 8] & 15) != 8 || t.getUint16(u + 8) % 31)) return null;
					i.add(l);
				} else a(Wu, l, c) || r.push([u, s]);
			}
		}
		if (n(0, 4) === "RIFF") {
			let s = Gu[n(8, 4)], c = t.getUint32(4, !0), l = 8 + c + (c % 2 && e.length > 8 + c ? 1 : 0);
			if (!s || l > e.length) return null;
			for (let i = 12; i < 8 + c;) {
				let c = n(i, 4), u = t.getUint32(i + 4, !0), d = Math.min(i + 8 + u + u % 2, l);
				if (i + 8 + u > l || ++o > qu) return null;
				if (c === "LIST" && n(i + 8, 4) !== "fram" || !a(s.most, c, u)) r.push([i, d]), i = d;
				else {
					if (c === "LIST") for (let r = i + 12; r < i + 8 + u;) {
						let a = t.getUint32(r + 4, !0), o = n(r, 4) === "icon" && r + 8 + a <= i + 8 + u ? Ju(e.subarray(r + 8, r + 8 + a)) : null;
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
					let t = Ju(e.subarray(r, i));
					if (!t || t.end !== a || t.extra.length) return null;
				} else if (t.getUint32(r, !0) !== 40 || a < Yu(t, r)) return null;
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
function Yu(e, t) {
	let n = e.getInt32(t + 4, !0), r = Math.abs(e.getInt32(t + 8, !0)) / 2, i = e.getUint16(t + 14, !0);
	return n > 0 && r >= 1 && i > 0 ? 40 + Math.ceil(n * i / 32) * 4 * r : 1e400;
}
var Xu = 5242880, Zu = I().max(40).regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "lowercase words joined by dashes"), Qu = I().regex(/^\d+\.\d+\.\d+$/, "a version like 1.0.0"), Z = (e, t) => Is().min(e).max(t), $u = "no hidden or right-to-left control characters", ed = (e) => I().min(1).max(e).regex(/^[^\u0000-\u001f]*$/, "no control characters").refine(U, $u).refine((e) => !/:\/\/|\\|\.\.\//.test(e), "no web addresses or paths"), td = I().regex(/^[0-9a-f]{64}$/, "64 lowercase hex characters"), nd = (e) => {
	let [t, n, r] = e.split("-").map(Number), i = new Date(Date.UTC(t, n - 1, r));
	return i.getUTCMonth() === n - 1 && i.getUTCDate() === r;
}, rd = V([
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
]), id = [
	"cpu",
	"memory",
	"network",
	"battery",
	"volume",
	"disk"
], ad = V([
	"time",
	"date",
	"media",
	"weather",
	"calendar",
	"countdown",
	...id
]), od = V(id), sd = Gs([V([
	"accent",
	"text",
	"surface",
	"muted"
]), I().regex(/^#[0-9a-f]{6}$/i, "a colour like #5fe3cf")]), cd = [
	"dot",
	"bolt",
	"wave",
	"star",
	"chevron"
], ld = [
	"grain",
	"lines",
	"dots",
	"glow",
	"stripes",
	"grid",
	"rings",
	"waves",
	"checks"
], ud = [
	"circle",
	"square",
	"diamond",
	"triangle",
	"cross",
	"ring"
], Q = {
	at: Zs([
		Z(0, 2e3),
		Z(0, 2e3),
		Z(1, 2e3),
		Z(1, 2e3)
	]),
	color: sd.optional(),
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
}, dd = qs("block", [
	B({
		block: H("text"),
		...Q,
		reading: ad.optional(),
		text: ed(24).optional(),
		size: V([
			"sm",
			"md",
			"lg"
		]).optional()
	}).refine((e) => e.reading === void 0 != (e.text === void 0), "give either a reading or a text, not both"),
	B({
		block: H("icon"),
		...Q,
		icon: V(cd)
	}),
	B({
		block: H("ring"),
		...Q,
		reading: od.optional()
	}),
	B({
		block: H("bar"),
		...Q,
		reading: od.optional()
	}),
	B({
		block: H("graph"),
		...Q,
		reading: od
	}),
	B({
		block: H("waveform"),
		...Q,
		reading: V(["volume", "media"]).optional()
	}),
	B({
		block: H("picture"),
		...Q,
		art: V(ld)
	}),
	B({
		block: H("list"),
		...Q,
		rows: z(ad).min(1).max(4)
	}),
	B({
		block: H("button"),
		...Q,
		label: ed(16)
	}),
	B({
		block: H("shape"),
		...Q,
		shape: V(ud),
		outline: R().optional()
	}),
	B({
		block: H("gradient"),
		...Q,
		to: sd,
		angle: Z(0, 359)
	})
]), fd = B({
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
			color: sd
		}).optional(),
		shadow: V([
			"none",
			"soft",
			"lift",
			"hard"
		]).optional(),
		place: V(["left"]).optional()
	}),
	blocks: z(dd).max(24)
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
})), pd = [
	"dock",
	"taskbar",
	"widget",
	"island",
	"start",
	"launcher"
], $ = I().regex(/^#[0-9a-f]{6}$/i, "a colour like #5fe3cf"), md = B({
	accent: $,
	text: $,
	surface: $
}), hd = {
	format: H(1),
	name: ed(40)
}, gd = [
	"timer",
	"todo",
	"photos",
	"clock"
], _d = B({
	...hd,
	kind: V(pd),
	look: fd,
	palette: md.optional(),
	app: V(gd).optional(),
	minutes: Zs([Z(1, 120), Z(1, 60)]).optional()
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
}), vd = B({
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
}), yd = B({
	...hd,
	kind: H("theme"),
	palette: md,
	parts: B({
		dock: fd.optional(),
		taskbar: fd.optional(),
		island: fd.optional(),
		start: fd.optional(),
		launcher: fd.optional()
	}),
	scenes: z(vd).min(6).max(12).optional()
}).refine((e) => Object.keys(e.parts).length >= 2, {
	path: ["parts"],
	message: "a theme gives looks to at least two parts"
}).refine((e) => Object.keys(e.parts).every((t) => t === "taskbar" || e.parts[t]?.box.place === void 0), {
	path: ["parts"],
	message: "only a taskbar can stand on the left"
}), bd = I().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "a time like 07:30"), xd = qs("type", [
	B({
		type: H("time"),
		from: bd,
		to: bd,
		days: z(Is().min(0).max(6)).min(1).max(7).optional()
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
]), Sd = [
	"24h",
	"seconds",
	"week",
	"short",
	"utc",
	"new-york",
	"tokyo",
	"sydney"
], Cd = Gs([R(), H("toggle")]), wd = V(["light", "dark"]), Td = qs("do", [
	B({
		do: H("scheme"),
		then: V([
			"light",
			"dark",
			"toggle"
		]),
		otherwise: wd.optional()
	}),
	B({
		do: H("wallpaper-timetable"),
		then: R(),
		otherwise: R().optional()
	}),
	B({
		do: H("hide-widgets"),
		then: Cd,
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
		then: V(Sd),
		otherwise: V(Sd).optional()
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
		then: Cd,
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
		then: Cd,
		otherwise: R().optional()
	}),
	B({
		do: H("open-app"),
		then: Z(1, 3)
	})
]), Ed = [
	"volume",
	"mute",
	"open-app"
], Dd = (e) => Ed.includes(e), Od = [
	"scheme",
	"hide-widgets",
	"keep-awake",
	"mute",
	"volume",
	"open-app"
], kd = B({
	...hd,
	kind: H("plugin"),
	when: xd,
	do: z(Td).min(1).max(4)
}).refine((e) => new Set(e.do.map((e) => e.do)).size === e.do.length, {
	path: ["do"],
	message: "each thing is done once"
}).refine((e) => e.when.type === "time" || e.when.type === "sun" || e.when.type === "battery" || e.when.type === "fullscreen" || e.do.every((e) => !("otherwise" in e) || e.otherwise === void 0), {
	path: ["do"],
	message: "only a trigger with an outside has an otherwise"
}).refine((e) => e.when.type === "hotkey" || e.do.every((e) => e.then !== "toggle"), {
	path: ["do"],
	message: "toggle is for a hotkey"
}).refine((e) => e.when.type !== "hotkey" || e.do.every((e) => Od.includes(e.do)), {
	path: ["do"],
	message: "a hotkey can do one thing: switch the look, widgets, keep awake, mute, volume or open an app"
}).refine((e) => e.when.type !== "switch" || e.do.every((e) => !Dd(e.do)), {
	path: ["do"],
	message: "a switch holds things; volume, mute and open-app happen once"
}), Ad = B({
	...hd,
	kind: H("wallpaper"),
	scenes: z(vd).min(6).max(12)
}), jd = /* @__PURE__ */ "modern-black.soft-white.studio-black.rgb-flow.neon-glow.pixel-3d.galaxy.cat-paw.liquid-chrome.koi-pond.sakura.wildfire.diamond.sumi-ink.liquid-glass.northern-lights.thunder.glitch.synthwave.firefly-forest.paint-splash.stained-glass.embroidery.clockwork.holo-sticker.pop-art.balloon.disco.jellyfish.butterfly.day-and-night.boba.snow-globe.final-punch.void-burst.giant-hunter.shadow-king.power-up.moon-blade.shadow-ninja.jade-dragon.mecha.magical-girl.spirit-fox.spell-circle.great-wave.sky-whale.star-train.midnight-witch.lantern-night.shimul".split("."), Md = qs("kind", [
	_d,
	yd,
	kd,
	Ad,
	B({
		...hd,
		kind: H("cursor"),
		pack: V(jd)
	})
]), Nd = I().max(120).regex(/^[a-z]+\/[a-z0-9]+(-[a-z0-9]+)*\/\d+\.\d+\.\d+\/(item\.json|preview\.webp)$/, "a path like dock/dock-harbor/1.0.0/item.json");
z(B({
	id: Zu,
	kind: rd,
	name: ed(40),
	line: ed(120),
	tags: z(I().max(24).regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "lowercase words")).max(8),
	preview: Nd.nullable(),
	file: Nd,
	bytes: Z(1, Xu),
	sha256: td,
	version: Qu,
	min_app: Qu,
	systems: z(V(["windows", "mac"])).min(1).max(2),
	popular: Z(0, 1e9),
	added: I().regex(/^\d{4}-\d{2}-\d{2}$/).refine(nd, "a day on the calendar"),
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
function Pd(e) {
	if (e.length > 20480) return {
		ok: !1,
		problems: ["file: larger than 20 KB"]
	};
	let t = Dc(e);
	if (!t.ok) return t;
	let n = Md.safeParse(t.json);
	return n.success ? {
		ok: !0,
		item: n.data
	} : {
		ok: !1,
		problems: n.error.issues.map((e) => `${e.path.join(".") || "file"}: ${e.message}`)
	};
}
// src/picture-size.ts
function Fd(e) {
	let t = (t, n) => String.fromCharCode(...e.subarray(t, n));
	return e[0] === 255 && e[1] === 216 && e[2] === 255 ? "image/jpeg" : t(0, 8) === "PNG\r\n\n" ? "image/png" : t(0, 4) === "RIFF" && t(8, 12) === "WEBP" ? "image/webp" : null;
}
function Id(e, t) {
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
var Ld = [
	"theme",
	"dock",
	"taskbar",
	"widget",
	"island",
	"start",
	"launcher",
	"plugin",
	"wallpaper"
], Rd = 1e6, zd = 300, Bd = 21e6, Vd = [
	[/[^\s@]{1,64}@[^\s@.]{1,63}\.[^\s@]{1,63}|(?:^|[\s(:])@[a-z0-9_.]{3,}/i, (e) => `“${e}” is a contact or an account name. Your own name is shown next to it already.`],
	[/* @__PURE__ */ RegExp("\\b(?:https?|ftp):\\S*|\\bwww\\.\\S+|\\b[a-z0-9-]{2,}(?:\\.[a-z0-9-]{2,})*\\.(?:com|net|org|info|biz|io|gg|shop|store|xyz|site|online|app|dev|link|live|club|top|art|design|studio|tv|co|uk|de|fr|es|eu|ru|cn|bd|ly|ee|ai|cc|gl|page|website|tech|su|vip)\\b(?:/\\S*)?|\\b[a-z0-9-]+\\.[a-z]{2,}/\\S+", "i"), (e) => `“${e}” is a web address. Links aren't allowed.`],
	[/\+\d[\d\s().-]{7,}\d|\b(?:insta(?:gram)?|snap(?:chat)?|tik ?tok|discord|twitter|e-?mail|phone)\s*[:=]\s*\S+|\b[a-z][\w.]+#\d{4}\b/i, (e) => `“${e}” is a way to reach someone. Your own name is shown next to it already.`],
	[/\b(?:us\$|usd|eur|gbp|btc)\s?\d[\d.,]*|[$€£¥₹₿]\s?\d[\d.,]*|\b\d[\d.,]*\s?(?:[$€£¥₹₿]|(?:usd|eur|euros?|dollars?|gbp|btc)\b)/i, (e) => `“${e}” is a price. Everything on the Marketplace is free.`],
	[/\b(?:for sale|buy (?:now|it|my|me|this|the)|shop now|order now|purchase|discount|coupon|promo(?: ?code)?|\d+ ?% off|paid version|full version|pro version|premium version|unlock(?:s)? (?:the )?(?:full|pro|premium)|subscription|affiliate)\b/i, (e) => `“${e}” sounds like something for sale. Everything on the Marketplace is free.`],
	[/\b(?:donat(?:e|ions?)|patreon|ko-?fi|buymeacoffee|paypal|cash ?app|venmo|onlyfans|telegram|whatsapp|subscribe|sponsor(?:ed)?|giveaway|advert(?:isement)?|follow (?:me|us)|dm (?:me|us)|check out my|join (?:my|our)|visit (?:my|our))\b/i, (e) => `“${e}” sounds like an advert. Nothing on the Marketplace may promote something else.`]
], Hd = /<\s*script|<\?php|javascript:|\bpowershell\b|\bcmd(?:\.exe)?\s*\/c|\bwscript\b|\bcreateobject\s*\(|\binvoke-(?:expression|webrequest)\b|\brundll32\b|\bmshta\b|#!\s*\/(?:usr\/)?bin\/|eicar-standard-antivirus-test-file/i, Ud = (e) => e.normalize("NFKD").replace(/[\p{Default_Ignorable_Code_Point}\p{M}\p{Cf}]|(?!\s)\p{Cc}/gu, "").replace(/\s+/g, " "), Wd = {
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
}, Gd = (e) => {
	let t = [...Ud(e).toLowerCase()].map((e) => Wd[e] ?? e).join("");
	return /\bofficial\b/.test(t) || /q[li1][o0]ud|cloudui|crackedui/.test(t.replace(/[^a-z0-9]/g, ""));
};
function Kd(e, t) {
	if (!U(e)) return `${t} has hidden characters in it. Type it again.`;
	let n = Ud(e);
	if (Hd.test(n)) return `${t} has text that looks like code (“${n.match(Hd)[0].trim().slice(0, 40)}”). Take it out.`;
	for (let [e, r] of Vd) {
		let i = n.match(e);
		if (i) return `${t}: ${r(i[0].trim().slice(0, 40))}`;
	}
	return null;
}
var qd = (e) => "licence" in e && e.licence !== "own-work", Jd = (e, t = "") => typeof e == "string" ? [e] : e && typeof e == "object" ? Object.entries(e).flatMap(([n, r]) => t === "credit" && n === "source" && qd(e) ? [] : Jd(r, n)) : [];
function Yd(e, t, n, r) {
	let i = [
		Kd(e, "Its name"),
		Gd(e) ? "Its name sounds like it's from QloudUI. Give it a name of its own." : null,
		Kd(t, "The line about it"),
		Kd(n, "What's new")
	], a = /* @__PURE__ */ new Set([e]);
	for (let e of Jd(r)) if (!a.has(e)) {
		a.add(e);
		let t = Kd(e, "A text inside it");
		t && i.push(t);
	}
	return i.filter((e) => e !== null);
}
var Xd = {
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
}, Zd = {
	image: "a picture",
	cursor: "a cursor",
	sound: "a sound",
	icon: "an icon"
}, Qd = [
	"elf",
	"elf",
	"Ïúíþ\x07\0\0",
	"Ïúíþ\f\0\0",
	"pk\n\0",
	"pk\0",
	"pk-\0",
	"this program cannot be run",
	"this program must be run"
], $d = [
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
], ef = [];
for (let [e, t] of [["program", Qd], ["script", $d]]) for (let n of t) {
	let t = [...n].map((e) => e.charCodeAt(0)), r = t[0];
	for (let n of /* @__PURE__ */ new Set([r, r >= 97 && r <= 122 ? r - 32 : r])) (ef[n] ??= []).push({
		bytes: t,
		is: e
	});
}
var tf = (e) => e >= 65 && e <= 90 ? e + 32 : e;
function nf(e) {
	let t = new DataView(e.buffer, e.byteOffset, e.byteLength);
	for (let n = 0; n < e.length; n++) {
		let r = e[n], i = ef[r];
		if (i) for (let { bytes: t, is: r } of i) {
			let i = 1;
			for (; i < t.length && tf(e[n + i]) === t[i];) i++;
			if (i === t.length) return r;
		}
		if (r === 77 && e[n + 1] === 90 && n + 64 <= e.length) {
			let r = n + t.getUint32(n + 60, !0);
			if (r + 4 <= e.length && t.getUint32(r) === 0x50450000) return "program";
		}
	}
	return null;
}
function rf(e, t, n) {
	let r = Ju(n);
	if (!r || !Xd[t].includes(r.is)) return `${e} isn't really ${Zd[t]}.`;
	if (r.end !== n.length) return `${e} has something hidden after its end. Save it again in any picture or sound editor.`;
	if (r.extra.length) return `${e} carries something besides ${Zd[t]}. Submit it from the app, which takes that out.`;
	let i = nf(n);
	return i && `${e} has a ${i} hidden inside.`;
}
function af(e) {
	let t = e.components.reduce((e, t) => e + (t.type === "dock" || t.type === "start" ? t.props.pinned.length : 0), 0), n = (e.shortcuts ?? []).filter((e) => e.target.kind !== "page").length;
	return [t && "It pins apps. A shared theme can't start programs on someone's computer.", n && "It has shortcuts to an app, a folder or a web page. A shared theme can't open those on someone's computer."].filter((e) => typeof e == "string");
}
var of = async (e) => Ru(await crypto.subtle.digest("SHA-256", e)), sf = new TextEncoder();
function cf(e, t) {
	let n = Id(e, "image/jpeg");
	return !n || !t ? "Its preview picture can't be read." : Math.max(n.width, n.height) > 1920 ? "Its preview picture is bigger than Full HD." : Math.abs(n.width / n.height - t.width / t.height) > .01 * (t.width / t.height) ? "Its preview picture isn't the same shape as the picture." : null;
}
async function lf(e) {
	let t = (...e) => ({
		ok: !1,
		problems: [...new Set(e)].slice(0, 8)
	});
	if (!Ld.includes(e.kind)) return t("This kind of thing can't be published yet.");
	if ([...e.about].length > 300 || !U(e.about)) return t("The line about it can be up to 300 characters, with no hidden ones.");
	let n = e.note ?? "";
	if ([...n].length > 300 || !U(n)) return t("What's new can be up to 300 characters, with no hidden ones.");
	let r = e.maker.trim(), i = Kd(r, "Your profile name") ?? (Gd(r) ? "Your profile name sounds like it's from QloudUI. Change it on your Profile first." : null);
	if (i) return t(i);
	let a = e.picture && (e.picture.length > 1e6 ? "Its preview picture is too big." : rf("Its preview picture", "image", e.picture) ?? (Ju(e.picture).is === "jpg" ? null : "Its preview picture isn't a JPEG."));
	if (e.kind === "wallpaper") {
		let r = Fd(e.file), i = r && Id(e.file, r), o = (e.name ?? "").trim(), s = rf("The picture", "image", e.file), c = [
			s,
			!s && (!i || Math.min(i.width, i.height) < 1080 || Math.max(i.width, i.height) < 1920) ? "The picture is smaller than Full HD (1920 x 1080). A wallpaper needs at least that." : null,
			i && (i.width > 16384 || i.height > 16384 || i.width * i.height > 1e8) ? "The picture is too big to open on most computers." : null,
			o ? null : "Give it a name.",
			...Yd(o, e.about, n, null),
			e.picture ? a ?? cf(e.picture, i) : "It needs its preview picture.",
			e.look ? e.look.length > 1e6 || Ju(e.look)?.is !== "jpg" ? "Its clean preview isn't a JPEG of 1 MB or less." : rf("Its clean preview", "image", e.look) ?? cf(e.look, i) : null
		].filter((e) => typeof e == "string");
		return c.length ? t(...c) : {
			ok: !0,
			name: o,
			file: e.file,
			ext: Ju(e.file).is,
			sha256: await of(e.file),
			facts: {
				parts: ["wallpaper"],
				platforms: ["windows", "macos"],
				version: null,
				format: null
			}
		};
	}
	if (e.kind !== "theme") {
		let r = Pd(e.file);
		if (!r.ok) return t("The file has settings QloudUI doesn't know, so it can't be published. Make it again with Qloudy or in the app.");
		if (r.item.kind !== e.kind) return t("The file isn't the kind you picked.");
		let i = [...Yd(r.item.name, e.about, n, r.item), a].filter((e) => typeof e == "string");
		if (i.length) return t(...i);
		let o = sf.encode(JSON.stringify(r.item));
		return {
			ok: !0,
			name: r.item.name,
			file: o,
			ext: "json",
			sha256: await of(o),
			facts: {
				parts: r.item.kind === "plugin" ? [] : [r.item.kind],
				platforms: ["windows"],
				version: null,
				format: null
			}
		};
	}
	let o = await Bu(e.file, void 0, Bd);
	if (!o.ok) return t(`The theme ${o.say}.`);
	let s = o.theme, c = new Set(o.files.map((e) => e.asset)), l = Fu(s).filter((e) => !c.has(e)).map((e) => `It uses ${e.file}, which isn't in the file.`), u = hu.some((e) => e.metadata.name.toLowerCase() === Ud(s.metadata.name).trim().toLowerCase()) ? `${s.metadata.name} is the name of a theme QloudUI made. Save yours under a name of its own first.` : null, d = [...l, ...af(s)];
	if (d.length) return t(...d);
	let f = [
		u,
		...Yd(s.metadata.name, e.about, n, s),
		...o.files.map((e) => rf(e.asset.file, e.asset.kind, e.bytes)),
		a
	].filter((e) => typeof e == "string");
	if (f.length) return t(...f);
	let p = mu({
		...s,
		metadata: {
			...s.metadata,
			author: r
		}
	});
	if (!p.ok) return t("Your profile name can't go into the theme. Change it on your Profile first.");
	let m = p.theme, h = Tu([{
		name: "theme.json",
		data: sf.encode(JSON.stringify(m))
	}, ...o.files.map((e) => ({
		name: e.asset.file,
		data: e.bytes
	}))]);
	return {
		ok: !0,
		name: s.metadata.name,
		file: h,
		ext: "crackedui",
		sha256: await of(h),
		facts: Uu(m)
	};
}
export { Ld as KINDS, zd as MAX_ABOUT, Rd as MAX_COVER, Bd as MAX_HELD, lf as checkSubmission, Kd as wordsProblem };
