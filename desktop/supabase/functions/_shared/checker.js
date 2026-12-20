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
		},
		{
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
		},
		{
			id: "calendar",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-right",
				x: -48,
				y: 40,
				width: 260,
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
				look: "bold",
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
				x: -48,
				y: -120,
				width: 230,
				height: 86
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "media",
				look: "small"
			}
		}
	]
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
		},
		{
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
		},
		{
			id: "music",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-left",
				x: 32,
				y: 40,
				width: 230,
				height: 86
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "media",
				look: "small"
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
				y: 140,
				width: 230,
				height: 86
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
		}
	]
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
		},
		{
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
		},
		{
			id: "calendar",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-right",
				x: -48,
				y: 48,
				width: 230,
				height: 86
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
			id: "music",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-right",
				x: -48,
				y: 150,
				width: 300,
				height: 200
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "media",
				look: "detailed"
			}
		}
	]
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
	components: [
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
		},
		{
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
		},
		{
			id: "calendar",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-left",
				x: 600,
				y: 110,
				width: 260,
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
				look: "bold",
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
				x: 130,
				y: 435,
				width: 230,
				height: 86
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
			id: "music",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-left",
				x: 565,
				y: 435,
				width: 230,
				height: 86
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "media",
				look: "small"
			}
		},
		{
			id: "list",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-right",
				x: -60,
				y: 70,
				width: 280,
				height: 187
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
				look: "detailed",
				text: "Call the printer, book the train, clear the inbox."
			}
		}
	]
}, f = {
	format: "crackedui.theme",
	schemaVersion: 9,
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
		},
		{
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
		},
		{
			id: "pop-calendar",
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
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "poppins",
				face: "pop"
			},
			props: {
				kind: "calendar",
				look: "small",
				weekStart: "monday"
			}
		},
		{
			id: "pop-countdown",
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
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "poppins",
				face: "pop"
			},
			props: {
				kind: "countdown",
				look: "detailed",
				label: "New Year",
				date: "2027-01-01"
			}
		}
	]
}, p = {
	format: "crackedui.theme",
	schemaVersion: 9,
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
		},
		{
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
		},
		{
			id: "pop-battery",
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
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "dmsans",
				face: "pop"
			},
			props: {
				kind: "battery",
				look: "small"
			}
		},
		{
			id: "pop-calendar",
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
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "dmsans",
				face: "pop"
			},
			props: {
				kind: "calendar",
				look: "detailed",
				weekStart: "monday"
			}
		}
	]
}, m = {
	format: "crackedui.theme",
	schemaVersion: 9,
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
		},
		{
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
		},
		{
			id: "pop-worldclock",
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
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "montserrat",
				face: "pop"
			},
			props: {
				kind: "worldclock",
				look: "small",
				zones: ["Asia/Tokyo"]
			}
		},
		{
			id: "pop-battery",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-left",
				x: 40,
				y: 386,
				width: 170,
				height: 170
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "montserrat",
				face: "pop"
			},
			props: {
				kind: "battery",
				look: "small"
			}
		}
	]
}, h = {
	format: "crackedui.theme",
	schemaVersion: 9,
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
		},
		{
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
		},
		{
			id: "pop-calendar",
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
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "bebas",
				face: "pop"
			},
			props: {
				kind: "calendar",
				look: "small",
				weekStart: "monday"
			}
		},
		{
			id: "pop-countdown",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-left",
				x: 40,
				y: 386,
				width: 170,
				height: 170
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "bebas",
				face: "pop"
			},
			props: {
				kind: "countdown",
				look: "small",
				label: "New Year",
				date: "2027-01-01"
			}
		}
	]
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
		},
		{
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
		},
		{
			id: "calendar",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-left",
				x: 48,
				y: 200,
				width: 260,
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
				look: "bold",
				weekStart: "monday"
			}
		},
		{
			id: "music",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-left",
				x: 328,
				y: 200,
				width: 260,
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
				kind: "media",
				look: "bold"
			}
		}
	]
}, ee = {
	format: "crackedui.theme",
	schemaVersion: 9,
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
		},
		{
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
		},
		{
			id: "pop-worldclock",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-left",
				x: 40,
				y: 200,
				width: 364,
				height: 170
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "jetbrains",
				face: "pop"
			},
			props: {
				kind: "worldclock",
				look: "detailed",
				zones: [
					"America/New_York",
					"Europe/London",
					"Asia/Tokyo",
					"Australia/Sydney"
				]
			}
		},
		{
			id: "pop-battery",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-left",
				x: 40,
				y: 386,
				width: 170,
				height: 170
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "jetbrains",
				face: "pop"
			},
			props: {
				kind: "battery",
				look: "small"
			}
		}
	]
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
		},
		{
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
		},
		{
			id: "calendar",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-right",
				x: -40,
				y: 40,
				width: 230,
				height: 86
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
			id: "music",
			type: "widget",
			display: "main",
			layer: "desktop",
			frame: {
				anchor: "top-right",
				x: -40,
				y: 140,
				width: 230,
				height: 86
			},
			style: {
				background: "{color.surface}",
				text: "{color.text}",
				accent: "{color.accent}",
				radius: "{radius.md}",
				font: "{typography.ui}"
			},
			props: {
				kind: "media",
				look: "small"
			}
		}
	]
}, ne = {
	format: "crackedui.theme",
	schemaVersion: 9,
	metadata: {
		id: "proto-edge",
		name: "Proto Edge",
		description: "Prototype.",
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
	components: [
		{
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
		},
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
				workspaces: 4,
				autoHide: !1
			}
		},
		{
			id: "dash",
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
					"media",
					"performance",
					"workspaces"
				],
				hotkey: "win+shift+d"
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
				showMedia: !0
			}
		},
		{
			id: "notes",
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
				shows: [
					"media",
					"volume",
					"battery"
				],
				expandOnHover: !0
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
};
// node_modules/zod/v4/core/util.js
function re(e) {
	let t = Object.values(e).filter((e) => typeof e == "number");
	return Object.entries(e).filter(([e, n]) => t.indexOf(+e) === -1).map(([e, t]) => t);
}
function ie(e, t = "|") {
	return e.map((e) => Te(e)).join(t);
}
function ae(e, t) {
	return typeof t == "bigint" ? t.toString() : t;
}
var oe = class {
	constructor(e) {
		this._getter = e, this._value = void 0;
	}
	get value() {
		let e = this._getter;
		return e !== void 0 && (this._value = e(), this._getter = void 0), this._value;
	}
};
function se(e) {
	return new oe(e);
}
function ce(e) {
	return e == null;
}
function le(e) {
	let t = +!!e.startsWith("^"), n = e.endsWith("$") ? e.length - 1 : e.length;
	return e.slice(t, n);
}
function ue(e, t) {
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
function de(e) {
	let t = Object.getOwnPropertyDescriptor(e, "shape");
	return t?.get ? t.get.raw : t?.value;
}
function v(e) {
	return de(e._zod.def) ?? e._zod.def.shape;
}
function fe(e, t, n) {
	Object.defineProperty(e, t, {
		get() {
			let e = n();
			return _(this, t, e), e;
		},
		enumerable: !0,
		configurable: !0
	});
}
function pe(e, t, n) {
	t in e ? _(e, t, n) : e[t] = n;
}
function me(e, t, n, r) {
	let i = v(t);
	for (let a of n) {
		let n = Object.getOwnPropertyDescriptor(i, a);
		n.enumerable && (n.get ? fe(e, a, () => {
			let e = t._zod.def.shape[a];
			return r ? r(e, a) : e;
		}) : pe(e, a, r ? r(n.value, a) : n.value));
	}
}
function he(e, t) {
	for (let n of Reflect.ownKeys(t)) {
		let r = Object.getOwnPropertyDescriptor(t, n);
		r.enumerable && (r.get ? fe(e, n, () => t[n]) : pe(e, n, r.value));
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
function ge(e) {
	return JSON.stringify(e);
}
function _e(e) {
	return e.toLowerCase().trim().replace(/[^\w\s-]/g, "").replace(/[\s_-]+/g, "-").replace(/^-+|-+$/g, "");
}
var ve = "captureStackTrace" in Error ? Error.captureStackTrace : (...e) => {};
function ye(e) {
	return typeof e == "object" && !!e && !Array.isArray(e);
}
var be = /* @__PURE__*/ se(() => {
	if (T.jitless || typeof navigator < "u" && navigator?.userAgent?.includes("Cloudflare")) return !1;
	try {
		return Function(""), !0;
	} catch {
		return !1;
	}
});
function xe(e) {
	if (ye(e) === !1) return !1;
	let t = e.constructor;
	if (t === void 0 || typeof t != "function") return !0;
	let n = t.prototype;
	return ye(n) !== !1 && Object.prototype.hasOwnProperty.call(n, "isPrototypeOf") !== !1;
}
function Se(e) {
	return xe(e) ? { ...e } : Array.isArray(e) ? [...e] : e instanceof Map ? new Map(e) : e instanceof Set ? new Set(e) : e;
}
var Ce = /* @__PURE__*/ new Set([
	"string",
	"number",
	"symbol"
]);
function we(e) {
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
function Te(e) {
	return typeof e == "bigint" ? e.toString() + "n" : typeof e == "string" ? `"${e}"` : `${e}`;
}
function Ee(e) {
	return Object.keys(e).filter((t) => e[t]._zod.optin !== void 0 && e[t]._zod.optout === "optional");
}
var De = {
	safeint: [-(2 ** 53 - 1), 2 ** 53 - 1],
	int32: [-0x80000000, 0x7fffffff],
	uint32: [0, 0xffffffff],
	float32: [-34028234663852886e22, 34028234663852886e22],
	float64: [-Number.MAX_VALUE, Number.MAX_VALUE]
}, Oe = {
	int64: [/* @__PURE__*/ BigInt("-9223372036854775808"), /* @__PURE__*/ BigInt("9223372036854775807")],
	uint64: [/* @__PURE__*/ BigInt(0), /* @__PURE__*/ BigInt("18446744073709551615")]
};
function ke(e, t) {
	let n = e._zod.def, r = n.checks;
	if (r && r.length > 0) throw Error(".pick() cannot be used on object schemas containing refinements");
	let i = {};
	return me(i, e, Ae(e, t)), b(e, y(n, {
		shape: i,
		checks: []
	}));
}
function Ae(e, t) {
	let n = v(e), r = [];
	for (let e of Reflect.ownKeys(t)) {
		if (!Object.getOwnPropertyDescriptor(n, e)?.enumerable) throw Error(`Unrecognized key: "${String(e)}"`);
		t[e] && r.push(e);
	}
	return r;
}
function je(e, t) {
	let n = e._zod.def, r = n.checks;
	if (r && r.length > 0) throw Error(".omit() cannot be used on object schemas containing refinements");
	let i = new Set(Ae(e, t)), a = {};
	return me(a, e, Reflect.ownKeys(v(e)).filter((e) => !i.has(e))), b(e, y(n, {
		shape: a,
		checks: []
	}));
}
function Me(e, t) {
	if (!xe(t)) throw Error("Invalid input to extend: expected a plain object");
	let n = e._zod.def.checks;
	if (n && n.length > 0) {
		let n = v(e);
		for (let e of Reflect.ownKeys(t)) if (Object.getOwnPropertyDescriptor(n, e) !== void 0) throw Error("Cannot overwrite keys on object schemas containing refinements. Use `.safeExtend()` instead.");
	}
	return b(e, y(e._zod.def, { shape: Ne(e, t) }));
}
function Ne(e, t) {
	let n = {};
	return me(n, e, Reflect.ownKeys(v(e))), he(n, t), n;
}
function Pe(e, t) {
	if (!xe(t)) throw Error("Invalid input to safeExtend: expected a plain object");
	return b(e, y(e._zod.def, { shape: Ne(e, t) }));
}
function Fe(e, t) {
	if (!t?._zod?.def) throw Error("Invalid input to merge: expected an object schema. To merge a plain shape, use `.extend()`.");
	if (e._zod.def.checks?.length) throw Error(".merge() cannot be used on object schemas containing refinements. Use .safeExtend() instead.");
	let n = {};
	return me(n, e, Reflect.ownKeys(v(e))), me(n, t, Reflect.ownKeys(v(t))), b(e, y(e._zod.def, {
		shape: n,
		get catchall() {
			return t._zod.def.catchall;
		},
		checks: t._zod.def.checks ?? []
	}));
}
function Ie(e, t, n, r = "partial") {
	let i = t._zod.def.checks;
	if (i && i.length > 0) throw Error(`.${r}() cannot be used on object schemas containing refinements`);
	let a = n ? new Set(Ae(t, n)) : void 0, o = {};
	return me(o, t, Reflect.ownKeys(v(t)), e && ((t, n) => a && !a.has(n) ? t : new e({
		type: "optional",
		innerType: t
	}))), b(t, y(t._zod.def, {
		shape: o,
		checks: []
	}));
}
function Le(e, t, n) {
	let r = n ? new Set(Ae(t, n)) : void 0, i = {};
	return me(i, t, Reflect.ownKeys(v(t)), (t, n) => r && !r.has(n) ? t : new e({
		type: "nonoptional",
		innerType: t
	})), b(t, y(t._zod.def, { shape: i }));
}
function S(e, t = 0) {
	if (e.aborted === !0) return !0;
	for (let n = t; n < e.issues.length; n++) if (e.issues[n]?.continue !== !0) return !0;
	return !1;
}
function Re(e, t = 0) {
	if (e.aborted === !0) return !0;
	for (let n = t; n < e.issues.length; n++) if (e.issues[n]?.continue === !1) return !0;
	return !1;
}
function ze(e, t) {
	return t.map((t) => {
		var n;
		return (n = t).path ?? (n.path = []), t.path.unshift(e), t;
	});
}
function Be(e) {
	return typeof e == "string" ? e : e?.message;
}
function Ve(e) {
	let t = [];
	for (let n of e ?? []) {
		let e = n._zod.def;
		if (!/_(length|size)$|_equals$/.test(e.check)) break;
		let r = e.maximum ?? e.length ?? e.size;
		r >= 0 && t.push([r, n]);
	}
	return t;
}
function He(e, t, n) {
	var r;
	for (let i = t; i < e.length; i++) (r = e[i]).schema ?? (r.schema = n);
}
function Ue(e, t, n) {
	var r;
	let i = e.inst?._zod?.traits;
	i?.has("$ZodType") && (i.has("$ZodCheck") ? (r = e).schema ?? (r.schema = e.inst) : e.schema = e.inst);
	let a = e.schema === e.inst ? void 0 : e.schema?._zod.def?.error, o = e.message ? e.message : Be(e.inst?._zod.def?.error?.(e)) ?? Be(a?.(e)) ?? Be(t?.error?.(e)) ?? Be(n.customError?.(e)) ?? Be(n.localeError?.(e)) ?? "Invalid input", s = {};
	for (let t of Object.keys(e)) t !== "inst" && t !== "schema" && t !== "continue" && t !== "input" && t !== "__proto__" && (s[t] = e[t]);
	return s.path ??= [], s.message = o, t?.reportInput && (s.input = e.input), s;
}
var We = /[\uD800-\uDBFF]/;
function Ge(e) {
	let t = e.length;
	if (!We.test(e)) return t;
	let n = t;
	for (let r = 0; r < t - 1; r++) (e.charCodeAt(r) & 64512) == 55296 && (e.charCodeAt(r + 1) & 64512) == 56320 && (n--, r++);
	return n;
}
function Ke(e) {
	return Array.isArray(e) ? "array" : typeof e == "string" ? "string" : "unknown";
}
function qe(e) {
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
function Je(...e) {
	let [t, n, r] = e;
	return typeof t == "string" ? {
		message: t,
		code: "custom",
		input: n,
		inst: r
	} : { ...t };
}
function Ye(e, t) {
	for (let n in t) {
		let r = Object.getOwnPropertyDescriptor(t, n);
		r.get ? Object.defineProperty(e, n, {
			...r,
			enumerable: !1
		}) : $e(e, n, r.value);
	}
}
function Xe(e, t, n, r = !0) {
	return Object.defineProperty(e, t, {
		configurable: !0,
		writable: !0,
		enumerable: r,
		value: n
	}), n;
}
function Ze(e, t, n) {
	return Xe(e, t, n, !1);
}
/* @__NO_SIDE_EFFECTS__ */
function Qe(e, t) {
	for (let n in e) {
		let r = e[n];
		Object.defineProperty(t, n, {
			configurable: !0,
			enumerable: !0,
			get() {
				return Xe(this, n, r(this));
			},
			set(e) {
				Xe(this, n, e);
			}
		});
	}
	return t;
}
function $e(e, t, n) {
	Object.defineProperty(e, t, {
		configurable: !0,
		get() {
			return this == null ? n : Xe(this, t, n.bind(this));
		},
		set(e) {
			Xe(this, t, e);
		}
	});
}
function et(e, t) {
	let n = Object.getPrototypeOf(e);
	return t in n ? void 0 : n;
}
var tt, nt = !1, rt = {
	configurable: !0,
	get() {
		nt = !0;
	}
};
function C(e, t, n) {
	let r = Object.getPrototypeOf(e._zod);
	t in r && tt !== e._zod ? tt = void 0 : (tt = e._zod, Object.defineProperty(r, t, {
		configurable: !0,
		get() {
			Object.defineProperty(this, t, rt);
			let e = nt;
			nt = !1;
			try {
				let r = n(this);
				return nt ? delete this[t] : Object.defineProperty(this, t, {
					configurable: !0,
					writable: !0,
					value: r
				}), nt ||= e, r;
			} catch (n) {
				throw delete this[t], nt ||= e, n;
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
function it(e, t, n, r) {
	let i = et(e, t);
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
var at = "~constantCatch";
function ot(e) {
	let t = () => e;
	return t[at] = !0, t;
}
// node_modules/zod/v4/core/core.js
var st, ct = {
	value: void 0,
	enumerable: !1
}, lt = "captureStackTrace" in Error ? Error : null;
function ut(e) {
	let t = lt;
	if (t) {
		let n = t.stackTraceLimit;
		if (typeof n == "number") {
			try {
				t.stackTraceLimit = 0;
			} catch {
				return lt = null, new e();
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
			ct.value = new a(r);
			try {
				Object.defineProperty(n, "_zod", ct);
			} finally {
				ct.value = void 0;
			}
		} else if (n._zod.traits.has(e)) return;
		if (n._zod.traits.add(e), t(n, r), s) {
			let e = Object.getPrototypeOf(n), t = n._zod.constr.prototype, r = e;
			for (; r && r !== t;) r = Object.getPrototypeOf(r);
			let i = r ?? e;
			s.has(i) || (s.add(i), Ye(i, o));
		}
		let i = d.prototype;
		for (let e in i) Object.prototype.hasOwnProperty.call(i, e) && (e in n || (n[e] = i[e].bind(n)));
	}
	let l = r?.Parent ?? Object;
	class u extends l {}
	Object.defineProperty(u, "name", { value: e });
	function d(e) {
		let t = r?.Parent ? ut(u) : this;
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
var dt = class extends Error {
	constructor() {
		super("Encountered Promise during synchronous parse. Use .parseAsync() instead.");
	}
}, ft = class extends Error {
	constructor(e) {
		super(`Encountered unidirectional transform during encode: ${e}`), this.name = "ZodEncodeError";
	}
};
(st = globalThis).__zod_globalConfig ?? (st.__zod_globalConfig = {});
var T = globalThis.__zod_globalConfig;
function E(e) {
	return e && Object.assign(T, e), T;
}
// node_modules/zod/v4/core/errors.js
function pt() {
	let e = this._zod;
	return e.message ??= JSON.stringify(e.def, ae, 2), e.message;
}
function mt(e) {
	this._zod.message = e;
}
var ht = {
	get: pt,
	set: mt,
	enumerable: !0,
	configurable: !0
}, gt = {
	value: void 0,
	enumerable: !1
}, _t = /* @__PURE__ */ new WeakSet([Object.prototype, Error.prototype]), vt = /* @__PURE__ */ w("$ZodError", (e, t) => {
	e.name = "$ZodError", gt.value = t, Object.defineProperty(e, "issues", gt), gt.value = void 0, Object.defineProperty(e, "message", ht);
	let n = Object.getPrototypeOf(e);
	_t.has(n) || (_t.add(n), Object.defineProperty(n, "toString", {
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
function yt(e, t, n) {
	return Object.prototype.hasOwnProperty.call(e, t) || (t === "__proto__" ? Object.defineProperty(e, t, {
		value: n(),
		writable: !0,
		enumerable: !0,
		configurable: !0
	}) : e[t] = n()), e[t];
}
function bt(e, t = (e) => e.message) {
	let n = {}, r = [];
	for (let i of e.issues) i.path.length > 0 ? yt(n, i.path[0], () => []).push(t(i)) : r.push(t(i));
	return {
		formErrors: r,
		fieldErrors: n
	};
}
function xt(e, t = (e) => e.message) {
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
function St(e, t) {
	return {
		callee: t?.callee ?? e,
		Err: t?.Err
	};
}
var Ct = (e) => {
	let t = (n, r, i, a) => {
		let o = i ? {
			...i,
			async: !1
		} : { async: !1 }, s = n._zod.run({
			value: r,
			issues: []
		}, o);
		if (s instanceof Promise) throw new dt();
		if (s.issues.length) {
			let n = new ((a?.Err) ?? e)(s.issues.map((e) => Ue(e, o, E())));
			throw ve(n, a?.callee ?? t), n;
		}
		return s.value;
	};
	return t;
}, wt = (e) => {
	let t = async (n, r, i, a) => {
		let o = i ? {
			...i,
			async: !0
		} : { async: !0 }, s = n._zod.run({
			value: r,
			issues: []
		}, o);
		if (s instanceof Promise && (s = await s), s.issues.length) {
			let n = new ((a?.Err) ?? e)(s.issues.map((e) => Ue(e, o, E())));
			throw ve(n, a?.callee ?? t), n;
		}
		return s.value;
	};
	return t;
}, Tt = (e) => (t, n, r) => {
	let i = r ? {
		...r,
		async: !1
	} : { async: !1 }, a = t._zod.run({
		value: n,
		issues: []
	}, i);
	if (a instanceof Promise) throw new dt();
	return a.issues.length ? Et(e, a.issues, i) : {
		success: !0,
		data: a.value
	};
};
function Et(e, t, n) {
	let r;
	return {
		success: !1,
		get error() {
			return r || (r = new e(t.map((e) => Ue(e, n, E()))), t = void 0, n = void 0), r;
		},
		set error(e) {
			r = e, t = void 0, n = void 0;
		}
	};
}
var Dt = (e) => async (t, n, r) => {
	let i = r ? {
		...r,
		async: !0
	} : { async: !0 }, a = t._zod.run({
		value: n,
		issues: []
	}, i);
	return a instanceof Promise && (a = await a), a.issues.length ? Et(e, a.issues, i) : {
		success: !0,
		data: a.value
	};
}, Ot = /* @__PURE__ */ Symbol.for("zod.compile.invalid"), kt = /* @__PURE__ */ Symbol.for("zod.compile.fallback"), At = ((e, t, n) => {
	let r = e._zod.bag.validator;
	if (r !== void 0) {
		if (r(t) !== Ot) return !0;
		if (r.definite === !0 && n === void 0) return !1;
	}
	return jt(e, t, n);
});
function jt(e, t, n) {
	let r = n ? {
		...n,
		async: !1,
		abortEarly: !0
	} : {
		async: !1,
		abortEarly: !0
	}, i = e._zod.bag.fallbackRun, a;
	if (i ? (r[kt] = !0, a = i({
		value: t,
		issues: []
	}, r)) : a = e._zod.run({
		value: t,
		issues: []
	}, r), a instanceof Promise) throw new dt();
	return a.issues.length === 0;
}
var Mt = async (e, t, n) => {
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
}, Nt = (e) => {
	let t = Ct(e), n = (e, r, i, a) => {
		let o = i ? {
			...i,
			direction: "backward"
		} : { direction: "backward" };
		return t(e, r, o, St(n, a));
	};
	return n;
}, Pt = (e) => {
	let t = Ct(e), n = (e, r, i, a) => t(e, r, i, St(n, a));
	return n;
}, Ft = (e) => {
	let t = wt(e), n = async (e, r, i, a) => {
		let o = i ? {
			...i,
			direction: "backward"
		} : { direction: "backward" };
		return await t(e, r, o, St(n, a));
	};
	return n;
}, It = (e) => {
	let t = wt(e), n = async (e, r, i, a) => await t(e, r, i, St(n, a));
	return n;
}, Lt = (e) => (t, n, r) => {
	let i = r ? {
		...r,
		direction: "backward"
	} : { direction: "backward" };
	return Tt(e)(t, n, i);
}, Rt = (e) => (t, n, r) => Tt(e)(t, n, r), zt = (e) => async (t, n, r) => {
	let i = r ? {
		...r,
		direction: "backward"
	} : { direction: "backward" };
	return Dt(e)(t, n, i);
}, Bt = (e) => async (t, n, r) => Dt(e)(t, n, r), Vt = /^[cC][0-9a-z]{6,}$/, Ht = /^[0-9a-z]+$/, Ut = /^[0-7][0-9A-HJKMNP-TV-Za-hjkmnp-tv-z]{25}$/, Wt = /^[0-9a-vA-V]{20}$/, Gt = /^[A-Za-z0-9]{27}$/, Kt = /^[a-zA-Z0-9_-]{21}$/;
function qt(e) {
	return RegExp(`^[a-zA-Z0-9_-]{${e}}$`);
}
var Jt = /^P(?:(\d+W)|(?!.*W)(?=\d|T\d)(\d+Y)?(\d+M)?(\d+D)?(T(?=\d)(\d+H)?(\d+M)?(\d+([.,]\d+)?S)?)?)$/, Yt = /^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12})$/, Xt = (e) => e ? RegExp(`^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-${e}[0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12})$`) : /^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$/, Zt = /^(?:[A-Za-z0-9_'+\-]+\.)*[A-Za-z0-9_'+\-]*[A-Za-z0-9_+-]@(?:[A-Za-z0-9][A-Za-z0-9\-]*\.)+[A-Za-z]{2,}$/, Qt = "^(?=[\\s\\S]*[\\p{Extended_Pictographic}\\p{Regional_Indicator}\\u20E3])[\\p{Extended_Pictographic}\\p{Emoji_Component}]+$";
function $t() {
	return new RegExp(Qt, "u");
}
var en = /^(?:(?:25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])\.){3}(?:25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])$/, tn = /^(([0-9a-fA-F]{1,4}:){7}[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,7}:|([0-9a-fA-F]{1,4}:){1,6}:[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,5}(:[0-9a-fA-F]{1,4}){1,2}|([0-9a-fA-F]{1,4}:){1,4}(:[0-9a-fA-F]{1,4}){1,3}|([0-9a-fA-F]{1,4}:){1,3}(:[0-9a-fA-F]{1,4}){1,4}|([0-9a-fA-F]{1,4}:){1,2}(:[0-9a-fA-F]{1,4}){1,5}|[0-9a-fA-F]{1,4}:((:[0-9a-fA-F]{1,4}){1,6})|:((:[0-9a-fA-F]{1,4}){1,7}|:))$/, nn = /^((25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])\.){3}(25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])\/([0-9]|[1-2][0-9]|3[0-2])$/, rn = /^(([0-9a-fA-F]{1,4}:){7}[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,7}:|([0-9a-fA-F]{1,4}:){1,6}:[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,5}(:[0-9a-fA-F]{1,4}){1,2}|([0-9a-fA-F]{1,4}:){1,4}(:[0-9a-fA-F]{1,4}){1,3}|([0-9a-fA-F]{1,4}:){1,3}(:[0-9a-fA-F]{1,4}){1,4}|([0-9a-fA-F]{1,4}:){1,2}(:[0-9a-fA-F]{1,4}){1,5}|[0-9a-fA-F]{1,4}:((:[0-9a-fA-F]{1,4}){1,6})|:((:[0-9a-fA-F]{1,4}){1,7}|:))\/(12[0-8]|1[01][0-9]|[1-9]?[0-9])$/, an = /^$|^(?:[0-9a-zA-Z+/]{4})*(?:(?:[0-9a-zA-Z+/]{2}==)|(?:[0-9a-zA-Z+/]{3}=))?$/, on = /^(?:[A-Za-z0-9_-]{4})*(?:[A-Za-z0-9_-]{2,3})?$/, sn = /^https?$/, cn = /^\+[1-9]\d{6,14}$/, ln = "(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))";
function un(e) {
	return RegExp(`^${e}$`);
}
var dn = /*@__PURE__*/ un(ln);
function fn(e) {
	let t = "(?:[01]\\d|2[0-3]):[0-5]\\d";
	return typeof e.precision == "number" ? e.precision === -1 ? `${t}` : e.precision === 0 ? `${t}:[0-5]\\d` : `${t}:[0-5]\\d\\.\\d{${e.precision}}` : e.seconds ? `${t}:[0-5]\\d(?:\\.\\d+)?` : `${t}(?::[0-5]\\d(?:\\.\\d+)?)?`;
}
function pn(e) {
	return RegExp(`^${fn(e)}$`);
}
function mn(e) {
	let t = ["Z"];
	e.offset && t.push("([+-](?:[01]\\d|2[0-3]):[0-5]\\d)");
	let n = `${fn({
		precision: e.precision,
		seconds: !0
	})}(?:${t.join("|")})`, r = e.local ? `${n}|${fn({ precision: e.precision })}` : n;
	return RegExp(`^${ln}T(?:${r})$`);
}
var hn = /^[\s\S]{0,}$/, gn = /^-?\d+$/, _n = /^-?\d+(?:\.\d+)?$/, vn = /^(?:true|false)$/i, yn = /^[^A-Z]*$/, bn = /^[^a-z]*$/, D = /*@__PURE__*/ w("$ZodCheck", (e, t) => {
	var n;
	e._zod ??= {}, e._zod.def = t, (n = e._zod).onattach ?? (n.onattach = []);
}), xn = (e) => {
	let t = e.value;
	return !ce(t) && t.length !== void 0;
}, Sn = {
	number: "number",
	bigint: "bigint",
	object: "date"
}, Cn = /*@__PURE__*/ w("$ZodCheckLessThan", (e, t) => {
	D.init(e, t);
	let n = Sn[typeof t.value];
	e._zod.check = (r) => {
		(t.inclusive ? r.value <= t.value : r.value < t.value) || r.issues.push({
			origin: Sn[typeof r.value] ?? n,
			code: "too_big",
			maximum: typeof t.value == "object" ? t.value.getTime() : t.value,
			input: r.value,
			inclusive: t.inclusive,
			inst: e,
			continue: !t.abort
		});
	};
}), wn = /*@__PURE__*/ w("$ZodCheckGreaterThan", (e, t) => {
	D.init(e, t);
	let n = Sn[typeof t.value];
	e._zod.check = (r) => {
		(t.inclusive ? r.value >= t.value : r.value > t.value) || r.issues.push({
			origin: Sn[typeof r.value] ?? n,
			code: "too_small",
			minimum: typeof t.value == "object" ? t.value.getTime() : t.value,
			input: r.value,
			inclusive: t.inclusive,
			inst: e,
			continue: !t.abort
		});
	};
}), Tn = /*@__PURE__*/ w("$ZodCheckMultipleOf", (e, t) => {
	D.init(e, t), e._zod.check = (n) => {
		if (typeof n.value != typeof t.value) throw Error("Cannot mix number and bigint in multiple_of check.");
		(typeof n.value == "bigint" ? t.value !== BigInt(0) && n.value % t.value === BigInt(0) : ue(n.value, t.value) === 0) || n.issues.push({
			origin: typeof n.value,
			code: "not_multiple_of",
			divisor: t.value,
			input: n.value,
			inst: e,
			continue: !t.abort
		});
	};
}), En = /*@__PURE__*/ w("$ZodCheckNumberFormat", (e, t) => {
	D.init(e, t), t.format = t.format || "float64";
	let n = t.format?.includes("int"), r = n ? "int" : "number", [i, a] = De[t.format];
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
}), Dn = /*@__PURE__*/ w("$ZodCheckMaxLength", (e, t) => {
	var n;
	D.init(e, t), (n = e._zod.def).when ?? (n.when = xn), e._zod.check = (n) => {
		let r = n.value, i = r.length;
		if ((typeof r == "string" && i > t.maximum ? Ge(r) : i) <= t.maximum) return;
		let a = Ke(r);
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
}), On = /*@__PURE__*/ w("$ZodCheckMinLength", (e, t) => {
	var n;
	D.init(e, t), (n = e._zod.def).when ?? (n.when = xn), e._zod.check = (n) => {
		let r = n.value, i = r.length;
		if ((typeof r == "string" && i >= t.minimum && i < t.minimum * 2 ? Ge(r) : i) >= t.minimum) return;
		let a = Ke(r);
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
}), kn = /*@__PURE__*/ w("$ZodCheckLengthEquals", (e, t) => {
	var n;
	D.init(e, t), (n = e._zod.def).when ?? (n.when = xn), e._zod.check = (n) => {
		let r = n.value, i = r.length, a = typeof r == "string" && i >= t.length && i <= t.length * 2 ? Ge(r) : i;
		if (a === t.length) return;
		let o = Ke(r), s = a > t.length;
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
}), An = /*@__PURE__*/ w("$ZodCheckStringFormat", (e, t) => {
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
}), jn = /*@__PURE__*/ w("$ZodCheckRegex", (e, t) => {
	An.init(e, t), e._zod.check = (n) => {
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
}), Mn = /*@__PURE__*/ w("$ZodCheckLowerCase", (e, t) => {
	t.pattern ??= yn, An.init(e, t);
}), Nn = /*@__PURE__*/ w("$ZodCheckUpperCase", (e, t) => {
	t.pattern ??= bn, An.init(e, t);
}), Pn = /*@__PURE__*/ w("$ZodCheckIncludes", (e, t) => {
	D.init(e, t);
	let n = we(t.includes);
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
}), Fn = /*@__PURE__*/ w("$ZodCheckStartsWith", (e, t) => {
	D.init(e, t);
	let n = RegExp(`^${we(t.prefix)}.*`);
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
}), In = /*@__PURE__*/ w("$ZodCheckEndsWith", (e, t) => {
	D.init(e, t);
	let n = RegExp(`.*${we(t.suffix)}$`);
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
}), Ln = /*@__PURE__*/ w("$ZodCheckOverwrite", (e, t) => {
	D.init(e, t), e._zod.check = (e) => {
		e.value = t.tx(e.value);
	};
}), Rn = class {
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
}, zn = {
	major: 4,
	minor: 6,
	patch: 7
}, O = /*@__PURE__*/ w("$ZodType", (e, t) => {
	var n;
	e ??= {}, e._zod.def = t, e._zod.bag = e._zod.bag || {}, e._zod.version = zn;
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
					if (Re(t) || !o._zod.def.when(t)) continue;
				} else if (i) continue;
				let n = t.issues.length, s = o._zod.check(t);
				if (s instanceof Promise && r?.async === !1) throw new dt();
				if (a || s instanceof Promise) a = (a ?? Promise.resolve()).then(async () => {
					await s, t.issues.length !== n && (He(t.issues, n, e), i ||= S(t, n));
				});
				else {
					if (t.issues.length === n) continue;
					He(t.issues, n, e), i ||= S(t, n);
				}
			}
			return a ? a.then(() => t) : t;
		}, n = (n, r, a) => {
			if (S(n)) return n.aborted = !0, n;
			let o = t(r, i, a);
			if (o instanceof Promise) {
				if (a.async === !1) throw new dt();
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
				if (a.async === !1) throw new dt();
				return o.then((e) => t(e, i, a));
			}
			return t(o, i, a);
		};
	}
}, {
	get "~standard"() {
		return Ze(this, "~standard", Hn(this));
	},
	set "~standard"(e) {
		Xe(this, "~standard", e);
	}
}), Bn = (e, t) => e.issues.length ? { issues: e.issues.map((e) => Ue(e, t, E())) } : { value: e.value };
async function Vn(e, t) {
	let n = { async: !0 };
	return Bn(await e._zod.run({
		value: t,
		issues: []
	}, n), n);
}
function Hn(e) {
	return {
		validate: (t) => {
			let n = { async: !1 };
			try {
				let r = e._zod.run({
					value: t,
					issues: []
				}, n);
				if (!(r instanceof Promise)) return Bn(r, n);
			} catch {}
			return Vn(e, t);
		},
		vendor: "zod",
		version: 1
	};
}
var Un = /*@__PURE__*/ w("$ZodString", (e, t) => {
	O.init(e, t), e._zod.pattern = t.pattern ?? hn, e._zod.parse = (n, r) => {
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
	An.init(e, t), Un.init(e, t);
}), Wn = /*@__PURE__*/ w("$ZodGUID", (e, t) => {
	t.pattern ??= Yt, k.init(e, t);
}), Gn = /*@__PURE__*/ w("$ZodUUID", (e, t) => {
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
		t.pattern ??= Xt(e);
	} else t.pattern ??= Xt();
	k.init(e, t);
}), Kn = /*@__PURE__*/ w("$ZodEmail", (e, t) => {
	t.pattern ??= Zt, k.init(e, t);
});
function qn(e) {
	try {
		return typeof URL < "u" && typeof URL.canParse == "function" ? URL.canParse(e) : (new URL(e), !0);
	} catch {
		return !1;
	}
}
function Jn(e, t) {
	return !("normalize" in t) && !("hostname" in t) && !("protocol" in t) ? qn(e) || 2 : Yn(e, t);
}
function Yn(e, t) {
	if (!t.normalize && t.protocol?.source === sn.source && !/^https?:\/\//i.test(e)) return 1;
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
var Xn = /[\t\n\r]/g;
function Zn(e) {
	return e.replace(Xn, "");
}
function Qn(e, t) {
	return t.lastIndex = 0, t.test(e.hostname);
}
function $n(e, t) {
	return t.lastIndex = 0, t.test(e.protocol.endsWith(":") ? e.protocol.slice(0, -1) : e.protocol);
}
var er = /*@__PURE__*/ w("$ZodURL", (e, t) => {
	k.init(e, t), e._zod.check = (n) => {
		try {
			let r = n.value.trim(), i = Jn(r, t);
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
				n.value = Zn(r);
				return;
			}
			t.hostname && !Qn(i, t.hostname) && n.issues.push({
				code: "invalid_format",
				format: "url",
				note: "Invalid hostname",
				pattern: t.hostname.source,
				input: n.value,
				inst: e,
				continue: !t.abort
			}), t.protocol && !$n(i, t.protocol) && n.issues.push({
				code: "invalid_format",
				format: "url",
				note: "Invalid protocol",
				pattern: t.protocol.source,
				input: n.value,
				inst: e,
				continue: !t.abort
			}), n.value = t.normalize ? i.href : Zn(r);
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
}), tr = /*@__PURE__*/ w("$ZodEmoji", (e, t) => {
	t.pattern ??= $t(), k.init(e, t);
}), nr = /*@__PURE__*/ w("$ZodNanoID", (e, t) => {
	if (t.length !== void 0 && (!Number.isInteger(t.length) || t.length < 1)) throw Error(`Invalid nanoid length: ${t.length}`);
	t.pattern ??= t.length === void 0 ? Kt : qt(t.length), k.init(e, t);
}), rr = /*@__PURE__*/ w("$ZodCUID", (e, t) => {
	t.pattern ??= Vt, k.init(e, t);
}), ir = /*@__PURE__*/ w("$ZodCUID2", (e, t) => {
	t.pattern ??= Ht, k.init(e, t);
}), ar = /*@__PURE__*/ w("$ZodULID", (e, t) => {
	t.pattern ??= Ut, k.init(e, t);
}), or = /*@__PURE__*/ w("$ZodXID", (e, t) => {
	t.pattern ??= Wt, k.init(e, t);
}), sr = /*@__PURE__*/ w("$ZodKSUID", (e, t) => {
	t.pattern ??= Gt, k.init(e, t);
}), cr = /*@__PURE__*/ w("$ZodISODateTime", (e, t) => {
	t.pattern ??= mn(t), k.init(e, t);
}), lr = /*@__PURE__*/ w("$ZodISODate", (e, t) => {
	t.pattern ??= dn, k.init(e, t);
}), ur = /*@__PURE__*/ w("$ZodISOTime", (e, t) => {
	t.pattern ??= pn(t), k.init(e, t);
}), dr = /*@__PURE__*/ w("$ZodISODuration", (e, t) => {
	t.pattern ??= Jt, k.init(e, t);
}), fr = /*@__PURE__*/ w("$ZodIPv4", (e, t) => {
	t.pattern ??= en, k.init(e, t);
}), pr = /^[0-9a-fA-F:.]+$/;
function mr(e) {
	return pr.test(e) ? qn(`http://[${e}]`) : !1;
}
var hr = /*@__PURE__*/ w("$ZodIPv6", (e, t) => {
	t.pattern ??= tn, k.init(e, t), e._zod.check = (n) => {
		mr(n.value) || n.issues.push({
			code: "invalid_format",
			format: "ipv6",
			input: n.value,
			inst: e,
			continue: !t.abort
		});
	};
}), gr = /*@__PURE__*/ w("$ZodCIDRv4", (e, t) => {
	t.pattern ??= nn, k.init(e, t);
});
function _r(e) {
	let t = e.split("/");
	if (t.length !== 2) return !1;
	let [n, r] = t;
	if (!r) return !1;
	let i = Number(r);
	return `${i}` !== r || i < 0 || i > 128 ? !1 : mr(n);
}
var vr = /*@__PURE__*/ w("$ZodCIDRv6", (e, t) => {
	t.pattern ??= rn, k.init(e, t), e._zod.check = (n) => {
		_r(n.value) || n.issues.push({
			code: "invalid_format",
			format: "cidrv6",
			input: n.value,
			inst: e,
			continue: !t.abort
		});
	};
});
function yr(e) {
	if (e === "") return !0;
	if (/\s/.test(e) || e.length % 4 != 0) return !1;
	try {
		return atob(e), !0;
	} catch {
		return !1;
	}
}
var br = /^[0-9a-zA-Z+/]*={0,2}$/, xr = /*@__PURE__*/ w("$ZodBase64", (e, t) => {
	t.pattern ??= br, k.init(e, t), e._zod.check = (n) => {
		yr(n.value) || n.issues.push({
			code: "invalid_format",
			format: "base64",
			input: n.value,
			inst: e,
			continue: !t.abort
		});
	};
}), Sr = /^[A-Za-z0-9_-]*$/;
function Cr(e) {
	if (!Sr.test(e)) return !1;
	let t = e.replace(/[-_]/g, (e) => e === "-" ? "+" : "/");
	return yr(t.padEnd(Math.ceil(t.length / 4) * 4, "="));
}
var wr = /*@__PURE__*/ w("$ZodBase64URL", (e, t) => {
	t.pattern ??= Sr, k.init(e, t), e._zod.check = (n) => {
		Cr(n.value) || n.issues.push({
			code: "invalid_format",
			format: "base64url",
			input: n.value,
			inst: e,
			continue: !t.abort
		});
	};
}), Tr = /*@__PURE__*/ w("$ZodE164", (e, t) => {
	t.pattern ??= cn, k.init(e, t);
});
function Er(e, t = null) {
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
var Dr = /*@__PURE__*/ w("$ZodJWT", (e, t) => {
	k.init(e, t), e._zod.check = (n) => {
		Er(n.value, t.alg) || n.issues.push({
			code: "invalid_format",
			format: "jwt",
			input: n.value,
			inst: e,
			continue: !t.abort
		});
	};
}), Or = /*@__PURE__*/ w("$ZodNumber", (e, t) => {
	O.init(e, t), e._zod.pattern = _n, e._zod.parse = (n, r) => {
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
}), kr = /*@__PURE__*/ w("$ZodNumberFormat", (e, t) => {
	En.init(e, t), Or.init(e, t);
}), Ar = /*@__PURE__*/ w("$ZodBoolean", (e, t) => {
	O.init(e, t), e._zod.pattern = vn, e._zod.parse = (n, r) => {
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
}), jr = /*@__PURE__*/ w("$ZodUnknown", (e, t) => {
	O.init(e, t), e._zod.parse = (e) => e;
}), Mr = /*@__PURE__*/ w("$ZodNever", (e, t) => {
	O.init(e, t), e._zod.parse = (t, n) => (t.issues.push({
		expected: "never",
		code: "invalid_type",
		input: t.value,
		inst: e
	}), t);
});
function Nr(e, t) {
	let n = Ve(e._zod.def.checks);
	if (!n.length) return;
	let r = Math.min(...n.map((e) => e[0])), i = e._zod.parse;
	e._zod.parse = (n, a) => {
		let o = t(n.value);
		if (o > r && !a?.skipChecks && a?.direction !== "backward") {
			for (let [t, r] of Ve(e._zod.def.checks)) if (o > t && r._zod.def.when(n)) {
				let t = n.issues.length;
				return r._zod.check(n), n.issues[t].continue = !1, He(n.issues, t, e), n;
			}
		}
		return i(n, a);
	};
}
var Pr = (e) => Array.isArray(e) ? e.length : -1;
function Fr(e, t, n) {
	e.issues.length && t.issues.push(...ze(n, e.issues)), t.value[n] = e.value;
}
var Ir = /*@__PURE__*/ w("$ZodArray", (e, t) => {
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
			if (c instanceof Promise) o.push(c.then((t) => Fr(t, r, e)));
			else if (Fr(c, r, e), s && c.issues.length !== 0 && S(c)) break;
		}
		return o.length ? Promise.all(o).then(() => r) : r;
	}, Nr(e, Pr);
});
function Lr(e, t, n, r, i, a) {
	let o = n in r, s = a === "optional";
	if (o || !s || i !== "optional") {
		if (e.issues.length) {
			if (i !== void 0 && s && !o) return;
			t.issues.push(...ze(n, e.issues));
		}
		!o && i === void 0 ? e.issues.length || t.issues.push({
			code: "invalid_type",
			expected: "nonoptional",
			input: void 0,
			path: [n]
		}) : e.value === void 0 ? (o || i === "defaulted" && !s) && (t.value[n] = void 0) : t.value[n] = e.value;
	}
}
var Rr = [];
function zr(e) {
	let t = Object.keys(e.shape), n = Object.getOwnPropertySymbols(e.shape), r = n.length ? n : Rr, i = r.length ? [...t, ...r] : t;
	for (let t of i) if (!e.shape?.[t]?._zod?.traits?.has("$ZodType")) throw Error(`Invalid element at key "${String(t)}": expected a Zod schema`);
	let a = Ee(e.shape);
	return {
		...e,
		allKeys: i,
		symbolKeys: r,
		keySet: new Set(t),
		numKeys: t.length,
		optionalKeys: new Set(a)
	};
}
function Br(e, t, n, r, i, a, o) {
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
		a instanceof Promise ? e.push(a.then((e) => Lr(e, n, i, t, d, f))) : Lr(a, n, i, t, d, f);
	}
	return s.length && n.issues.push({
		code: "unrecognized_keys",
		keys: s,
		input: t,
		inst: a,
		continue: !0
	}), e.length ? Promise.all(e).then(() => n) : n;
}
var Vr = /*@__PURE__*/ w("$ZodObject", (e, t) => {
	O.init(e, t);
	let n = Object.getOwnPropertyDescriptor(t, "shape"), r = n?.get ? n.get.raw : t.shape ?? {};
	if (r) {
		let e = () => {
			let n = { ...r };
			return Object.defineProperty(t, "shape", { value: n }), e.raw = n, n;
		};
		e.raw = r, Object.defineProperty(t, "shape", { get: e });
	}
	let i = se(() => zr(t));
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
	let a = ye, o = t.catchall, s, c = T.memoizer;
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
			s instanceof Promise ? l.push(s.then((n) => Lr(n, t, e, r, a, o))) : Lr(s, t, e, r, a, o);
		}
		return o ? Br(l, r, t, n, i.value, e, d === !0) : l.length ? Promise.all(l).then(() => t) : t;
	};
}), Hr = /*@__PURE__*/ w("$ZodObjectJIT", (e, t) => {
	Vr.init(e, t);
	let n = e._zod.parse, r = se(() => zr(t)), i = T.memoizer, a = (t) => {
		let n = r.value, a = n.symbolKeys, o = new Rn(["payload", "ctx"], {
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
			let n = l[e], r = typeof e == "symbol" ? `syms[${a.indexOf(e)}]` : ge(e), i = `${r} in input`, u = t[e], d = u?._zod?.optin, f = d !== void 0, p = u?._zod?.optout === "optional";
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
	}, o, s = ye, c = !T.jitless, l = c && be.value, u = t.catchall, d;
	e._zod.parse = (i, f) => {
		d ??= r.value;
		let p = i.value;
		return s(p) ? c && l && f?.async === !1 && f.jitless !== !0 ? (o ||= a(t.shape), i = o(i, f), u ? Br([], p, i, f, d, e, f?.abortEarly === !0) : i) : n(i, f) : (i.issues.push({
			expected: "object",
			code: "invalid_type",
			input: p,
			inst: e
		}), i);
	};
});
function Ur(e, t, n, r) {
	for (let n of e) if (n.issues.length === 0) return t.value = n.value, t;
	let i = e.filter((e) => !S(e));
	return i.length === 1 ? (t.value = i[0].value, i[0]) : (t.issues.push({
		code: "invalid_union",
		input: t.value,
		inst: n,
		errors: e.map((e) => e.issues.map((e) => Ue(e, r, E())))
	}), t);
}
var Wr = /*@__PURE__*/ w("$ZodUnion", (e, t) => {
	O.init(e, t), C(e, "optin", (e) => e.def.options.some((e) => e._zod.optin === "defaulted") ? "defaulted" : e.def.options.some((e) => e._zod.optin !== void 0) ? "optional" : void 0), C(e, "optout", (e) => e.def.options.some((e) => e._zod.optout === "optional") ? "optional" : void 0), C(e, "values", (e) => {
		if (e.def.options.every((e) => e._zod.values)) return new Set(e.def.options.flatMap((e) => Array.from(e._zod.values)));
	}), C(e, "pattern", (e) => {
		if (e.def.options.every((e) => e._zod.pattern)) {
			let t = e.def.options.map((e) => e._zod.pattern);
			return RegExp(`^(${t.map((e) => le(e.source)).join("|")})$`);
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
		return a ? Promise.all(o).then((t) => Ur(t, r, e, i)) : Ur(o, r, e, i);
	};
});
function Gr(e) {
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
var Kr = /*@__PURE__*/ w("$ZodDiscriminatedUnion", (e, t) => {
	t.inclusive = !1, Wr.init(e, t);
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
		let r = de(e._zod.def);
		if (r && !Object.prototype.hasOwnProperty.call(r, t.discriminator)) throw Error(`Invalid discriminated union option at index "${n}"`);
	});
	let r = se(() => Gr(t));
	e._zod.parse = (i, a) => {
		let o = i.value;
		if (!ye(o)) return i.issues.push({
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
}), qr = /*@__PURE__*/ w("$ZodIntersection", (e, t) => {
	O.init(e, t), e._zod.parse = (e, n) => {
		let r = e.value, i = t.left._zod.run({
			value: r,
			issues: []
		}, n), a = t.right._zod.run({
			value: r,
			issues: []
		}, n);
		return i instanceof Promise || a instanceof Promise ? Promise.all([i, a]).then(([t, n]) => Yr(e, t, n)) : Yr(e, i, a);
	};
});
function Jr(e, t) {
	if (e === t || e instanceof Date && t instanceof Date && +e == +t) return {
		valid: !0,
		data: e
	};
	if (xe(e) && xe(t)) {
		let n = Object.keys(t), r = Object.keys(e).filter((e) => n.indexOf(e) !== -1), i = {
			...e,
			...t
		};
		Object.prototype.hasOwnProperty.call(i, "__proto__") && delete i.__proto__;
		for (let n of r) {
			if (n === "__proto__") continue;
			let r = Jr(e[n], t[n]);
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
			let i = Jr(e[r], t[r]);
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
function Yr(e, t, n) {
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
	let c = Jr(t.value, n.value);
	if (!c.valid) {
		if (S(e)) return e;
		throw Error(`Unmergable intersection. Error path: ${JSON.stringify(c.mergeErrorPath)}`);
	}
	return e.value = c.data, e;
}
var Xr = /*@__PURE__*/ w("$ZodTuple", (e, t) => {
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
		let s = [], c = Zr(n, "optin"), l = Zr(n, "optout");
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
				r instanceof Promise ? s.push(r.then((t) => Qr(t, i, e))) : Qr(r, i, e);
			}
		}
		return s.length ? Promise.all(s).then(() => $r(u, i, n, o, l)) : $r(u, i, n, o, l);
	};
});
function Zr(e, t) {
	for (let n = e.length - 1; n >= 0; n--) if (!(t === "optin" ? e[n]._zod.optin !== void 0 : e[n]._zod.optout === "optional")) return n + 1;
	return 0;
}
function Qr(e, t, n) {
	e.issues.length && t.issues.push(...ze(n, e.issues)), t.value[n] = e.value;
}
function $r(e, t, n, r, i) {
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
			t.issues.push(...ze(a, o.issues));
		}
		t.value[a] = o.value;
	}
	for (let e = t.value.length - 1; e >= r.length && n[e]._zod.optout === "optional" && t.value[e] === void 0; e--) t.value.length = e;
	return t;
}
var ei = /*@__PURE__*/ w("$ZodRecord", (e, t) => {
	O.init(e, t);
	let n = T.memoizer;
	n?.attach(e), e._zod.parse = (r, i) => {
		let a = r.value;
		if (!xe(a)) return r.issues.push({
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
						issues: s.issues.map((e) => Ue(e, i, E())),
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
					e.issues.length && r.issues.push(...ze(n, e.issues)), r.value[l] = e.value;
				})) : (u.issues.length && r.issues.push(...ze(n, u.issues)), r.value[l] = u.value);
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
				if (typeof n == "string" && _n.test(n) && l.issues.length) {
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
						issues: l.issues.map((e) => Ue(e, i, E())),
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
					e.issues.length && r.issues.push(...ze(n, e.issues)), r.value[u] = e.value;
				})) : (d.issues.length && r.issues.push(...ze(n, d.issues)), r.value[u] = d.value);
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
}), ti = /*@__PURE__*/ w("$ZodEnum", (e, t) => {
	O.init(e, t);
	let n = re(t.entries), r = new Set(n);
	e._zod.values = r, C(e, "pattern", (e) => {
		let t = re(e.def.entries).filter((e) => Ce.has(typeof e));
		return RegExp(t.length ? `^(${t.map((e) => we(e.toString())).join("|")})$` : "^[^\\s\\S]$");
	}), e._zod.parse = (t, i) => {
		let a = t.value;
		return r.has(a) || t.issues.push({
			code: "invalid_value",
			values: n,
			input: a,
			inst: e
		}), t;
	};
}), ni = /*@__PURE__*/ w("$ZodLiteral", (e, t) => {
	O.init(e, t);
	let n = new Set(t.values);
	e._zod.values = n, C(e, "pattern", (e) => {
		let t = e.def.values;
		return RegExp(t.length ? `^(${t.map((e) => typeof e == "string" ? we(e) : e ? we(e.toString()) : String(e)).join("|")})$` : "^[^\\s\\S]$");
	}), e._zod.parse = (r, i) => {
		let a = r.value;
		return n.has(a) || r.issues.push({
			code: "invalid_value",
			values: t.values,
			input: a,
			inst: e
		}), r;
	};
}), ri = /*@__PURE__*/ w("$ZodTransform", (e, t) => {
	O.init(e, t), e._zod.optin = "optional", T.memoizer?.guard(e), e._zod.parse = (n, r) => {
		if (r.direction === "backward") throw new ft(e.constructor.name);
		let i = t.transform(n.value, n);
		if (r.async) return (i instanceof Promise ? i : Promise.resolve(i)).then((e) => (n.value = e, n));
		if (i instanceof Promise) throw new dt();
		return n.value = i, n;
	};
});
function ii(e, t) {
	return e.value = t.issues.length ? void 0 : t.value, e;
}
var ai = /*@__PURE__*/ w("$ZodOptional", (e, t) => {
	O.init(e, t), C(e, "optin", (e) => e.def.innerType._zod.optin === "defaulted" ? "defaulted" : "optional"), e._zod.optout = "optional", C(e, "values", (e) => {
		let t = e.def.innerType._zod.values;
		return t ? /* @__PURE__ */ new Set([...t, void 0]) : void 0;
	}), C(e, "pattern", (e) => {
		let t = e.def.innerType._zod.pattern;
		return t ? RegExp(`^(${le(t.source)})?$`) : void 0;
	}), e._zod.parse = (e, n) => {
		if (e.value === void 0) {
			if (t.innerType._zod.optin !== "defaulted") return e;
			let r = t.innerType._zod.run({
				value: e.value,
				issues: []
			}, n);
			return r instanceof Promise ? r.then((t) => ii(e, t)) : ii(e, r);
		}
		return t.innerType._zod.run(e, n);
	};
}), oi = /*@__PURE__*/ w("$ZodExactOptional", (e, t) => {
	ai.init(e, t), C(e, "values", (e) => e.def.innerType._zod.values), C(e, "pattern", (e) => e.def.innerType._zod.pattern), e._zod.parse = (e, n) => t.innerType._zod.run(e, n);
}), si = /*@__PURE__*/ w("$ZodNullable", (e, t) => {
	O.init(e, t), C(e, "optin", (e) => e.def.innerType._zod.optin), C(e, "optout", (e) => e.def.innerType._zod.optout), C(e, "pattern", (e) => {
		let t = e.def.innerType._zod.pattern;
		return t ? RegExp(`^(${le(t.source)}|null)$`) : void 0;
	}), C(e, "values", (e) => e.def.innerType._zod.values ? /* @__PURE__ */ new Set([...e.def.innerType._zod.values, null]) : void 0), e._zod.parse = (e, n) => e.value === null ? e : t.innerType._zod.run(e, n);
}), ci = /*@__PURE__*/ w("$ZodDefault", (e, t) => {
	O.init(e, t), e._zod.optin = "defaulted", C(e, "values", (e) => e.def.innerType._zod.values), e._zod.parse = (e, n) => {
		if (n.direction === "backward") return t.innerType._zod.run(e, n);
		if (e.value === void 0) return e.value = t.defaultValue, e;
		let r = t.innerType._zod.run(e, n);
		return r instanceof Promise ? r.then((e) => li(e, t)) : li(r, t);
	};
});
function li(e, t) {
	return e.value === void 0 && (e.value = t.defaultValue), e;
}
var ui = /*@__PURE__*/ w("$ZodPrefault", (e, t) => {
	O.init(e, t), e._zod.optin = "defaulted", C(e, "values", (e) => e.def.innerType._zod.values), e._zod.parse = (e, n) => (n.direction === "backward" || e.value === void 0 && (e.value = t.defaultValue), t.innerType._zod.run(e, n));
}), di = /*@__PURE__*/ w("$ZodNonOptional", (e, t) => {
	O.init(e, t), C(e, "values", (e) => {
		let t = e.def.innerType._zod.values;
		return t ? new Set([...t].filter((e) => e !== void 0)) : void 0;
	}), e._zod.parse = (n, r) => {
		let i = t.innerType._zod.run(n, r);
		return i instanceof Promise ? i.then((t) => fi(t, e)) : fi(i, e);
	};
});
function fi(e, t) {
	return !e.issues.length && e.value === void 0 && e.issues.push({
		code: "invalid_type",
		expected: "nonoptional",
		input: e.value,
		inst: t
	}), e;
}
function pi(e, t, n, r) {
	return t.issues.length ? (e.value = n.catchValue({
		...t,
		value: e.value,
		error: { issues: t.issues.map((e) => Ue(e, r, E())) },
		input: e.value
	}), e) : (e.value = t.value, t.memo && (e.memo = !0), e);
}
var mi = /*@__PURE__*/ w("$ZodCatch", (e, t) => {
	O.init(e, t), C(e, "optin", (e) => e.def.innerType._zod.optin === "defaulted" ? "defaulted" : "optional"), C(e, "optout", (e) => e.def.innerType._zod.optout), C(e, "values", (e) => e.def.innerType._zod.values), e._zod.parse = (e, n) => {
		if (n.direction === "backward") return t.innerType._zod.run(e, n);
		let r = t.innerType._zod.run({
			value: e.value,
			issues: []
		}, n);
		return r instanceof Promise ? r.then((r) => pi(e, r, t, n)) : pi(e, r, t, n);
	};
}), hi = /*@__PURE__*/ w("$ZodPipe", (e, t) => {
	O.init(e, t), C(e, "values", (e) => e.def.in._zod.values), C(e, "optin", (e) => e.def.in._zod.optin), C(e, "optout", (e) => e.def.out._zod.optout), C(e, "propValues", (e) => e.def.in._zod.propValues), e._zod.parse = (e, n) => {
		if (n.direction === "backward") {
			let r = t.out._zod.run(e, n);
			return r instanceof Promise ? r.then((e) => gi(e, t.in, n)) : gi(r, t.in, n);
		}
		let r = t.in._zod.run(e, n);
		return r instanceof Promise ? r.then((e) => gi(e, t.out, n)) : gi(r, t.out, n);
	};
});
function gi(e, t, n) {
	return e.issues.some((e) => e.code !== "unrecognized_keys") ? (e.aborted = !0, e) : t._zod.run({
		value: e.value,
		issues: e.issues
	}, n);
}
var _i = /*@__PURE__*/ w("$ZodReadonly", (e, t) => {
	O.init(e, t), C(e, "propValues", (e) => e.def.innerType._zod.propValues), C(e, "values", (e) => e.def.innerType._zod.values), C(e, "optin", (e) => e.def.innerType?._zod?.optin), C(e, "optout", (e) => e.def.innerType?._zod?.optout), e._zod.parse = (e, n) => {
		if (n.direction === "backward") return t.innerType._zod.run(e, n);
		let r = t.innerType._zod.run(e, n);
		return r instanceof Promise ? r.then(vi) : vi(r);
	};
});
function vi(e) {
	return e.memo || (e.value = Object.freeze(e.value)), e;
}
var yi = /*@__PURE__*/ w("$ZodCustom", (e, t) => {
	D.init(e, t), O.init(e, t), e._zod.parse = (e, t) => e, e._zod.check = (n) => {
		let r = n.value, i = t.fn(r);
		if (i instanceof Promise) return i.then((t) => bi(t, n, r, e));
		bi(i, n, r, e);
	};
});
function bi(e, t, n, r) {
	if (!e) {
		let e = {
			code: "custom",
			input: n,
			inst: r,
			path: [...r._zod.def.path ?? []],
			continue: !r._zod.def.abort
		};
		r._zod.def.params && (e.params = r._zod.def.params), t.issues.push(Je(e));
	}
}
// node_modules/zod/v4/core/memoizer.js
var xi = class extends Error {
	constructor() {
		super("Cannot parse a reference cycle that closes through a transform"), this.name = "ZodCyclicError";
	}
}, Si = "~memo", Ci = [];
function wi(e) {
	return typeof e == "object" && !!e;
}
function Ti(e) {
	return e.map((e) => e.path ? {
		...e,
		path: e.path.slice()
	} : { ...e });
}
var Ei = /*@__PURE__*/ new WeakMap(), Di = 0, Oi = 1, ki = 2;
function Ai(e, t, n) {
	let r = Ei.get(e);
	if (r !== void 0) return r ? ki : Di;
	if (t.has(e)) return ki;
	t.add(e);
	let i = Di, a = (e) => {
		if (i !== ki && e?._zod) {
			let r = Ai(e, t, n);
			r > i && (i = r);
		}
	}, o = (e, r) => {
		let i = Di;
		for (let a of Reflect.ownKeys(e)) {
			let o = Object.getOwnPropertyDescriptor(e, a);
			if (r && !o.enumerable) continue;
			let s = o.get ? Oi : o.value?._zod ? Ai(o.value, t, n) : Di;
			s > i && (i = s);
		}
		return i;
	}, s = (e) => {
		e > i && (i = e);
	}, c = e._zod.def;
	switch (c.type) {
		case "object": {
			let e = de(c);
			s(e ? o(e, !0) : Oi), a(c.catchall);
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
			s(r ? Ai(r, t, !1) : Oi);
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
	return t.delete(e), ji(e, i);
}
function ji(e, t) {
	return t !== Oi && Ei.set(e, t === ki), t;
}
function Mi(e, t) {
	let n = e.buckets.get(t);
	return n || (n = /* @__PURE__ */ new WeakMap(), e.buckets.set(t, n)), n;
}
var Ni, Pi = [], Fi = {
	alloc(e, t, n) {
		let r = Ni;
		if (!r) return n;
		Ni = void 0;
		let i = {
			value: n,
			issues: null
		};
		return r.set(t.value, i), Pi.push(i), n;
	},
	guard(e) {
		var t;
		(t = e._zod).deferred ?? (t.deferred = []), e._zod.deferred.push(() => {
			let t = e._zod.parse, n = (e, n) => {
				if (n.direction !== "backward" && Li(n, e.value)) throw new xi();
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
					let i = Ai(e, /* @__PURE__ */ new Set(), !1);
					if (i === Di) return e._zod.parse = t, e._zod.run === o && (e._zod.run = t), t(s, c);
					i === ki || r ? n = !0 : r = !0;
				}
				let l = s.value;
				if (!wi(l)) return t(s, c);
				let u = c[Si];
				u || (u = {
					buckets: /* @__PURE__ */ new WeakMap(),
					backEdges: void 0
				}, c[Si] = u);
				let d;
				i === c ? d = a : (d = Mi(u, e), i = c, a = d);
				let f = d.get(l);
				if (f) return s.value = f.value, f.issues ? f.issues.length && s.issues.push(...Ti(f.issues)) : (s.memo = !0, u.backEdges ?? (u.backEdges = /* @__PURE__ */ new WeakSet()), u.backEdges.add(f.value)), s;
				Ni = d;
				let p = Pi.length, m = t(s, c);
				Ni = void 0;
				let h = Pi.length > p ? Pi.pop() : void 0;
				return m instanceof Promise ? m.then((e) => (h && (h.issues = e.issues.length ? Ti(e.issues) : Ci), e)) : (h && (h.issues = m.issues.length ? Ti(m.issues) : Ci), m);
			};
			e._zod.parse = o, e._zod.run === t && (e._zod.run = o);
		});
	}
};
function Ii() {
	return Fi;
}
function Li(e, t) {
	let n = e[Si]?.backEdges;
	return n !== void 0 && wi(t) && n.has(t);
}
// node_modules/zod/v4/locales/en.js
var Ri = () => {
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
			case "invalid_type": return `Invalid input: expected ${i(e.expected)}, received ${i(qe(e.input), e.input)}`;
			case "invalid_value": return e.values.length === 1 ? `Invalid input: expected ${Te(e.values[0])}` : `Invalid option: expected one of ${ie(e.values, "|")}`;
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
			case "unrecognized_keys": return `Unrecognized key${e.keys.length > 1 ? "s" : ""}: ${ie(e.keys, ", ")}`;
			case "invalid_key": return `Invalid key in ${e.origin}`;
			case "invalid_union": return e.options && Array.isArray(e.options) && e.options.length > 0 ? `Invalid discriminator value. Expected ${e.options.map((e) => `'${e}'`).join(" | ")}` : e.inclusive === !1 ? "Invalid input: more than one option matched" : "Invalid input";
			case "invalid_element": return `Invalid value in ${e.origin}`;
			default: return "Invalid input";
		}
	};
};
function zi() {
	return { localeError: Ri() };
}
// node_modules/zod/v4/core/registries.js
var Bi, Vi = class {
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
function Hi() {
	return new Vi();
}
(Bi = globalThis).__zod_globalRegistry ?? (Bi.__zod_globalRegistry = Hi());
var Ui = globalThis.__zod_globalRegistry;
// node_modules/zod/v4/core/api.js
function Wi(e) {
	return e.checks &&= [...e.checks], e;
}
// @__NO_SIDE_EFFECTS__
function Gi(e, t) {
	return new e(Wi({
		type: "string",
		...x(t)
	}));
}
// @__NO_SIDE_EFFECTS__
function Ki(e, t) {
	return new e({
		type: "string",
		format: "email",
		check: "string_format",
		abort: !1,
		...x(t)
	});
}
// @__NO_SIDE_EFFECTS__
function qi(e, t) {
	return new e({
		type: "string",
		format: "guid",
		check: "string_format",
		abort: !1,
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
		version: "v4",
		...x(t)
	});
}
// @__NO_SIDE_EFFECTS__
function Xi(e, t) {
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
function Zi(e, t) {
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
function Qi(e, t) {
	return new e({
		type: "string",
		format: "url",
		check: "string_format",
		abort: !1,
		...x(t)
	});
}
// @__NO_SIDE_EFFECTS__
function $i(e, t) {
	return new e({
		type: "string",
		format: "emoji",
		check: "string_format",
		abort: !1,
		...x(t)
	});
}
// @__NO_SIDE_EFFECTS__
function ea(e, t) {
	return new e({
		type: "string",
		format: "nanoid",
		check: "string_format",
		abort: !1,
		...x(t)
	});
}
// @__NO_SIDE_EFFECTS__
function ta(e, t) {
	return new e({
		type: "string",
		format: "cuid",
		check: "string_format",
		abort: !1,
		...x(t)
	});
}
// @__NO_SIDE_EFFECTS__
function na(e, t) {
	return new e({
		type: "string",
		format: "cuid2",
		check: "string_format",
		abort: !1,
		...x(t)
	});
}
// @__NO_SIDE_EFFECTS__
function ra(e, t) {
	return new e({
		type: "string",
		format: "ulid",
		check: "string_format",
		abort: !1,
		...x(t)
	});
}
// @__NO_SIDE_EFFECTS__
function ia(e, t) {
	return new e({
		type: "string",
		format: "xid",
		check: "string_format",
		abort: !1,
		...x(t)
	});
}
// @__NO_SIDE_EFFECTS__
function aa(e, t) {
	return new e({
		type: "string",
		format: "ksuid",
		check: "string_format",
		abort: !1,
		...x(t)
	});
}
// @__NO_SIDE_EFFECTS__
function oa(e, t) {
	return new e({
		type: "string",
		format: "ipv4",
		check: "string_format",
		abort: !1,
		...x(t)
	});
}
// @__NO_SIDE_EFFECTS__
function sa(e, t) {
	return new e({
		type: "string",
		format: "ipv6",
		check: "string_format",
		abort: !1,
		...x(t)
	});
}
// @__NO_SIDE_EFFECTS__
function ca(e, t) {
	return new e({
		type: "string",
		format: "cidrv4",
		check: "string_format",
		abort: !1,
		...x(t)
	});
}
// @__NO_SIDE_EFFECTS__
function la(e, t) {
	return new e({
		type: "string",
		format: "cidrv6",
		check: "string_format",
		abort: !1,
		...x(t)
	});
}
// @__NO_SIDE_EFFECTS__
function ua(e, t) {
	return new e({
		type: "string",
		format: "base64",
		check: "string_format",
		abort: !1,
		...x(t)
	});
}
// @__NO_SIDE_EFFECTS__
function da(e, t) {
	return new e({
		type: "string",
		format: "base64url",
		check: "string_format",
		abort: !1,
		...x(t)
	});
}
// @__NO_SIDE_EFFECTS__
function fa(e, t) {
	return new e({
		type: "string",
		format: "e164",
		check: "string_format",
		abort: !1,
		...x(t)
	});
}
// @__NO_SIDE_EFFECTS__
function pa(e, t) {
	return new e({
		type: "string",
		format: "jwt",
		check: "string_format",
		abort: !1,
		...x(t)
	});
}
// @__NO_SIDE_EFFECTS__
function ma(e, t) {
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
function ha(e, t) {
	return new e({
		type: "string",
		format: "date",
		check: "string_format",
		...x(t)
	});
}
// @__NO_SIDE_EFFECTS__
function ga(e, t) {
	return new e({
		type: "string",
		format: "time",
		check: "string_format",
		precision: null,
		...x(t)
	});
}
// @__NO_SIDE_EFFECTS__
function _a(e, t) {
	return new e({
		type: "string",
		format: "duration",
		check: "string_format",
		...x(t)
	});
}
// @__NO_SIDE_EFFECTS__
function va(e, t) {
	return new e(Wi({
		type: "number",
		checks: [],
		...x(t)
	}));
}
// @__NO_SIDE_EFFECTS__
function ya(e, t) {
	return new e({
		type: "number",
		check: "number_format",
		abort: !1,
		format: "safeint",
		...x(t)
	});
}
// @__NO_SIDE_EFFECTS__
function ba(e, t) {
	return new e({
		type: "boolean",
		...x(t)
	});
}
// @__NO_SIDE_EFFECTS__
function xa(e) {
	return new e({ type: "unknown" });
}
// @__NO_SIDE_EFFECTS__
function Sa(e, t) {
	return new e({
		type: "never",
		...x(t)
	});
}
// @__NO_SIDE_EFFECTS__
function Ca(e, t) {
	return new Cn({
		check: "less_than",
		...x(t),
		value: e,
		inclusive: !1
	});
}
// @__NO_SIDE_EFFECTS__
function wa(e, t) {
	return new Cn({
		check: "less_than",
		...x(t),
		value: e,
		inclusive: !0
	});
}
// @__NO_SIDE_EFFECTS__
function Ta(e, t) {
	return new wn({
		check: "greater_than",
		...x(t),
		value: e,
		inclusive: !1
	});
}
// @__NO_SIDE_EFFECTS__
function Ea(e, t) {
	return new wn({
		check: "greater_than",
		...x(t),
		value: e,
		inclusive: !0
	});
}
// @__NO_SIDE_EFFECTS__
function Da(e, t) {
	return new Tn({
		check: "multiple_of",
		...x(t),
		value: e
	});
}
// @__NO_SIDE_EFFECTS__
function Oa(e, t) {
	return new Dn({
		check: "max_length",
		...x(t),
		maximum: e
	});
}
// @__NO_SIDE_EFFECTS__
function ka(e, t) {
	return new On({
		check: "min_length",
		...x(t),
		minimum: e
	});
}
// @__NO_SIDE_EFFECTS__
function Aa(e, t) {
	return new kn({
		check: "length_equals",
		...x(t),
		length: e
	});
}
// @__NO_SIDE_EFFECTS__
function ja(e, t) {
	return new jn({
		check: "string_format",
		format: "regex",
		...x(t),
		pattern: e
	});
}
// @__NO_SIDE_EFFECTS__
function Ma(e) {
	return new Mn({
		check: "string_format",
		format: "lowercase",
		...x(e)
	});
}
// @__NO_SIDE_EFFECTS__
function Na(e) {
	return new Nn({
		check: "string_format",
		format: "uppercase",
		...x(e)
	});
}
// @__NO_SIDE_EFFECTS__
function Pa(e, t) {
	return new Pn({
		check: "string_format",
		format: "includes",
		...x(t),
		includes: e
	});
}
// @__NO_SIDE_EFFECTS__
function Fa(e, t) {
	return new Fn({
		check: "string_format",
		format: "starts_with",
		...x(t),
		prefix: e
	});
}
// @__NO_SIDE_EFFECTS__
function Ia(e, t) {
	return new In({
		check: "string_format",
		format: "ends_with",
		...x(t),
		suffix: e
	});
}
// @__NO_SIDE_EFFECTS__
function La(e) {
	return new Ln({
		check: "overwrite",
		tx: e
	});
}
// @__NO_SIDE_EFFECTS__
function Ra(e) {
	return /* @__PURE__ */ La((t) => t.normalize(e));
}
// @__NO_SIDE_EFFECTS__
function za() {
	return /* @__PURE__ */ La((e) => e.trim());
}
// @__NO_SIDE_EFFECTS__
function Ba() {
	return /* @__PURE__ */ La((e) => e.toLowerCase());
}
// @__NO_SIDE_EFFECTS__
function Va() {
	return /* @__PURE__ */ La((e) => e.toUpperCase());
}
// @__NO_SIDE_EFFECTS__
function Ha() {
	return /* @__PURE__ */ La((e) => _e(e));
}
// @__NO_SIDE_EFFECTS__
function Ua(e, t, n) {
	return new e({
		type: "array",
		element: t,
		...x(n)
	});
}
// @__NO_SIDE_EFFECTS__
function Wa(e, t, n) {
	return new e({
		type: "custom",
		check: "custom",
		fn: t,
		...x(n)
	});
}
// @__NO_SIDE_EFFECTS__
function Ga(e, t) {
	let n = /* @__PURE__ */ Ka((t) => (t.addIssue = (e) => {
		if (typeof e == "string") t.issues.push(Je(e, t.value, n._zod.def));
		else {
			let r = e;
			r.fatal && (r.continue = !1), r.code ??= "custom", "input" in r || (r.input = t.value), r.inst ??= n, r.continue ??= !n._zod.def.abort, t.issues.push(Je(r));
		}
	}, e(t.value, t)), t);
	return n;
}
// @__NO_SIDE_EFFECTS__
function Ka(e, t) {
	let n = new D({
		check: "custom",
		...x(t)
	});
	return n._zod.check = e, n;
}
// node_modules/zod/v4/core/to-json-schema.js
function qa(e, ...t) {
	for (let n of t) for (let t of Reflect.ownKeys(n)) Object.prototype.propertyIsEnumerable.call(n, t) && _(e, t, n[t]);
	return e;
}
function Ja(e) {
	let t = e?.target ?? "draft-2020-12";
	return t === "draft-4" && (t = "draft-04"), t === "draft-7" && (t = "draft-07"), {
		processors: e.processors ?? {},
		metadataRegistry: e?.metadata ?? Ui,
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
	return c && qa(o.schema, c), t.io === "input" && M(e) && (delete o.schema.examples, delete o.schema.default), t.io === "input" && "_prefault" in o.schema && ((r = o.schema).default ?? (r.default = o.schema._prefault)), delete o.schema._prefault, t.seen.get(e).schema;
}
function Ya(e) {
	return e.replace(/~/g, "~0").replace(/\//g, "~1");
}
function Xa(e, t) {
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
				ref: `${i("__shared")}#/${r}/${Ya(a)}`
			};
		}
		let i = `#/${r}/`;
		if (t[1] === n && !t[1].schema.id) return { ref: "#" };
		let a = t[1].schema.id ?? `__schema${e.counter++}`;
		return {
			defId: a,
			ref: i + Ya(a)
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
function Za(e) {
	let t = e.anyOf;
	if (!Array.isArray(t) || t.length === 0 || e.type !== void 0) return;
	let n = [];
	for (let e of t) {
		if (!e || typeof e != "object") return;
		Za(e);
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
var Qa = /* @__PURE__ */ new Set([
	"type",
	"properties",
	"required",
	"additionalProperties"
]), $a = ["oneOf", "anyOf"];
function eo(e) {
	let t = e.additionalProperties;
	return t === void 0 || t === !1 || typeof t != "object" || !t ? null : Object.keys(t).length ? t : null;
}
function to(e) {
	let t = [];
	for (let n of e) {
		if (typeof n != "object" || n.type !== "object") return null;
		for (let e in n) if (!Qa.has(e)) return null;
		t.push(n);
	}
	let n = {}, r = /* @__PURE__ */ new Set();
	for (let e of t) {
		for (let r in e.properties) {
			if (Object.prototype.hasOwnProperty.call(n, r)) continue;
			let e = [];
			for (let n of t) {
				let t = n.properties?.[r] ?? eo(n);
				t != null && (e.some((e) => JSON.stringify(e) === JSON.stringify(t)) || e.push(t));
			}
			_(n, r, e.length === 1 ? e[0] : to(e) ?? { allOf: e });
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
			let t = eo(n);
			t && !e.some((e) => JSON.stringify(e) === JSON.stringify(t)) && e.push(t);
		}
		e.length === 1 ? i.additionalProperties = e[0] : e.length > 1 && (i.additionalProperties = { allOf: e });
	}
	return i;
}
function no(e) {
	let t = e.allOf;
	if (!Array.isArray(t) || t.length < 2) return;
	for (let t of Qa) if (t in e) return;
	let n = t.filter((e) => $a.some((t) => Array.isArray(e[t]))), r = null;
	if (!n.length) r = to(t);
	else {
		let e = n[0], i = $a.find((t) => Array.isArray(e[t]));
		if (Object.keys(e).length !== 1) return;
		let a = t.filter((t) => t !== e), o = e[i].map((e) => to([...a, e]));
		if (o.some((e) => !e)) return;
		r = { [i]: o };
	}
	r && (delete e.allOf, qa(e, r));
}
function ro(e, t) {
	let n = e.seen.get(t);
	if (!n) throw Error("Unprocessed schema. This is a bug in Zod.");
	let r = (t) => {
		let n = e.seen.get(t);
		if (n.ref === null) return;
		let i = n.def ?? n.schema, a = { ...i }, o = n.ref;
		if (n.ref = null, o) {
			r(o);
			let n = e.seen.get(o), s = n.schema;
			if (s.$ref && (e.target === "draft-07" || e.target === "draft-04" || e.target === "openapi-3.0") ? (i.allOf = i.allOf ?? [], i.allOf.push(s)) : qa(i, s), qa(i, a), t._zod.parent === o) for (let e in i) e !== "$ref" && e !== "allOf" && (e in a || delete i[e]);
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
		if (e.target !== "openapi-3.0") for (let t of e.seen.entries()) Za(t[1].def ?? t[1].schema);
		for (let t of e.deferred) t();
		if (e.intersections.length) {
			let t = /* @__PURE__ */ new Map();
			for (let n of e.seen.values()) for (let e of [n.schema, n.def]) {
				let n = e?.allOf;
				if (!Array.isArray(n)) continue;
				let r = t.get(n);
				r ? r.push(e) : t.set(n, [e]);
			}
			for (let n of e.intersections) for (let e of t.get(n) ?? []) no(e);
		}
	}
	let i = {};
	if (e.target === "draft-2020-12" ? i.$schema = "https://json-schema.org/draft/2020-12/schema" : e.target === "draft-07" ? i.$schema = "http://json-schema.org/draft-07/schema#" : e.target === "draft-04" ? i.$schema = "http://json-schema.org/draft-04/schema#" : e.target, e.external?.uri) {
		let n = e.external.registry.get(t)?.id;
		if (!n) throw Error("Schema is missing an `id` property");
		i.$id = e.external.uri(n);
	}
	qa(i, n.defId ? n.schema : n.def ?? n.schema);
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
					input: ao(t, "input", e.processors),
					output: ao(t, "output", e.processors)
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
var io = (e, t = {}) => (n) => {
	let r = Ja({
		...n,
		processors: t
	});
	return j(e, r), Xa(r, e), ro(r, e);
}, ao = (e, t, n = {}) => (r) => {
	let { libraryOptions: i, target: a } = r ?? {}, o = Ja({
		...i ?? {},
		target: a,
		io: t,
		processors: n
	});
	return j(e, o), Xa(o, e), ro(o, e);
}, oo = (e, t, n) => {
	(e[t] === void 0 || n > e[t]) && (e[t] = n);
}, so = (e, t, n) => {
	(e[t] === void 0 || n < e[t]) && (e[t] = n);
}, co = (e, t) => {
	oo(e, "minimum", t), so(e, "maximum", t);
}, lo = (e, t) => {
	e.multipleOf ??= [], e.multipleOf.includes(t) || e.multipleOf.push(t);
}, uo = (e, t) => {
	e.patterns ??= /* @__PURE__ */ new Set(), e.patterns.add(t);
}, fo = (e, t) => {
	e.mime = e.mime ? e.mime.filter((e) => t.includes(e)) : [...t];
}, po = (e, t) => {
	e.format = t, t.includes("int") && (e.isInt = !0);
}, mo = (e, t) => oo(e, "minimum", t.minimum), ho = (e, t) => so(e, "maximum", t.maximum), go = (e) => (t, n) => {
	po(t, n.format);
	let [r, i] = e[n.format];
	oo(t, "minimum", r), so(t, "maximum", i);
}, _o = {
	greater_than: (e, t) => oo(e, t.inclusive ? "minimum" : "exclusiveMinimum", t.value),
	less_than: (e, t) => so(e, t.inclusive ? "maximum" : "exclusiveMaximum", t.value),
	multiple_of: (e, t) => lo(e, t.value),
	number_format: go(De),
	bigint_format: go(Oe),
	min_length: mo,
	max_length: ho,
	length_equals: (e, t) => co(e, t.length),
	min_size: mo,
	max_size: ho,
	size_equals: (e, t) => co(e, t.size),
	string_format: (e, t) => {
		po(e, t.format), t.pattern && uo(e, t.pattern), (t.format === "base64" || t.format === "base64url") && (e.contentEncoding = t.format), (t.local || t.precision === -1) && (e.laxFormat = !0);
	},
	mime_type: (e, t) => fo(e, t.mime)
};
function N(e) {
	let t = {}, n = e._zod.def, r = e._zod.traits.has("$ZodCheck") ? [e, ...n.checks ?? []] : n.checks ?? [];
	for (let e of r) _o[e._zod.def.check]?.(t, e._zod.def);
	let i = e._zod.bag;
	i.minimum !== void 0 && oo(t, "minimum", i.minimum), i.exclusiveMinimum !== void 0 && oo(t, "exclusiveMinimum", i.exclusiveMinimum), i.maximum !== void 0 && so(t, "maximum", i.maximum), i.exclusiveMaximum !== void 0 && so(t, "exclusiveMaximum", i.exclusiveMaximum), i.multipleOf !== void 0 && lo(t, i.multipleOf), i.format !== void 0 && (t.format ??= i.format, i.format.includes("int") && (t.isInt = !0)), i.mime && fo(t, i.mime);
	for (let e of i.patterns ?? []) uo(t, e);
	return t;
}
var vo = {
	guid: "uuid",
	url: "uri",
	datetime: "date-time",
	json_string: "json-string",
	regex: ""
}, yo = /* @__PURE__ */ new Map([[br, an], [Sr, on]]), bo = (e) => yo.get(e) ?? e, xo = (e, t, n, r) => {
	let i = n;
	i.type = "string";
	let { minimum: a, maximum: o, format: s, patterns: c, contentEncoding: l, laxFormat: u } = N(e);
	if (typeof a == "number" && (i.minLength = a), typeof o == "number" && (i.maxLength = o), s && (i.format = vo[s] ?? s, i.format === "" && delete i.format, (s === "time" || u) && delete i.format), l && (i.contentEncoding = l), c && c.size > 0) {
		let e = [...c].map(bo);
		e.length === 1 ? i.pattern = e[0].source : e.length > 1 && (i.allOf = [...e.map((e) => ({
			...t.target === "draft-07" || t.target === "draft-04" || t.target === "openapi-3.0" ? { type: "string" } : {},
			pattern: e.source
		}))]);
	}
}, So = (e, t, n, r) => {
	let i = n, { minimum: a, maximum: o, multipleOf: s, exclusiveMaximum: c, exclusiveMinimum: l, isInt: u } = N(e);
	i.type = u ? "integer" : "number";
	let d = typeof l == "number" && l >= (a ?? -1e400), f = typeof c == "number" && c <= (o ?? 1e400), p = t.target === "draft-04" || t.target === "openapi-3.0";
	if (d ? p ? (i.minimum = l, i.exclusiveMinimum = !0) : i.exclusiveMinimum = l : typeof a == "number" && (i.minimum = a), f ? p ? (i.maximum = c, i.exclusiveMaximum = !0) : i.exclusiveMaximum = c : typeof o == "number" && (i.maximum = o), s) {
		let n = /* @__PURE__ */ new Set();
		for (let a of s) Number.isFinite(a) && a !== 0 ? n.add(Math.abs(a)) : A(e, t, i, r, `A multipleOf divisor of ${a} cannot be represented in JSON Schema`);
		let [a, ...o] = n;
		a !== void 0 && (i.multipleOf = a), o.length && (i.allOf = [...i.allOf ?? [], ...o.map((e) => ({ multipleOf: e }))]);
	}
}, Co = (e, t, n, r) => {
	n.type = "boolean";
}, wo = (e, t, n, r) => {
	n.not = {};
}, To = (e, t, n, r) => {
	let i = re(e._zod.def.entries);
	i.length === 0 ? n.not = {} : (i.every((e) => typeof e == "number") && (n.type = "number"), i.every((e) => typeof e == "string") && (n.type = "string"), n.enum = i);
}, Eo = (e, t, n, r) => {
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
}, Do = (e, t, n, r) => {
	A(e, t, n, r, "Custom types cannot be represented in JSON Schema");
}, Oo = (e, t, n, r) => {
	A(e, t, n, r, "Transforms cannot be represented in JSON Schema");
}, ko = (e, t, n, r) => {
	let i = n, a = e._zod.def, { minimum: o, maximum: s } = N(e);
	typeof o == "number" && (i.minItems = o), typeof s == "number" && (i.maxItems = s), i.type = "array", i.items = j(a.element, t, {
		...r,
		path: [...r.path, "items"]
	});
};
function Ao(e) {
	let t = e._zod.def;
	return t.type === "pipe" && t.in._zod.traits.has("$ZodTransform") ? Ao(t.out) : t.type === "catch" ? Ao(t.innerType) : e._zod.optin;
}
var jo = (e, t, n, r) => {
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
		(t.io === "input" ? Ao(n) === void 0 : n._zod.optout === void 0) && s.push(e);
	}
	s.length > 0 && (i.required = s), a.catchall?._zod.def.type === "never" ? i.additionalProperties = !1 : a.catchall ? a.catchall && (i.additionalProperties = j(a.catchall, t, {
		...r,
		path: [...r.path, "additionalProperties"]
	})) : t.io === "output" && (i.additionalProperties = !1);
}, Mo = (e, t, n, r) => {
	let i = e._zod.def, a = i.inclusive === !1, o = i.options.map((e, n) => j(e, t, {
		...r,
		path: [
			...r.path,
			a ? "oneOf" : "anyOf",
			n
		]
	}));
	a ? n.oneOf = o : n.anyOf = o;
}, No = (e, t, n, r) => {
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
}, Po = (e, t, n, r) => {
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
		if (!(t.io === "input" ? Ao(e) !== void 0 : e._zod.optout === "optional")) break;
		u--;
	}
	let d = a.items.length, f = !a.rest;
	t.target === "draft-2020-12" ? (i.prefixItems = c, f ? i.items = !1 : l && (i.items = l), u > 0 && (i.minItems = u), f && (i.maxItems = d)) : t.target === "openapi-3.0" ? (i.items = { anyOf: c }, l && i.items.anyOf.push(l), u > 0 && (i.minItems = u), f && (i.maxItems = d)) : (i.items = c, f ? i.additionalItems = !1 : l && (i.additionalItems = l), u > 0 && (i.minItems = u), f && (i.maxItems = d));
	let { minimum: p, maximum: m } = N(e);
	typeof p == "number" && (i.minItems = p), typeof m == "number" && (i.maxItems = m);
};
function Fo(e, t, n) {
	if (t.$ref) {
		if (n.has(t)) return t;
		n.add(t);
		let r = e.get(t)?.def;
		if (!r) return t;
		let i = Fo(e, r, n);
		return i === r ? t : i;
	}
	for (let r of ["anyOf", "oneOf"]) {
		let i = t[r];
		if (!Array.isArray(i)) continue;
		let a = i.map((t) => Fo(e, t, n));
		a.some((e, t) => e !== i[t]) && (t = {
			...t,
			[r]: a
		});
	}
	let r = Array.isArray(t.type) ? t.type : [t.type], i = !r.includes("string") && r.some((e) => e === "number" || e === "integer"), a = t.enum ?? (t.const === void 0 ? void 0 : [t.const]);
	if (!i && !a?.some((e) => typeof e == "number")) return t;
	let { minimum: o, maximum: s, exclusiveMinimum: c, exclusiveMaximum: l, multipleOf: u, format: d, id: f, ...p } = t;
	return p.enum ? p.enum = p.enum.map((e) => typeof e == "number" ? String(e) : e) : typeof p.const == "number" && (p.const = String(p.const)), i && (p.type = "string", a || (p.pattern = (r.includes("number") ? _n : gn).source)), p;
}
var Io = /* @__PURE__ */ new WeakMap();
function Lo(e) {
	let t = /* @__PURE__ */ new Map();
	for (let n of e.seen.values()) n.def && !t.has(n.schema) && t.set(n.schema, n);
	let n = /* @__PURE__ */ new Map();
	for (let r of Io.get(e) ?? []) {
		let i = e.seen.get(r), a = (i?.def ?? i?.schema)?.propertyNames;
		if (!a || a === !0 || n.has(a)) continue;
		let o = Fo(t, a, /* @__PURE__ */ new Set());
		o !== a && n.set(a, o);
	}
	if (n.size) for (let t of e.seen.values()) for (let e of [t.schema, t.def]) {
		let t = e && n.get(e.propertyNames);
		t && (e.propertyNames = t);
	}
}
var Ro = (e, t, n, r) => {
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
		for (let t of s) _(i.patternProperties, bo(t).source, e);
	} else {
		if (t.target === "draft-07" || t.target === "draft-2020-12") {
			i.propertyNames = j(a.keyType, t, {
				...r,
				path: [...r.path, "propertyNames"]
			});
			let n = Io.get(t);
			n || (n = [], Io.set(t, n), t.deferred.push(() => Lo(t))), n.push(e);
		}
		i.additionalProperties = j(a.valueType, t, {
			...r,
			path: [...r.path, "additionalProperties"]
		});
	}
	let c = o._zod.values, l = t.io === "input" && Ao(a.valueType) !== void 0;
	if (c && !a.partial && !l) {
		let e = [...c].filter((e) => typeof e == "string" || typeof e == "number");
		e.length > 0 && (i.required = e.map(String));
	}
}, zo = (e, t, n, r) => {
	let i = e._zod.def, a = j(i.innerType, t, r), o = t.seen.get(e);
	t.target === "openapi-3.0" ? (o.ref = i.innerType, n.nullable = !0) : n.anyOf = [a, { type: "null" }];
}, Bo = (e, t, n, r) => {
	let i = e._zod.def;
	j(i.innerType, t, r);
	let a = t.seen.get(e);
	a.ref = i.innerType;
}, Vo = Symbol();
function Ho(e, t, n, r, i) {
	let a = !1, o = JSON.stringify(e, (e, t) => typeof t == "bigint" ? (a = !0, null) : t);
	return a ? (A(t, n, r, i, "BigInt defaults cannot be represented in JSON Schema"), Vo) : JSON.parse(o);
}
var Uo = (e, t, n, r) => {
	let i = e._zod.def;
	j(i.innerType, t, r);
	let a = t.seen.get(e);
	a.ref = i.innerType;
	let o = Ho(i.defaultValue, e, t, n, r);
	o !== Vo && (n.default = o);
}, Wo = (e, t, n, r) => {
	let i = e._zod.def;
	j(i.innerType, t, r);
	let a = t.seen.get(e);
	if (a.ref = i.innerType, t.io !== "input") return;
	let o = Ho(i.defaultValue, e, t, n, r);
	o !== Vo && (n._prefault = o);
}, Go = (e, t, n, r) => {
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
}, Ko = (e, t, n, r) => {
	let i = e._zod.def, a = i.in._zod.traits.has("$ZodTransform"), o = t.io === "input" ? a ? i.out : i.in : i.out;
	j(o, t, r);
	let s = t.seen.get(e);
	s.ref = o;
}, qo = (e, t, n, r) => {
	let i = e._zod.def;
	j(i.innerType, t, r);
	let a = t.seen.get(e);
	a.ref = i.innerType, n.readOnly = !0;
}, Jo = (e, t, n, r) => {
	let i = e._zod.def;
	j(i.innerType, t, r);
	let a = t.seen.get(e);
	a.ref = i.innerType;
}, Yo = /* @__PURE__ */ new WeakSet([Object.prototype, Error.prototype]);
function Xo(e, t, n) {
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
	vt.init(e, t), e.name = "ZodError";
	let n = Object.getPrototypeOf(e);
	Yo.has(n) || (Yo.add(n), Xo(n, "format", (e) => (t) => xt(e, t)), Xo(n, "flatten", (e) => (t) => bt(e, t)), Xo(n, "addIssue", (e) => (t) => {
		e.issues.push(t), e.message = JSON.stringify(e.issues, ae, 2);
	}), Xo(n, "addIssues", (e) => (t) => {
		e.issues.push(...t), e.message = JSON.stringify(e.issues, ae, 2);
	}), Object.defineProperty(n, "isEmpty", {
		configurable: !0,
		enumerable: !1,
		get() {
			return this.issues.length === 0;
		}
	}));
}, void 0, { Parent: Error }), Zo = /* @__PURE__ */ Ct(P), Qo = /* @__PURE__ */ wt(P), $o = /* @__PURE__ */ Tt(P), es = /* @__PURE__ */ Dt(P), ts = /* @__PURE__ */ Nt(P), ns = /* @__PURE__ */ Pt(P), rs = /* @__PURE__ */ Ft(P), is = /* @__PURE__ */ It(P), as = /* @__PURE__ */ Lt(P), os = /* @__PURE__ */ Rt(P), ss = /* @__PURE__ */ zt(P), cs = /* @__PURE__ */ Bt(P);
// node_modules/zod/v4/classic/schemas.js
function ls() {
	T.localeError || E(zi());
}
function us() {
	T.memoizer || E({ memoizer: Ii() });
}
var F = /*@__PURE__*/ w("ZodType", (e, t) => (ls(), O.init(e, t), e.def = t, e.type = t.type, e), {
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
		return this.check(Ec(e, t));
	},
	superRefine(e, t) {
		return this.check(Dc(e, t));
	},
	overwrite(e) {
		return this.check(/* @__PURE__ */ La(e));
	},
	optional() {
		return cc(this);
	},
	exactOptional() {
		return uc(this);
	},
	nullable() {
		return fc(this);
	},
	nullish() {
		return cc(fc(this));
	},
	nonoptional(e) {
		return vc(this, e);
	},
	array() {
		return z(this);
	},
	or(e) {
		return Js([this, e]);
	},
	and(e) {
		return Qs(this, e);
	},
	transform(e) {
		return Sc(this, oc(e));
	},
	default(e) {
		return mc(this, e);
	},
	prefault(e) {
		return gc(this, e);
	},
	catch(e) {
		return bc(this, e);
	},
	pipe(e) {
		return Sc(this, e);
	},
	readonly() {
		return wc(this);
	},
	describe(e) {
		let t = this.clone();
		return Ui.add(t, { description: e }), t;
	},
	meta(...e) {
		if (e.length === 0) return Ui.get(this);
		let t = this.clone();
		return Ui.add(t, e[0]), t;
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
		return Ze(this, "~standard", {
			...Hn(this),
			jsonSchema: {
				input: ao(this, "input"),
				output: ao(this, "output")
			}
		});
	},
	set "~standard"(e) {
		Xe(this, "~standard", e);
	},
	parse: function e(t, n) {
		return Zo(this, t, n, { callee: e });
	},
	parseAsync: async function e(t, n) {
		return await Qo(this, t, n, { callee: e });
	},
	safeParse(e, t) {
		return $o(this, e, t);
	},
	async safeParseAsync(e, t) {
		return es(this, e, t);
	},
	get spa() {
		return this?.safeParseAsync;
	},
	set spa(e) {
		Xe(this, "spa", e);
	},
	validate(e, t) {
		return At(this, e, t);
	},
	validateAsync(e, t) {
		return Mt(this, e, t);
	},
	encode: function e(t, n) {
		return ts(this, t, n, { callee: e });
	},
	decode: function e(t, n) {
		return ns(this, t, n, { callee: e });
	},
	encodeAsync: async function e(t, n) {
		return await rs(this, t, n, { callee: e });
	},
	decodeAsync: async function e(t, n) {
		return await is(this, t, n, { callee: e });
	},
	safeEncode(e, t) {
		return as(this, e, t);
	},
	safeDecode(e, t) {
		return os(this, e, t);
	},
	async safeEncodeAsync(e, t) {
		return ss(this, e, t);
	},
	async safeDecodeAsync(e, t) {
		return cs(this, e, t);
	},
	toJSONSchema(e) {
		return io(this, {})(e);
	},
	get description() {
		return Ui.get(this)?.description;
	},
	get _def() {
		return this._zod.def;
	}
}), ds = /*@__PURE__*/ w("_ZodString", (e, t) => {
	Un.init(e, t), F.init(e, t), e._zod.processJSONSchema = (t, n, r) => xo(e, t, n, r);
}, /*@__PURE__*/ Qe({
	format: (e) => N(e).format ?? null,
	minLength: (e) => N(e).minimum ?? null,
	maxLength: (e) => N(e).maximum ?? null
}, {
	regex(...e) {
		return this.check(/* @__PURE__ */ ja(...e));
	},
	includes(...e) {
		return this.check(/* @__PURE__ */ Pa(...e));
	},
	startsWith(...e) {
		return this.check(/* @__PURE__ */ Fa(...e));
	},
	endsWith(...e) {
		return this.check(/* @__PURE__ */ Ia(...e));
	},
	min(...e) {
		return this.check(/* @__PURE__ */ ka(...e));
	},
	max(...e) {
		return this.check(/* @__PURE__ */ Oa(...e));
	},
	length(...e) {
		return this.check(/* @__PURE__ */ Aa(...e));
	},
	nonempty(...e) {
		return this.check(/* @__PURE__ */ ka(1, ...e));
	},
	lowercase(e) {
		return this.check(/* @__PURE__ */ Ma(e));
	},
	uppercase(e) {
		return this.check(/* @__PURE__ */ Na(e));
	},
	trim() {
		return this.check(/* @__PURE__ */ za());
	},
	normalize(...e) {
		return this.check(/* @__PURE__ */ Ra(...e));
	},
	toLowerCase() {
		return this.check(/* @__PURE__ */ Ba());
	},
	toUpperCase() {
		return this.check(/* @__PURE__ */ Va());
	},
	slugify() {
		return this.check(/* @__PURE__ */ Ha());
	}
})), fs = /*@__PURE__*/ w("ZodString", (e, t) => {
	Un.init(e, t), ds.init(e, t);
}, {
	email(e) {
		return this.check(/* @__PURE__ */ Ki(_s, e));
	},
	url(e) {
		return this.check(/* @__PURE__ */ Qi(bs, e));
	},
	jwt(e) {
		return this.check(/* @__PURE__ */ pa(Fs, e));
	},
	emoji(e) {
		return this.check(/* @__PURE__ */ $i(xs, e));
	},
	guid(e) {
		return this.check(/* @__PURE__ */ qi(vs, e));
	},
	uuid(e) {
		return this.check(/* @__PURE__ */ Ji(ys, e));
	},
	uuidv4(e) {
		return this.check(/* @__PURE__ */ Yi(ys, e));
	},
	uuidv6(e) {
		return this.check(/* @__PURE__ */ Xi(ys, e));
	},
	uuidv7(e) {
		return this.check(/* @__PURE__ */ Zi(ys, e));
	},
	nanoid(e) {
		return this.check(/* @__PURE__ */ ea(Ss, e));
	},
	cuid(e) {
		return this.check(/* @__PURE__ */ ta(Cs, e));
	},
	cuid2(e) {
		return this.check(/* @__PURE__ */ na(ws, e));
	},
	ulid(e) {
		return this.check(/* @__PURE__ */ ra(Ts, e));
	},
	base64(e) {
		return this.check(/* @__PURE__ */ ua(Ms, e));
	},
	base64url(e) {
		return this.check(/* @__PURE__ */ da(Ns, e));
	},
	xid(e) {
		return this.check(/* @__PURE__ */ ia(Es, e));
	},
	ksuid(e) {
		return this.check(/* @__PURE__ */ aa(Ds, e));
	},
	ipv4(e) {
		return this.check(/* @__PURE__ */ oa(Os, e));
	},
	ipv6(e) {
		return this.check(/* @__PURE__ */ sa(ks, e));
	},
	cidrv4(e) {
		return this.check(/* @__PURE__ */ ca(As, e));
	},
	cidrv6(e) {
		return this.check(/* @__PURE__ */ la(js, e));
	},
	e164(e) {
		return this.check(/* @__PURE__ */ fa(Ps, e));
	},
	datetime(e) {
		return this.check(/* @__PURE__ */ ma(ps, e));
	},
	date(e) {
		return this.check(/* @__PURE__ */ ha(ms, e));
	},
	time(e) {
		return this.check(/* @__PURE__ */ ga(hs, e));
	},
	duration(e) {
		return this.check(/* @__PURE__ */ _a(gs, e));
	}
});
function I(e) {
	return /* @__PURE__ */ Gi(fs, e);
}
var L = /*@__PURE__*/ w("ZodStringFormat", (e, t) => {
	k.init(e, t), ds.init(e, t);
}), ps = /*@__PURE__*/ w("ZodISODateTime", (e, t) => {
	cr.init(e, t), L.init(e, t);
}), ms = /*@__PURE__*/ w("ZodISODate", (e, t) => {
	lr.init(e, t), L.init(e, t);
}), hs = /*@__PURE__*/ w("ZodISOTime", (e, t) => {
	ur.init(e, t), L.init(e, t);
}), gs = /*@__PURE__*/ w("ZodISODuration", (e, t) => {
	dr.init(e, t), L.init(e, t);
}), _s = /*@__PURE__*/ w("ZodEmail", (e, t) => {
	Kn.init(e, t), L.init(e, t);
}), vs = /*@__PURE__*/ w("ZodGUID", (e, t) => {
	Wn.init(e, t), L.init(e, t);
}), ys = /*@__PURE__*/ w("ZodUUID", (e, t) => {
	Gn.init(e, t), L.init(e, t);
}), bs = /*@__PURE__*/ w("ZodURL", (e, t) => {
	er.init(e, t), L.init(e, t);
}), xs = /*@__PURE__*/ w("ZodEmoji", (e, t) => {
	tr.init(e, t), L.init(e, t);
}), Ss = /*@__PURE__*/ w("ZodNanoID", (e, t) => {
	nr.init(e, t), L.init(e, t);
}), Cs = /*@__PURE__*/ w("ZodCUID", (e, t) => {
	rr.init(e, t), L.init(e, t);
}), ws = /*@__PURE__*/ w("ZodCUID2", (e, t) => {
	ir.init(e, t), L.init(e, t);
}), Ts = /*@__PURE__*/ w("ZodULID", (e, t) => {
	ar.init(e, t), L.init(e, t);
}), Es = /*@__PURE__*/ w("ZodXID", (e, t) => {
	or.init(e, t), L.init(e, t);
}), Ds = /*@__PURE__*/ w("ZodKSUID", (e, t) => {
	sr.init(e, t), L.init(e, t);
}), Os = /*@__PURE__*/ w("ZodIPv4", (e, t) => {
	fr.init(e, t), L.init(e, t);
}), ks = /*@__PURE__*/ w("ZodIPv6", (e, t) => {
	hr.init(e, t), L.init(e, t);
}), As = /*@__PURE__*/ w("ZodCIDRv4", (e, t) => {
	gr.init(e, t), L.init(e, t);
}), js = /*@__PURE__*/ w("ZodCIDRv6", (e, t) => {
	vr.init(e, t), L.init(e, t);
}), Ms = /*@__PURE__*/ w("ZodBase64", (e, t) => {
	xr.init(e, t), L.init(e, t);
}), Ns = /*@__PURE__*/ w("ZodBase64URL", (e, t) => {
	wr.init(e, t), L.init(e, t);
}), Ps = /*@__PURE__*/ w("ZodE164", (e, t) => {
	Tr.init(e, t), L.init(e, t);
}), Fs = /*@__PURE__*/ w("ZodJWT", (e, t) => {
	Dr.init(e, t), L.init(e, t);
}), Is = /*@__PURE__*/ w("ZodNumber", (e, t) => {
	Or.init(e, t), F.init(e, t), e._zod.processJSONSchema = (t, n, r) => So(e, t, n, r), e.isFinite = !0;
}, /*@__PURE__*/ Qe({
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
		return this.check(/* @__PURE__ */ Ta(e, t));
	},
	gte(e, t) {
		return this.check(/* @__PURE__ */ Ea(e, t));
	},
	min(e, t) {
		return this.check(/* @__PURE__ */ Ea(e, t));
	},
	lt(e, t) {
		return this.check(/* @__PURE__ */ Ca(e, t));
	},
	lte(e, t) {
		return this.check(/* @__PURE__ */ wa(e, t));
	},
	max(e, t) {
		return this.check(/* @__PURE__ */ wa(e, t));
	},
	int(e) {
		return this.check(zs(e));
	},
	safe(e) {
		return this.check(zs(e));
	},
	positive(e) {
		return this.check(/* @__PURE__ */ Ta(0, e));
	},
	nonnegative(e) {
		return this.check(/* @__PURE__ */ Ea(0, e));
	},
	negative(e) {
		return this.check(/* @__PURE__ */ Ca(0, e));
	},
	nonpositive(e) {
		return this.check(/* @__PURE__ */ wa(0, e));
	},
	multipleOf(e, t) {
		return this.check(/* @__PURE__ */ Da(e, t));
	},
	step(e, t) {
		return this.check(/* @__PURE__ */ Da(e, t));
	},
	finite() {
		return this;
	}
}));
function Ls(e) {
	return /* @__PURE__ */ va(Is, e);
}
var Rs = /*@__PURE__*/ w("ZodNumberFormat", (e, t) => {
	kr.init(e, t), Is.init(e, t);
});
function zs(e) {
	return /* @__PURE__ */ ya(Rs, e);
}
var Bs = /*@__PURE__*/ w("ZodBoolean", (e, t) => {
	Ar.init(e, t), F.init(e, t), e._zod.processJSONSchema = (t, n, r) => Co(e, t, n, r);
});
function R(e) {
	return /* @__PURE__ */ ba(Bs, e);
}
var Vs = /*@__PURE__*/ w("ZodUnknown", (e, t) => {
	jr.init(e, t), F.init(e, t), e._zod.processJSONSchema = (e, t, n) => void 0;
});
function Hs() {
	return /* @__PURE__ */ xa(Vs);
}
var Us = /*@__PURE__*/ w("ZodNever", (e, t) => {
	Mr.init(e, t), F.init(e, t), e._zod.processJSONSchema = (t, n, r) => wo(e, t, n, r);
});
function Ws(e) {
	return /* @__PURE__ */ Sa(Us, e);
}
var Gs = /*@__PURE__*/ w("ZodArray", (e, t) => {
	us(), Ir.init(e, t), F.init(e, t), e._zod.processJSONSchema = (t, n, r) => ko(e, t, n, r), e.element = t.element;
}, {
	min(e, t) {
		return this.check(/* @__PURE__ */ ka(e, t));
	},
	nonempty(e) {
		return this.check(/* @__PURE__ */ ka(1, e));
	},
	max(e, t) {
		return this.check(/* @__PURE__ */ Oa(e, t));
	},
	length(e, t) {
		return this.check(/* @__PURE__ */ Aa(e, t));
	},
	unwrap() {
		return this.element;
	}
});
function z(e, t) {
	return /* @__PURE__ */ Ua(Gs, e, t);
}
var Ks = /*@__PURE__*/ w("ZodObject", (e, t) => {
	us(), Hr.init(e, t), F.init(e, t), e._zod.processJSONSchema = (t, n, r) => jo(e, t, n, r), it(e, "shape", (e) => e._zod.def.shape, !1);
}, {
	keyof() {
		return V(Object.keys(this._zod.def.shape));
	},
	catchall(e) {
		return this.clone(y(this._zod.def, { catchall: e }));
	},
	passthrough() {
		return this.clone(y(this._zod.def, { catchall: Hs() }));
	},
	loose() {
		return this.clone(y(this._zod.def, { catchall: Hs() }));
	},
	strict() {
		return this.clone(y(this._zod.def, { catchall: Ws() }));
	},
	strip() {
		return this.clone(y(this._zod.def, { catchall: void 0 }));
	},
	extend(e) {
		return Me(this, e);
	},
	safeExtend(e) {
		return Pe(this, e);
	},
	merge(e) {
		return Fe(this, e);
	},
	pick(e) {
		return ke(this, e);
	},
	omit(e) {
		return je(this, e);
	},
	partial(...e) {
		return Ie(sc, this, e[0]);
	},
	exactPartial(...e) {
		return Ie(lc, this, e[0], "exactPartial");
	},
	required(...e) {
		return Le(_c, this, e[0]);
	}
});
function B(e, t) {
	return new Ks({
		type: "object",
		shape: e,
		catchall: Ws(),
		...x(t)
	});
}
var qs = /*@__PURE__*/ w("ZodUnion", (e, t) => {
	Wr.init(e, t), F.init(e, t), e._zod.processJSONSchema = (t, n, r) => Mo(e, t, n, r), e.options = t.options;
});
function Js(e, t) {
	return new qs({
		type: "union",
		options: e,
		...x(t)
	});
}
var Ys = /*@__PURE__*/ w("ZodDiscriminatedUnion", (e, t) => {
	qs.init(e, t), Kr.init(e, t);
});
function Xs(e, t, n) {
	return new Ys({
		type: "union",
		options: t,
		discriminator: e,
		...x(n)
	});
}
var Zs = /*@__PURE__*/ w("ZodIntersection", (e, t) => {
	qr.init(e, t), F.init(e, t), e._zod.processJSONSchema = (t, n, r) => No(e, t, n, r);
});
function Qs(e, t) {
	return new Zs({
		type: "intersection",
		left: e,
		right: t
	});
}
var $s = /*@__PURE__*/ w("ZodTuple", (e, t) => {
	us(), Xr.init(e, t), F.init(e, t), e._zod.processJSONSchema = (t, n, r) => Po(e, t, n, r);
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
			items: e.items.map((e) => new sc({
				type: "optional",
				innerType: e
			}))
		});
	}
});
function ec(e, t, n) {
	let r = t instanceof O;
	return new $s({
		type: "tuple",
		items: e,
		rest: r ? t : null,
		...x(r ? n : t)
	});
}
var tc = /*@__PURE__*/ w("ZodRecord", (e, t) => {
	us(), ei.init(e, t), F.init(e, t), e._zod.processJSONSchema = (t, n, r) => Ro(e, t, n, r), e.keyType = t.keyType, e.valueType = t.valueType;
});
function nc(e, t, n) {
	return !t || !t._zod ? new tc({
		type: "record",
		keyType: I(),
		valueType: e,
		...x(t)
	}) : new tc({
		type: "record",
		keyType: e,
		valueType: t,
		...x(n)
	});
}
var rc = /*@__PURE__*/ w("ZodEnum", (e, t) => {
	ti.init(e, t), F.init(e, t), e._zod.processJSONSchema = (t, n, r) => To(e, t, n, r), e.enum = t.entries, e.options = [...e._zod.values];
	let n = new Set(Object.keys(t.entries));
	e.extract = (e, r) => {
		let i = {};
		for (let r of e) if (n.has(r)) i[r] = t.entries[r];
		else throw Error(`Key ${r} not found in enum`);
		return new rc({
			...t,
			checks: [],
			...x(r),
			entries: i
		});
	}, e.exclude = (e, r) => {
		let i = { ...t.entries };
		for (let t of e) if (n.has(t)) delete i[t];
		else throw Error(`Key ${t} not found in enum`);
		return new rc({
			...t,
			checks: [],
			...x(r),
			entries: i
		});
	};
});
function V(e, t) {
	return new rc({
		type: "enum",
		entries: Array.isArray(e) ? Object.fromEntries(e.map((e) => [e, e])) : e,
		...x(t)
	});
}
var ic = /*@__PURE__*/ w("ZodLiteral", (e, t) => {
	ni.init(e, t), F.init(e, t), e._zod.processJSONSchema = (t, n, r) => Eo(e, t, n, r), e.values = new Set(t.values), Object.defineProperty(e, "value", { get() {
		if (t.values.length > 1) throw Error("This schema contains multiple valid literal values. Use `.values` instead.");
		return t.values[0];
	} });
});
function H(e, t) {
	return new ic({
		type: "literal",
		values: Array.isArray(e) ? e : [e],
		...x(t)
	});
}
var ac = /*@__PURE__*/ w("ZodTransform", (e, t) => {
	us(), ri.init(e, t), F.init(e, t), e._zod.processJSONSchema = (t, n, r) => Oo(e, t, n, r), e._zod.parse = (n, r) => {
		if (r.direction === "backward") throw new ft(e.constructor.name);
		n.addIssue = (r) => {
			if (typeof r == "string") n.issues.push(Je(r, n.value, t));
			else {
				let t = r;
				t.fatal && (t.continue = !1), t.code ??= "custom", "input" in t || (t.input = n.value), t.inst ??= e, n.issues.push(Je(t));
			}
		};
		let i = t.transform(n.value, n);
		return i instanceof Promise ? i.then((e) => (n.value = e, n)) : (n.value = i, n);
	};
});
function oc(e) {
	return new ac({
		type: "transform",
		transform: e
	});
}
var sc = /*@__PURE__*/ w("ZodOptional", (e, t) => {
	ai.init(e, t), F.init(e, t), e._zod.processJSONSchema = (t, n, r) => Jo(e, t, n, r), e.unwrap = () => e._zod.def.innerType;
});
function cc(e) {
	return new sc({
		type: "optional",
		innerType: e
	});
}
var lc = /*@__PURE__*/ w("ZodExactOptional", (e, t) => {
	oi.init(e, t), F.init(e, t), e._zod.processJSONSchema = (t, n, r) => Jo(e, t, n, r), e.unwrap = () => e._zod.def.innerType;
});
function uc(e) {
	return new lc({
		type: "optional",
		innerType: e
	});
}
var dc = /*@__PURE__*/ w("ZodNullable", (e, t) => {
	si.init(e, t), F.init(e, t), e._zod.processJSONSchema = (t, n, r) => zo(e, t, n, r), e.unwrap = () => e._zod.def.innerType;
});
function fc(e) {
	return new dc({
		type: "nullable",
		innerType: e
	});
}
var pc = /*@__PURE__*/ w("ZodDefault", (e, t) => {
	ci.init(e, t), F.init(e, t), e._zod.processJSONSchema = (t, n, r) => Uo(e, t, n, r), e.unwrap = () => e._zod.def.innerType, e.removeDefault = e.unwrap;
});
function mc(e, t) {
	return new pc({
		type: "default",
		innerType: e,
		get defaultValue() {
			return typeof t == "function" ? t() : Se(t);
		}
	});
}
var hc = /*@__PURE__*/ w("ZodPrefault", (e, t) => {
	ui.init(e, t), F.init(e, t), e._zod.processJSONSchema = (t, n, r) => Wo(e, t, n, r), e.unwrap = () => e._zod.def.innerType;
});
function gc(e, t) {
	return new hc({
		type: "prefault",
		innerType: e,
		get defaultValue() {
			return typeof t == "function" ? t() : Se(t);
		}
	});
}
var _c = /*@__PURE__*/ w("ZodNonOptional", (e, t) => {
	di.init(e, t), F.init(e, t), e._zod.processJSONSchema = (t, n, r) => Bo(e, t, n, r), e.unwrap = () => e._zod.def.innerType;
});
function vc(e, t) {
	return new _c({
		type: "nonoptional",
		innerType: e,
		...x(t)
	});
}
var yc = /*@__PURE__*/ w("ZodCatch", (e, t) => {
	mi.init(e, t), F.init(e, t), e._zod.processJSONSchema = (t, n, r) => Go(e, t, n, r), e.unwrap = () => e._zod.def.innerType, e.removeCatch = e.unwrap;
});
function bc(e, t) {
	return new yc({
		type: "catch",
		innerType: e,
		catchValue: typeof t == "function" ? t : ot(t)
	});
}
var xc = /*@__PURE__*/ w("ZodPipe", (e, t) => {
	hi.init(e, t), F.init(e, t), e._zod.processJSONSchema = (t, n, r) => Ko(e, t, n, r), e.in = t.in, e.out = t.out;
});
function Sc(e, t) {
	return new xc({
		type: "pipe",
		in: e,
		out: t
	});
}
var Cc = /*@__PURE__*/ w("ZodReadonly", (e, t) => {
	_i.init(e, t), F.init(e, t), e._zod.processJSONSchema = (t, n, r) => qo(e, t, n, r), e.unwrap = () => e._zod.def.innerType;
});
function wc(e) {
	return new Cc({
		type: "readonly",
		innerType: e
	});
}
var Tc = /*@__PURE__*/ w("ZodCustom", (e, t) => {
	yi.init(e, t), F.init(e, t), e._zod.processJSONSchema = (t, n, r) => Do(e, t, n, r);
});
function Ec(e, t = {}) {
	return /* @__PURE__ */ Wa(Tc, e, t);
}
function Dc(e, t) {
	return /* @__PURE__ */ Ga(e, t);
}
// src/zod-setup.ts
E({ jitless: !0 });
// package.json
var Oc = "0.1.4", kc = (e) => ({
	ok: !1,
	problems: [`file: ${e}`]
});
function Ac(e) {
	if (e.length > 262144) return kc("larger than 256 KB");
	let t;
	try {
		t = new TextDecoder("utf-8", {
			fatal: !0,
			ignoreBOM: !0
		}).decode(e);
	} catch {
		return kc("not valid UTF-8 text");
	}
	let n;
	try {
		n = JSON.parse(t);
	} catch (e) {
		return kc(`not valid JSON (${e.message})`);
	}
	let r;
	try {
		r = jc(t);
	} catch {
		return kc("nested more than 32 levels deep");
	}
	return r === null ? Nc(n) ? kc("contains invalid Unicode (a lone surrogate)") : {
		ok: !0,
		json: n
	} : kc(`the key "${r}" appears twice in one object`);
}
function jc(e) {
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
var Mc = /[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/;
function Nc(e) {
	return typeof e == "string" ? Mc.test(e) : Array.isArray(e) ? e.some(Nc) : e && typeof e == "object" ? Object.entries(e).some(([e, t]) => Mc.test(e) || Nc(t)) : !1;
}
// src/schema/text.ts
var Pc = /[\u007f-\u009f\u00ad\u034f\u061c\u115f-\u1160\u17b4-\u17b5\u180e\u200b-\u200f\u2028-\u202e\u2060-\u206f\u2800\u3164\ufeff\uffa0\ufff9-\ufffb]|[\u{e0000}-\u{e007f}]/u, U = (e) => !Pc.test(e);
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
]), Fc = "no hidden or right-to-left control characters", Ic = (e) => I().max(e).regex(/^[^\u0000-\u001f]*$/, "no control characters").refine(U, Fc), Lc = I().min(1).max(40).regex(/^[^\u0000-\u001f ]([^\u0000-\u001f]*[^\u0000-\u001f ])?$/, "1 to 40 characters, no control characters, no space at either end").refine(U, Fc), Rc = I().regex(/^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/, "a date like 2027-06-30").refine((e) => {
	let [t, n, r] = e.split("-").map(Number), i = new Date(Date.UTC(t, n - 1, r));
	return i.getUTCMonth() === n - 1 && i.getUTCDate() === r;
}, "a date that exists on the calendar"), zc = I().max(40).regex(/^[A-Za-z][A-Za-z_]*(\/[A-Za-z0-9_+-]+){0,2}$/, "a time zone like Asia/Tokyo"), Bc = V([
	"frame",
	"round",
	"sticker"
]), Vc = Xs("kind", [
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
		label: Lc,
		date: Rc
	}),
	B({
		kind: H("note"),
		look: W,
		text: Ic(200)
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
		zones: z(zc).min(1).max(4)
	}),
	B({
		kind: H("launch"),
		look: W
	}),
	B({
		kind: H("picture"),
		look: W,
		asset: I().max(40).regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "lowercase words joined by dashes"),
		shape: Bc,
		tilt: Ls().int().min(-20).max(20).optional()
	})
]), Hc = V(["classic", "pop"]);
function Uc(e, t, n, r) {
	return B({
		...e,
		type: H("widget"),
		style: B({
			background: t,
			text: t,
			accent: t,
			radius: n,
			font: r,
			face: Hc.optional()
		}),
		props: Vc
	});
}
var Wc = {
	background: "color",
	text: "color",
	accent: "color",
	radius: "radius",
	font: "typography"
}, Gc = I().regex(/^#[0-9a-f]{6}$/i, "a colour like #5fe3cf"), Kc = I().min(1).max(40).regex(/^[^\u0000-\u001f ]([^\u0000-\u001f]*[^\u0000-\u001f ])?$/, "1 to 40 characters, no control characters, no space at either end"), G = I().max(40).regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "lowercase words joined by dashes"), qc = I().regex(/^\d+\.\d+\.\d+$/, "a version like 1.0.0"), K = (e, t) => zs().min(e).max(t), Jc = (e) => !/^(con|prn|aux|nul|com[1-9\u00b9\u00b2\u00b3]|lpt[1-9\u00b9\u00b2\u00b3]|conin\$|conout\$)$/i.test(e.split(".")[0].trimEnd()), Yc = (e, t) => I().max(80).regex(RegExp(`^[a-z0-9][a-z0-9._-]*\\.(${e})$`, "i"), `a file name like ${t}`).refine(Jc, "a reserved Windows name"), Xc = Yc("jpe?g|png|webp", "midnight-city.jpg"), Zc = /^\{([a-z]+)\.([a-z0-9]+(?:-[a-z0-9]+)*)\}$/, Qc = Zc.source.slice(1, -1), q = I().regex(RegExp(`^(#[0-9a-fA-F]{6}|${Qc})$`), "a colour like #5fe3cf, or a token link like {color.accent}"), J = Js([K(0, 48), I().regex(Zc, "a token link like {radius.md}")]), $c = V([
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
	"bebas"
]), el = [
	"display",
	"handwritten",
	"condensed",
	"modern",
	"geometric"
], tl = [
	"inter",
	"poppins",
	"montserrat",
	"dmsans",
	"jetbrains",
	"bebas"
], nl = Js([$c, I().regex(Zc, "a token link like {typography.ui}")]), rl = V([
	"cover",
	"contain",
	"center",
	"tile"
]), il = V([
	"top-left",
	"top-center",
	"top-right",
	"center-left",
	"center",
	"center-right",
	"bottom-left",
	"bottom-center",
	"bottom-right"
]), al = V(["above-windows", "desktop"]), ol = Js([K(1, 1e4), H("auto")]), sl = B({
	anchor: il,
	x: K(-1e4, 1e4),
	y: K(-1e4, 1e4),
	width: ol,
	height: ol
}), cl = (e) => U(e) && e.split("\\").slice(1).filter(Boolean).every((e) => Jc(e) && !/[ .]$/.test(e)), ll = I().max(260).regex(/^[a-z]:\\[^<>"|?*:\u0000-\u001f]+\.(exe|lnk)$/i, "a full path to an .exe or .lnk file").refine(cl, "a path with no device names (like nul or com1), no name ending in a space or dot, and no hidden characters"), ul = I().max(260).regex(/^\/[^\u0000-\u001f\u007f]*[^/\u0000-\u001f\u007f]\.app$/i, "a full path to an .app, like /Applications/Notes.app").refine((e) => U(e) && !e.split("/").some((e) => e === "..") && !e.split("/").slice(0, -1).some((e) => /\.app$/i.test(e)), "a path with no .. , no .app folder inside another and no hidden characters"), dl = B({
	name: Kc.refine(U, "a name with no hidden characters"),
	path: I().max(260).superRefine((e, t) => {
		let n = (e.startsWith("/") ? ul : ll).safeParse(e);
		if (!n.success) for (let e of n.error.issues) t.addIssue({
			code: "custom",
			message: e.message
		});
	})
}), Y = {
	id: G,
	display: G,
	layer: al,
	frame: sl
}, fl = B({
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
		pinned: z(dl).max(24),
		magnify: K(110, 200).optional()
	})
}), pl = B({
	...Y,
	type: H("clock"),
	style: B({
		color: q,
		font: nl
	}),
	props: B({
		hour12: R(),
		showDate: R(),
		face: V([
			"digital",
			"stacked",
			"analog",
			"ring"
		]).optional()
	})
}), ml = B({
	background: q,
	accent: q,
	radius: J
}), hl = V([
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
]), gl = V([
	"start",
	"search",
	"apps",
	"tray",
	"clock"
]), _l = B({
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
		items: z(gl).max(5).refine((e) => new Set(e).size === e.length, "each item once").optional(),
		trayIcons: z(hl).max(10).refine((e) => new Set(e).size === e.length, "each icon once").optional()
	})
}), vl = V([
	"alt+space",
	"ctrl+space",
	"ctrl+alt+space",
	"win+shift+space"
]), yl = B({
	...Y,
	type: H("launcher"),
	style: B({
		background: q,
		accent: q,
		radius: J,
		font: nl
	}),
	props: B({
		hotkey: vl,
		width: K(480, 900),
		results: K(4, 12),
		webSearch: R()
	})
}), bl = B({
	...Y,
	type: H("start"),
	style: ml,
	props: B({
		columns: K(3, 8),
		showRecent: R(),
		pinned: z(dl).max(48)
	})
}), xl = [
	"notifications",
	"language",
	"power"
], Sl = B({
	...Y,
	type: H("tray"),
	style: ml,
	props: B({
		toggles: z(hl).max(10).refine((e) => new Set(e).size === e.length, "each toggle once"),
		showMedia: R()
	})
}), Cl = [
	"taskbar",
	"launcher",
	"start",
	"tray"
], wl = Uc(Y, q, J, nl), Tl = B({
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
}), El = V([
	"overview",
	"media",
	"performance",
	"workspaces"
]), Dl = V(["win+shift+d", "ctrl+alt+shift+d"]), Ol = B({
	...Y,
	type: H("dashboard"),
	style: B({
		background: q,
		accent: q,
		text: q,
		radius: J,
		font: nl
	}),
	props: B({
		edge: V([
			"top",
			"left",
			"right"
		]),
		tabs: z(El).min(1).max(4).refine((e) => new Set(e).size === e.length, "each tab once"),
		hotkey: Dl
	})
}), kl = ["rail", "dashboard"], Al = B({
	...Y,
	type: H("notifications"),
	style: B({
		background: q,
		accent: q,
		text: q,
		radius: J
	}),
	props: B({ showCalendar: R() })
}), jl = [
	"media",
	"volume",
	"battery"
], Ml = B({
	...Y,
	type: H("island"),
	style: B({
		background: q,
		accent: q,
		text: q
	}),
	props: B({
		shows: z(V(jl)).min(1).max(3).refine((e) => new Set(e).size === e.length, "each one once"),
		expandOnHover: R()
	})
}), Nl = ["notifications", "island"], Pl = Xs("type", [
	fl,
	pl,
	_l,
	yl,
	bl,
	Sl,
	wl,
	Tl,
	Ol,
	Al,
	Ml
]), Fl = {
	background: "color",
	accent: "color",
	radius: "radius"
}, Il = {
	dock: { ...Fl },
	clock: {
		color: "color",
		font: "typography"
	},
	taskbar: {
		...Fl,
		text: "color"
	},
	launcher: {
		...Fl,
		font: "typography"
	},
	start: { ...Fl },
	tray: { ...Fl },
	widget: { ...Wc },
	rail: {
		...Fl,
		text: "color"
	},
	dashboard: {
		...Fl,
		text: "color",
		font: "typography"
	},
	notifications: {
		...Fl,
		text: "color"
	},
	island: {
		background: "color",
		accent: "color",
		text: "color"
	}
}, Ll = B({
	id: V([
		"side",
		"main-notes",
		"stack",
		"three",
		"wide-centre",
		"grid",
		"focus"
	]),
	gap: Js([
		H(0),
		H(8),
		H(16)
	])
}), Rl = B({
	border: q,
	corners: V([
		"default",
		"round",
		"small",
		"square"
	])
}), zl = B(Object.fromEntries([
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
].map((e) => [e, G.optional()]))), Bl = B(Object.fromEntries([
	"click",
	"open",
	"close",
	"notify"
].map((e) => [e, G.optional()]))), Vl = B({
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
}), Hl = /\.(appinstaller|application|appref-ms|appx|appxbundle|bat|chm|cmd|com|cpl|diagcab|dll|exe|gadget|hta|inf|iso|jar|jnlp|js|jse|library-ms|lnk|msc|msi|msix|msixbundle|msp|pif|ps1|psc1|psm1|reg|scf|scr|sct|search-ms|settingcontent-ms|theme|themepack|url|vbe|vbs|vhd|vhdx|ws|wsc|wsf|wsh|xll)$/i, Ul = (e) => I().max(e).regex(/^https:\/\/[a-z0-9-]+(\.[a-z0-9-]+)*(:\d{1,5})?(\/[^\s"<>\\^`{|}\u0000-\u001f]*)?$/i, "an https:// web address").refine(U, "an address with no hidden characters"), Wl = Xs("kind", [
	B({
		kind: H("app"),
		value: ll
	}),
	B({
		kind: H("folder"),
		value: I().max(260).regex(/^[a-z]:\\([^<>"|?*:\u0000-\u001f]*[^<>"|?*:\u0000-\u001f .])?$/i, "a full path to a folder, like C:\\Users").refine((e) => !Hl.test(e.replace(/\\+$/, "")), "a folder, not a file Windows would run").refine(cl, "a path with no device names (like nul or com1), no name ending in a space or dot, and no hidden characters")
	}),
	B({
		kind: H("link"),
		value: Ul(2e3)
	}),
	B({
		kind: H("page"),
		value: G
	})
]), Gl = V([
	"ctrl+alt+shift+1",
	"ctrl+alt+shift+2",
	"ctrl+alt+shift+3",
	"ctrl+alt+shift+4",
	"ctrl+alt+shift+5",
	"ctrl+alt+shift+6",
	"ctrl+alt+shift+7",
	"ctrl+alt+shift+8",
	"ctrl+alt+shift+9"
]), Kl = B({
	id: G,
	label: Kc.refine(U, "a name with no hidden characters"),
	target: Wl,
	icon: G.optional(),
	hotkey: Gl.optional(),
	col: K(0, 31),
	row: K(0, 31),
	enabled: R()
}), ql = B({
	thickness: K(2, 24),
	color: q,
	radius: J
}), Jl = B({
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
}), Yl = V(["light", "dark"]), Xl = B({
	appearance: B({
		windows: Yl,
		apps: Yl
	}).optional(),
	accent: q.optional(),
	lockScreen: G.optional()
}).refine((e) => Object.values(e).some((e) => e !== void 0), "set at least one of appearance, accent or lockScreen, or leave system out"), Zl = B({
	creator: Kc.refine(U, "a name with no hidden characters").optional(),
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
	source: Ul(300).optional()
}).refine((e) => Object.values(e).some((e) => e !== void 0), "give at least one of creator, licence or source, or leave credit out"), Ql = I().regex(/^[0-9a-f]{64}$/, "64 lowercase hex characters"), $l = Xs("kind", [
	B({
		id: G,
		kind: H("image"),
		file: Xc,
		sha256: Ql,
		bytes: K(1, 5e7),
		credit: Zl.optional()
	}),
	B({
		id: G,
		kind: H("cursor"),
		file: Yc("cur|ani", "arrow.cur"),
		sha256: Ql,
		bytes: K(1, 1e6),
		credit: Zl.optional()
	}),
	B({
		id: G,
		kind: H("sound"),
		file: Yc("wav", "click.wav"),
		sha256: Ql,
		bytes: K(1, 2e6),
		credit: Zl.optional()
	}),
	B({
		id: G,
		kind: H("icon"),
		file: Yc("png|webp|ico", "folder.png"),
		sha256: Ql,
		bytes: K(1, 512e3),
		credit: Zl.optional()
	})
]), eu = (e) => nc(I().max(32).regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "token names are lowercase words joined by dashes"), e).refine((e) => Object.keys(e).length <= 64, "at most 64 tokens in a group"), tu = B({
	format: H("crackedui.theme"),
	schemaVersion: Js([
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
		name: Kc,
		version: qc,
		author: Kc.optional(),
		description: I().max(280).regex(/^[^\u0000-\u001f]*$/, "no control characters").optional(),
		remixOf: B({
			id: I().regex(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/, "a published theme's id"),
			name: Kc
		}).optional()
	}),
	compatibility: B({
		minimumAppVersion: qc,
		minimumRuntimeVersion: qc,
		platforms: z(V(["windows", "macos"])).min(1).refine((e) => new Set(e).size === e.length, "each platform once")
	}),
	designTokens: B({
		color: eu(Gc),
		typography: eu($c),
		radius: eu(K(0, 48))
	}),
	assets: z($l).max(64),
	displays: z(B({
		id: G,
		match: H("primary"),
		wallpaper: B({
			asset: G,
			fit: rl
		})
	})).length(1, "exactly one display for now"),
	components: z(Pl).max(32),
	windows: Rl.optional(),
	cursor: zl.optional(),
	sounds: Bl.optional(),
	desktop: Vl.optional(),
	shortcuts: z(Kl).max(48).optional(),
	edge: ql.optional(),
	motion: Jl.optional(),
	layout: Ll.optional(),
	system: Xl.optional()
});
Object.keys(tu.shape);
var nu = (e) => e.components.some((e) => Cl.includes(e.type)) || e.assets.some((e) => e.kind !== "image") || !!(e.windows || e.cursor || e.sounds), ru = (e) => !!(e.desktop || e.shortcuts) || e.assets.some((e) => e.kind === "icon") || e.components.some((e) => e.type === "widget" || e.type === "tray" && e.props.toggles.some((e) => xl.includes(e)) || e.type === "taskbar" && e.props.look === "pills" || "font" in e.style && el.includes(e.style.font)) || Object.values(e.designTokens?.typography ?? {}).some((e) => el.includes(e)), iu = (e) => !!(e.edge || e.motion) || e.components.some((e) => kl.includes(e.type) || e.type === "taskbar" && (e.props.items !== void 0 || e.props.trayIcons !== void 0)), au = (e) => !!e.compatibility?.platforms.includes("macos"), ou = (e) => !!e.layout || e.components.some((e) => Nl.includes(e.type) || e.type === "clock" && e.props.face !== void 0 || e.type === "dock" && e.props.magnify !== void 0), su = (e) => !!e.system, cu = (e) => !!e.metadata.remixOf || e.assets.some((e) => e.credit), lu = (e) => e.components.some((e) => "font" in e.style && tl.includes(e.style.font) || e.type === "widget" && e.style.face !== void 0) || Object.values(e.designTokens?.typography ?? {}).some((e) => tl.includes(e)), uu = (e) => e.components.some((e) => e.type === "widget" && e.props.kind === "picture"), du = (e, t) => Object.prototype.hasOwnProperty.call(e, t);
function fu(e, t) {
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
	}), e.schemaVersion === 1 && nu(e) && n(["schemaVersion"], "this theme uses theme format 2 parts, so schemaVersion must be 2"), e.schemaVersion < 3 && ru(e) && n(["schemaVersion"], "this theme uses theme format 3 parts, so schemaVersion must be 3"), e.schemaVersion < 4 && iu(e) && n(["schemaVersion"], "this theme uses theme format 4 parts, so schemaVersion must be 4"), e.schemaVersion < 5 && au(e) && n(["schemaVersion"], "this theme lists macos, a theme format 5 platform, so schemaVersion must be 5"), e.schemaVersion < 6 && ou(e) && n(["schemaVersion"], "this theme uses theme format 6 parts, so schemaVersion must be 6"), e.schemaVersion < 7 && su(e) && n(["schemaVersion"], "this theme sets Windows' own look, a theme format 7 part, so schemaVersion must be 7"), e.schemaVersion < 8 && cu(e) && n(["schemaVersion"], "this theme uses credit or remixOf, theme format 8 parts, so schemaVersion must be 8"), e.schemaVersion < 9 && lu(e) && n(["schemaVersion"], "this theme uses a theme format 9 font or widget face, so schemaVersion must be 9"), e.schemaVersion < 10 && uu(e) && n(["schemaVersion"], "this theme shows a picture in a widget, a theme format 10 part, so schemaVersion must be 10"), e.components.forEach((e, t) => {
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
		...Cl,
		...kl,
		...Nl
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
		let i = r === void 0 ? null : Zc.exec(r);
		i && i[1] !== "color" ? n(t, `links to ${r}, but ${t[t.length - 1]} needs a color token`) : i && !du(e.designTokens.color, i[2]) && n(t, `there's no token called ${r}`);
	};
	c(["windows", "border"], e.windows?.border), c(["desktop", "label"], e.desktop?.label), c(["desktop", "tint"], e.desktop?.tint), c(["edge", "color"], e.edge?.color), c(["system", "accent"], e.system?.accent);
	let l = e.system?.lockScreen, u = l === void 0 ? null : o(l) ?? "missing";
	u === "missing" ? n(["system", "lockScreen"], `no asset called "${l}"`) : u && u !== "image" && n(["system", "lockScreen"], `"${l}" is a ${u}, not a picture`);
	let d = typeof e.edge?.radius == "string" ? Zc.exec(e.edge.radius) : null;
	d && d[1] !== "radius" ? n(["edge", "radius"], `links to ${e.edge.radius}, but radius needs a radius token`) : d && !du(e.designTokens.radius, d[2]) && n(["edge", "radius"], `there's no token called ${e.edge.radius}`);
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
			let o = typeof a == "string" ? Zc.exec(a) : null;
			if (!o) continue;
			let s = Il[t.type][i];
			o[1] === s ? du(e.designTokens[s], o[2]) || n([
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
var pu = tu.superRefine(fu), mu = (e, t) => {
	let [n, r] = [e, t].map((e) => e.split(".").map(Number));
	for (let e = 0; e < 3; e++) if (n[e] !== r[e]) return n[e] > r[e];
	return !1;
};
function hu(e) {
	if (!e || typeof e != "object" || Array.isArray(e)) return "file: not a theme (expected a JSON object)";
	let t = e;
	if (t.format !== "crackedui.theme") return "format: not a QloudUI theme (expected \"crackedui.theme\")";
	if (typeof t.schemaVersion == "number" && t.schemaVersion > 10) return `schemaVersion: made for a newer QloudUI (theme format ${t.schemaVersion}). Update QloudUI to open it.`;
	let n = t.compatibility && typeof t.compatibility == "object" ? t.compatibility.minimumAppVersion : void 0;
	return typeof n == "string" && /^\d+\.\d+\.\d+$/.test(n) && mu(n, "0.1.4") ? `compatibility.minimumAppVersion: needs QloudUI ${n} or newer (this is ${Oc})` : null;
}
function gu(e) {
	let t = hu(e);
	if (t) return {
		ok: !1,
		problems: [t]
	};
	let n = pu.safeParse(e);
	return n.success ? {
		ok: !0,
		theme: n.data
	} : {
		ok: !1,
		problems: n.error.issues.map((e) => `${e.path.join(".") || "file"}: ${e.message}`)
	};
}
var _u = Object.values(/* @__PURE__ */ Object.assign({
	"../../resources/default-themes/arena.json": e,
	"../../resources/default-themes/catppuccin-mocha.json": t,
	"../../resources/default-themes/cloud-nine.json": n,
	"../../resources/default-themes/cumulus.json": r,
	"../../resources/default-themes/ink-paper.json": i,
	"../../resources/default-themes/lofi-room.json": a,
	"../../resources/default-themes/midnight-city.json": o,
	"../../resources/default-themes/study-os.json": s
})).map((e) => pu.parse(e));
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
	"../../resources/premium-themes/pixel-night.json": te,
	"../../resources/premium-themes/proto-edge.json": ne
})).map((e) => pu.parse(e));
// src/import-words.ts
var vu = 40, X = "Nothing in it was run.", yu = {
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
function bu(e) {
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
	let i = [...new Set(e.map((e) => yu[e.split(/[.:]/)[0]] ?? yu.file))], a = i.length > 1 ? `${i.slice(0, -1).join(", ")} and ${i[i.length - 1]}` : i[0], o = /^([^:\s]+): /.exec(t)?.[1];
	return `It has settings this app can't read, in ${a}${o && o !== "file" ? `, starting with ${o}` : ""}, so it can't be opened. ${X}`;
}
function xu(e) {
	let t = e.slice(0, vu);
	return /[\uD800-\uDBFF]$/.test(t) && (t = t.slice(0, -1)), t.trimEnd();
}
function Su(e) {
	if (!e.length) return {
		ok: !1,
		say: `It's empty. ${X}`
	};
	if (e[0] === 239 && e[1] === 187 && e[2] === 191) return {
		ok: !1,
		say: `It starts with a hidden mark some editors add (a byte-order mark), which a theme file can't have. Save it as UTF-8 without one. ${X}`
	};
	let t = Ac(e);
	if (!t.ok) return {
		ok: !1,
		say: bu(t.problems)
	};
	let n = [], r = t.json?.metadata;
	r && typeof r.name == "string" && r.name.length > vu && (r.name = xu(r.name), n.push(`Its name was longer than ${vu} characters, so it's kept as "${r.name}".`));
	let i = gu(t.json);
	return i.ok ? {
		ok: !0,
		theme: i.theme,
		notes: n
	} : {
		ok: !1,
		say: bu(i.problems)
	};
}
// src/open-bundle.ts
var Cu = 5e7, wu = {
	cursor: 1e6,
	sound: 2e6,
	icon: 512e3
}, Tu = "setup.json", Eu = _u.map((e) => ({
	name: e.metadata.name,
	asset: e.assets.find((t) => t.id === e.displays[0].wallpaper.asset)
})), Du = 64e6, Ou = 66, ku = /^[a-z0-9-]+\.[a-z0-9]+$/, Au = (e) => e.kind === "image" ? Cu : wu[e.kind], ju = new Set(Eu.map((e) => e.asset.sha256)), Mu = (e) => e.assets.filter((e) => !ju.has(e.sha256)), Nu = Uint32Array.from({ length: 256 }, (e, t) => {
	let n = t;
	for (let e = 0; e < 8; e++) n = n & 1 ? 0xedb88320 ^ n >>> 1 : n >>> 1;
	return n >>> 0;
});
function Pu(e) {
	let t = 0xffffffff;
	for (let n = 0; n < e.length; n++) t = Nu[(t ^ e[n]) & 255] ^ t >>> 8;
	return (t ^ 0xffffffff) >>> 0;
}
var Fu = 33;
function Iu(e) {
	let t = new TextEncoder(), n = [], r = [], i = 0;
	for (let a of e) {
		let e = t.encode(a.name), o = Pu(a.data), s = new Uint8Array(30 + e.length), c = new DataView(s.buffer);
		c.setUint32(0, 67324752, !0), c.setUint16(4, 20, !0), c.setUint16(12, Fu, !0), c.setUint32(14, o, !0), c.setUint32(18, a.data.length, !0), c.setUint32(22, a.data.length, !0), c.setUint16(26, e.length, !0), s.set(e, 30);
		let l = new Uint8Array(46 + e.length), u = new DataView(l.buffer);
		u.setUint32(0, 33639248, !0), u.setUint16(4, 20, !0), u.setUint16(6, 20, !0), u.setUint16(14, Fu, !0), u.setUint32(16, o, !0), u.setUint32(20, a.data.length, !0), u.setUint32(24, a.data.length, !0), u.setUint16(28, e.length, !0), u.setUint32(42, i, !0), l.set(e, 46), n.push(s, a.data), r.push(l), i += s.length + a.data.length;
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
function Lu(e) {
	let t = new DataView(e.buffer, e.byteOffset, e.byteLength), n = -1;
	for (let r = e.length - 22; r >= Math.max(0, e.length - 22 - 65535); r--) if (t.getUint32(r, !0) === 0x6054b50) {
		n = r;
		break;
	}
	if (n < 0) return "damaged";
	let r = t.getUint16(n + 10, !0), i = t.getUint32(n + 12, !0), a = t.getUint32(n + 16, !0);
	if (r > Ou) return `has ${r} files inside. A theme carries at most 64`;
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
		if (!ku.test(g)) return `has a file named "${[...g].slice(0, 60).join("")}" inside. A theme's files have plain names and no folders`;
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
async function Ru(e) {
	if (e.method === 0) return e.data.length === e.size && Pu(e.data) === e.crc ? e.data : null;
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
	return Pu(a) === e.crc ? a : null;
}
var zu = (e) => [...new Uint8Array(e)].map((e) => e.toString(16).padStart(2, "0")).join(""), Bu = (e) => e >= 1e6 ? `${(e / 1e6).toFixed(1).replace(/\.0$/, "")} MB` : `${Math.max(1, Math.round(e / 1e3))} KB`;
async function Vu(e, t, n) {
	if (e.length > 64e6) return {
		ok: !1,
		say: `is ${Bu(e.length)}. A theme with its files can be up to ${Bu(Du)}`
	};
	let r = Lu(e);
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
		say: `would unpack to ${Bu(i)}. A theme with its files can be up to ${Bu(a)}`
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
	let s = await Ru(o);
	if (!s) return {
		ok: !1,
		say: "has a damaged theme.json"
	};
	let c = Su(s);
	if (!c.ok) return {
		ok: !1,
		say: `has a theme inside with a problem. ${c.say.replace(/\.$/, "")}`
	};
	let l = new Map(Mu(c.theme).map((e) => [e.file, e])), u = [], d;
	for (let e of r) {
		if (e === o) continue;
		if (t && e.name === "setup.json") {
			let n = e.size <= 5e6 ? await Ru(e) : null, r = n && t(n);
			if (!r) return {
				ok: !1,
				say: `has a damaged ${Tu} inside`
			};
			d = r;
			continue;
		}
		let n = l.get(e.name);
		if (!n) return {
			ok: !1,
			say: `has ${e.name} inside, which the theme doesn't use`
		};
		if (e.size > Au(n)) return {
			ok: !1,
			say: `has ${e.name} inside at ${Bu(e.size)}. ${{
				image: "Pictures",
				cursor: "Cursors",
				sound: "Sounds",
				icon: "Icons"
			}[n.kind]} can be up to ${Bu(Au(n))}`
		};
		let r = await Ru(e), i = {
			ok: !1,
			say: `has ${e.name} inside, which was changed after the theme was made, so nothing was added`
		};
		if (!r || r.length !== n.bytes) return r ? i : {
			ok: !1,
			say: `has a damaged ${e.name} inside`
		};
		if (zu(await crypto.subtle.digest("SHA-256", r)) !== n.sha256) return i;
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
var Hu = {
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
function Uu(e) {
	let t = /* @__PURE__ */ new Set(["wallpaper", ...e.components.map((e) => e.type)]);
	return e.windows && t.add("windows"), e.cursor && Object.values(e.cursor).some(Boolean) && t.add("cursor"), e.sounds && Object.values(e.sounds).some(Boolean) && t.add("sounds"), e.desktop && t.add("desktop"), e.edge && t.add("edge"), e.motion && t.add("motion"), e.layout && t.add("layout"), e.system && t.add("system"), e.shortcuts?.length && t.add("shortcuts"), Object.keys(Hu).filter((e) => t.has(e));
}
var Wu = (e) => ({
	parts: Uu(e),
	platforms: e.compatibility.platforms,
	version: /^(\d{1,5}\.){2}\d{1,5}$/.test(e.metadata.version) ? e.metadata.version : null,
	format: e.schemaVersion
}), Gu = {
	IHDR: 13,
	PLTE: 768,
	tRNS: 256,
	gAMA: 4,
	cHRM: 32,
	sRGB: 1,
	sBIT: 4,
	cICP: 4
}, Ku = {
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
}, qu = [
	219,
	192,
	193,
	194,
	196,
	218,
	221
], Ju = 2e4;
function Yu(e) {
	let t = new DataView(e.buffer, e.byteOffset, e.byteLength), n = (t, n) => String.fromCharCode(...e.subarray(t, t + n)), r = [], i = /* @__PURE__ */ new Set(), a = (e, t, n) => n <= (e[t] ?? -1) && !i.has(t) && !!i.add(t), o = 0;
	try {
		if (e[0] === 255 && e[1] === 216 && e[2] === 255) for (let e = 2;;) {
			if (t.getUint8(e) !== 255 || ++o > Ju) return null;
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
			if (qu.includes(s) || s === 224 && n(e + 4, 5) === "JFIF\0" && a({ JFIF: 18 }, "JFIF", c) || s === 238 && n(e + 4, 5) === "Adobe" && a({ Adobe: 16 }, "Adobe", c) || r.push([e, e + c]), s === 218 && c !== 8 + 2 * t.getUint8(e + 4)) return null;
			if (e += c, s === 218) for (i.add("scan"); t.getUint8(e) !== 255 || t.getUint8(e + 1) === 0 || t.getUint8(e + 1) >= 208 && t.getUint8(e + 1) <= 215;) e++;
		}
		if (n(0, 8) === "PNG\r\n\n") {
			if (n(12, 4) !== "IHDR" || t.getUint32(8) !== 13) return null;
			for (let s = 8;;) {
				let c = t.getUint32(s), l = n(s + 4, 4), u = s;
				if (++o > Ju) return null;
				if (s += 12 + c, t.getUint8(s - 1), l === "IEND") return i.has("IDAT") && c === 0 ? {
					is: "png",
					end: s,
					extra: r
				} : null;
				if (l === "IDAT") {
					if (!i.has(l) && ((e[u + 8] & 15) != 8 || t.getUint16(u + 8) % 31)) return null;
					i.add(l);
				} else a(Gu, l, c) || r.push([u, s]);
			}
		}
		if (n(0, 4) === "RIFF") {
			let s = Ku[n(8, 4)], c = t.getUint32(4, !0), l = 8 + c + (c % 2 && e.length > 8 + c ? 1 : 0);
			if (!s || l > e.length) return null;
			for (let i = 12; i < 8 + c;) {
				let c = n(i, 4), u = t.getUint32(i + 4, !0), d = Math.min(i + 8 + u + u % 2, l);
				if (i + 8 + u > l || ++o > Ju) return null;
				if (c === "LIST" && n(i + 8, 4) !== "fram" || !a(s.most, c, u)) r.push([i, d]), i = d;
				else {
					if (c === "LIST") for (let r = i + 12; r < i + 8 + u;) {
						let a = t.getUint32(r + 4, !0), o = n(r, 4) === "icon" && r + 8 + a <= i + 8 + u ? Yu(e.subarray(r + 8, r + 8 + a)) : null;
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
					let t = Yu(e.subarray(r, i));
					if (!t || t.end !== a || t.extra.length) return null;
				} else if (t.getUint32(r, !0) !== 40 || a < Xu(t, r)) return null;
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
function Xu(e, t) {
	let n = e.getInt32(t + 4, !0), r = Math.abs(e.getInt32(t + 8, !0)) / 2, i = e.getUint16(t + 14, !0);
	return n > 0 && r >= 1 && i > 0 ? 40 + Math.ceil(n * i / 32) * 4 * r : 1e400;
}
var Zu = 5242880, Qu = I().max(40).regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "lowercase words joined by dashes"), $u = I().regex(/^\d+\.\d+\.\d+$/, "a version like 1.0.0"), Z = (e, t) => zs().min(e).max(t), ed = "no hidden or right-to-left control characters", td = (e) => I().min(1).max(e).regex(/^[^\u0000-\u001f]*$/, "no control characters").refine(U, ed).refine((e) => !/:\/\/|\\|\.\.\//.test(e), "no web addresses or paths"), nd = I().regex(/^[0-9a-f]{64}$/, "64 lowercase hex characters"), rd = (e) => {
	let [t, n, r] = e.split("-").map(Number), i = new Date(Date.UTC(t, n - 1, r));
	return i.getUTCMonth() === n - 1 && i.getUTCDate() === r;
}, id = V([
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
]), ad = [
	"cpu",
	"memory",
	"network",
	"battery",
	"volume",
	"disk"
], od = V([
	"time",
	"date",
	"media",
	"weather",
	"calendar",
	"countdown",
	...ad
]), sd = V(ad), cd = Js([V([
	"accent",
	"text",
	"surface",
	"muted"
]), I().regex(/^#[0-9a-f]{6}$/i, "a colour like #5fe3cf")]), ld = [
	"dot",
	"bolt",
	"wave",
	"star",
	"chevron"
], ud = [
	"grain",
	"lines",
	"dots",
	"glow",
	"stripes",
	"grid",
	"rings",
	"waves",
	"checks"
], dd = [
	"circle",
	"square",
	"diamond",
	"triangle",
	"cross",
	"ring"
], Q = {
	at: ec([
		Z(0, 2e3),
		Z(0, 2e3),
		Z(1, 2e3),
		Z(1, 2e3)
	]),
	color: cd.optional(),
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
}, fd = Xs("block", [
	B({
		block: H("text"),
		...Q,
		reading: od.optional(),
		text: td(24).optional(),
		size: V([
			"sm",
			"md",
			"lg"
		]).optional()
	}).refine((e) => e.reading === void 0 != (e.text === void 0), "give either a reading or a text, not both"),
	B({
		block: H("icon"),
		...Q,
		icon: V(ld)
	}),
	B({
		block: H("ring"),
		...Q,
		reading: sd.optional()
	}),
	B({
		block: H("bar"),
		...Q,
		reading: sd.optional()
	}),
	B({
		block: H("graph"),
		...Q,
		reading: sd
	}),
	B({
		block: H("waveform"),
		...Q,
		reading: V(["volume", "media"]).optional()
	}),
	B({
		block: H("picture"),
		...Q,
		art: V(ud)
	}),
	B({
		block: H("list"),
		...Q,
		rows: z(od).min(1).max(4)
	}),
	B({
		block: H("button"),
		...Q,
		label: td(16)
	}),
	B({
		block: H("shape"),
		...Q,
		shape: V(dd),
		outline: R().optional()
	}),
	B({
		block: H("gradient"),
		...Q,
		to: cd,
		angle: Z(0, 359)
	})
]), pd = B({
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
			color: cd
		}).optional(),
		shadow: V([
			"none",
			"soft",
			"lift",
			"hard"
		]).optional(),
		place: V(["left"]).optional()
	}),
	blocks: z(fd).max(24)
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
})), md = [
	"dock",
	"taskbar",
	"widget",
	"island",
	"start",
	"launcher"
], $ = I().regex(/^#[0-9a-f]{6}$/i, "a colour like #5fe3cf"), hd = B({
	accent: $,
	text: $,
	surface: $
}), gd = {
	format: H(1),
	name: td(40)
}, _d = [
	"timer",
	"todo",
	"photos",
	"clock"
], vd = B({
	...gd,
	kind: V(md),
	look: pd,
	palette: hd.optional(),
	app: V(_d).optional(),
	minutes: ec([Z(1, 120), Z(1, 60)]).optional()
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
}), yd = B({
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
}), bd = B({
	...gd,
	kind: H("theme"),
	palette: hd,
	parts: B({
		dock: pd.optional(),
		taskbar: pd.optional(),
		island: pd.optional(),
		start: pd.optional(),
		launcher: pd.optional()
	}),
	scenes: z(yd).min(6).max(12).optional()
}).refine((e) => Object.keys(e.parts).length >= 2, {
	path: ["parts"],
	message: "a theme gives looks to at least two parts"
}).refine((e) => Object.keys(e.parts).every((t) => t === "taskbar" || e.parts[t]?.box.place === void 0), {
	path: ["parts"],
	message: "only a taskbar can stand on the left"
}), xd = I().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "a time like 07:30"), Sd = Xs("type", [
	B({
		type: H("time"),
		from: xd,
		to: xd,
		days: z(zs().min(0).max(6)).min(1).max(7).optional()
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
]), Cd = [
	"24h",
	"seconds",
	"week",
	"short",
	"utc",
	"new-york",
	"tokyo",
	"sydney"
], wd = Js([R(), H("toggle")]), Td = V(["light", "dark"]), Ed = Xs("do", [
	B({
		do: H("scheme"),
		then: V([
			"light",
			"dark",
			"toggle"
		]),
		otherwise: Td.optional()
	}),
	B({
		do: H("wallpaper-timetable"),
		then: R(),
		otherwise: R().optional()
	}),
	B({
		do: H("hide-widgets"),
		then: wd,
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
		then: V(Cd),
		otherwise: V(Cd).optional()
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
		then: wd,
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
		then: wd,
		otherwise: R().optional()
	}),
	B({
		do: H("open-app"),
		then: Z(1, 3)
	})
]), Dd = [
	"volume",
	"mute",
	"open-app"
], Od = (e) => Dd.includes(e), kd = [
	"scheme",
	"hide-widgets",
	"keep-awake",
	"mute",
	"volume",
	"open-app"
], Ad = Xs("kind", [
	vd,
	bd,
	B({
		...gd,
		kind: H("plugin"),
		when: Sd,
		do: z(Ed).min(1).max(4)
	}).refine((e) => new Set(e.do.map((e) => e.do)).size === e.do.length, {
		path: ["do"],
		message: "each thing is done once"
	}).refine((e) => e.when.type === "time" || e.when.type === "sun" || e.when.type === "battery" || e.when.type === "fullscreen" || e.do.every((e) => !("otherwise" in e) || e.otherwise === void 0), {
		path: ["do"],
		message: "only a trigger with an outside has an otherwise"
	}).refine((e) => e.when.type === "hotkey" || e.do.every((e) => e.then !== "toggle"), {
		path: ["do"],
		message: "toggle is for a hotkey"
	}).refine((e) => e.when.type !== "hotkey" || e.do.every((e) => kd.includes(e.do)), {
		path: ["do"],
		message: "a hotkey can do one thing: switch the look, widgets, keep awake, mute, volume or open an app"
	}).refine((e) => e.when.type !== "switch" || e.do.every((e) => !Od(e.do)), {
		path: ["do"],
		message: "a switch holds things; volume, mute and open-app happen once"
	}),
	B({
		...gd,
		kind: H("wallpaper"),
		scenes: z(yd).min(6).max(12)
	})
]), jd = I().max(120).regex(/^[a-z]+\/[a-z0-9]+(-[a-z0-9]+)*\/\d+\.\d+\.\d+\/(item\.json|preview\.webp)$/, "a path like dock/dock-harbor/1.0.0/item.json");
z(B({
	id: Qu,
	kind: id,
	name: td(40),
	line: td(120),
	tags: z(I().max(24).regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "lowercase words")).max(8),
	preview: jd.nullable(),
	file: jd,
	bytes: Z(1, Zu),
	sha256: nd,
	version: $u,
	min_app: $u,
	systems: z(V(["windows", "mac"])).min(1).max(2),
	popular: Z(0, 1e9),
	added: I().regex(/^\d{4}-\d{2}-\d{2}$/).refine(rd, "a day on the calendar"),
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
function Md(e) {
	if (e.length > 20480) return {
		ok: !1,
		problems: ["file: larger than 20 KB"]
	};
	let t = Ac(e);
	if (!t.ok) return t;
	let n = Ad.safeParse(t.json);
	return n.success ? {
		ok: !0,
		item: n.data
	} : {
		ok: !1,
		problems: n.error.issues.map((e) => `${e.path.join(".") || "file"}: ${e.message}`)
	};
}
// src/picture-size.ts
function Nd(e) {
	let t = (t, n) => String.fromCharCode(...e.subarray(t, n));
	return e[0] === 255 && e[1] === 216 && e[2] === 255 ? "image/jpeg" : t(0, 8) === "PNG\r\n\n" ? "image/png" : t(0, 4) === "RIFF" && t(8, 12) === "WEBP" ? "image/webp" : null;
}
function Pd(e, t) {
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
var Fd = [
	"theme",
	"dock",
	"taskbar",
	"widget",
	"island",
	"start",
	"launcher",
	"plugin",
	"wallpaper"
], Id = 1e6, Ld = 300, Rd = 21e6, zd = [
	[/[^\s@]{1,64}@[^\s@.]{1,63}\.[^\s@]{1,63}|(?:^|[\s(:])@[a-z0-9_.]{3,}/i, (e) => `“${e}” is a contact or an account name. Your own name is shown next to it already.`],
	[/* @__PURE__ */ RegExp("\\b(?:https?|ftp):\\S*|\\bwww\\.\\S+|\\b[a-z0-9-]{2,}(?:\\.[a-z0-9-]{2,})*\\.(?:com|net|org|info|biz|io|gg|shop|store|xyz|site|online|app|dev|link|live|club|top|art|design|studio|tv|co|uk|de|fr|es|eu|ru|cn|bd|ly|ee|ai|cc|gl|page|website|tech|su|vip)\\b(?:/\\S*)?|\\b[a-z0-9-]+\\.[a-z]{2,}/\\S+", "i"), (e) => `“${e}” is a web address. Links aren't allowed.`],
	[/\+\d[\d\s().-]{7,}\d|\b(?:insta(?:gram)?|snap(?:chat)?|tik ?tok|discord|twitter|e-?mail|phone)\s*[:=]\s*\S+|\b[a-z][\w.]+#\d{4}\b/i, (e) => `“${e}” is a way to reach someone. Your own name is shown next to it already.`],
	[/\b(?:us\$|usd|eur|gbp|btc)\s?\d[\d.,]*|[$€£¥₹₿]\s?\d[\d.,]*|\b\d[\d.,]*\s?(?:[$€£¥₹₿]|(?:usd|eur|euros?|dollars?|gbp|btc)\b)/i, (e) => `“${e}” is a price. Everything on the Marketplace is free.`],
	[/\b(?:for sale|buy (?:now|it|my|me|this|the)|shop now|order now|purchase|discount|coupon|promo(?: ?code)?|\d+ ?% off|paid version|full version|pro version|premium version|unlock(?:s)? (?:the )?(?:full|pro|premium)|subscription|affiliate)\b/i, (e) => `“${e}” sounds like something for sale. Everything on the Marketplace is free.`],
	[/\b(?:donat(?:e|ions?)|patreon|ko-?fi|buymeacoffee|paypal|cash ?app|venmo|onlyfans|telegram|whatsapp|subscribe|sponsor(?:ed)?|giveaway|advert(?:isement)?|follow (?:me|us)|dm (?:me|us)|check out my|join (?:my|our)|visit (?:my|our))\b/i, (e) => `“${e}” sounds like an advert. Nothing on the Marketplace may promote something else.`]
], Bd = /<\s*script|<\?php|javascript:|\bpowershell\b|\bcmd(?:\.exe)?\s*\/c|\bwscript\b|\bcreateobject\s*\(|\binvoke-(?:expression|webrequest)\b|\brundll32\b|\bmshta\b|#!\s*\/(?:usr\/)?bin\/|eicar-standard-antivirus-test-file/i, Vd = (e) => e.normalize("NFKD").replace(/[\p{Default_Ignorable_Code_Point}\p{M}\p{Cf}]|(?!\s)\p{Cc}/gu, "").replace(/\s+/g, " "), Hd = {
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
}, Ud = (e) => {
	let t = [...Vd(e).toLowerCase()].map((e) => Hd[e] ?? e).join("");
	return /\bofficial\b/.test(t) || /q[li1][o0]ud|cloudui|crackedui/.test(t.replace(/[^a-z0-9]/g, ""));
};
function Wd(e, t) {
	if (!U(e)) return `${t} has hidden characters in it. Type it again.`;
	let n = Vd(e);
	if (Bd.test(n)) return `${t} has text that looks like code (“${n.match(Bd)[0].trim().slice(0, 40)}”). Take it out.`;
	for (let [e, r] of zd) {
		let i = n.match(e);
		if (i) return `${t}: ${r(i[0].trim().slice(0, 40))}`;
	}
	return null;
}
var Gd = (e) => "licence" in e && e.licence !== "own-work", Kd = (e, t = "") => typeof e == "string" ? [e] : e && typeof e == "object" ? Object.entries(e).flatMap(([n, r]) => t === "credit" && n === "source" && Gd(e) ? [] : Kd(r, n)) : [];
function qd(e, t, n, r) {
	let i = [
		Wd(e, "Its name"),
		Ud(e) ? "Its name sounds like it's from QloudUI. Give it a name of its own." : null,
		Wd(t, "The line about it"),
		Wd(n, "What's new")
	], a = /* @__PURE__ */ new Set([e]);
	for (let e of Kd(r)) if (!a.has(e)) {
		a.add(e);
		let t = Wd(e, "A text inside it");
		t && i.push(t);
	}
	return i.filter((e) => e !== null);
}
var Jd = {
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
}, Yd = {
	image: "a picture",
	cursor: "a cursor",
	sound: "a sound",
	icon: "an icon"
}, Xd = [
	"elf",
	"elf",
	"Ïúíþ\x07\0\0",
	"Ïúíþ\f\0\0",
	"pk\n\0",
	"pk\0",
	"pk-\0",
	"this program cannot be run",
	"this program must be run"
], Zd = [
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
], Qd = [];
for (let [e, t] of [["program", Xd], ["script", Zd]]) for (let n of t) {
	let t = [...n].map((e) => e.charCodeAt(0)), r = t[0];
	for (let n of /* @__PURE__ */ new Set([r, r >= 97 && r <= 122 ? r - 32 : r])) (Qd[n] ??= []).push({
		bytes: t,
		is: e
	});
}
var $d = (e) => e >= 65 && e <= 90 ? e + 32 : e;
function ef(e) {
	let t = new DataView(e.buffer, e.byteOffset, e.byteLength);
	for (let n = 0; n < e.length; n++) {
		let r = e[n], i = Qd[r];
		if (i) for (let { bytes: t, is: r } of i) {
			let i = 1;
			for (; i < t.length && $d(e[n + i]) === t[i];) i++;
			if (i === t.length) return r;
		}
		if (r === 77 && e[n + 1] === 90 && n + 64 <= e.length) {
			let r = n + t.getUint32(n + 60, !0);
			if (r + 4 <= e.length && t.getUint32(r) === 0x50450000) return "program";
		}
	}
	return null;
}
function tf(e, t, n) {
	let r = Yu(n);
	if (!r || !Jd[t].includes(r.is)) return `${e} isn't really ${Yd[t]}.`;
	if (r.end !== n.length) return `${e} has something hidden after its end. Save it again in any picture or sound editor.`;
	if (r.extra.length) return `${e} carries something besides ${Yd[t]}. Submit it from the app, which takes that out.`;
	let i = ef(n);
	return i && `${e} has a ${i} hidden inside.`;
}
function nf(e) {
	let t = e.components.reduce((e, t) => e + (t.type === "dock" || t.type === "start" ? t.props.pinned.length : 0), 0), n = (e.shortcuts ?? []).filter((e) => e.target.kind !== "page").length;
	return [t && "It pins apps. A shared theme can't start programs on someone's computer.", n && "It has shortcuts to an app, a folder or a web page. A shared theme can't open those on someone's computer."].filter((e) => typeof e == "string");
}
var rf = async (e) => zu(await crypto.subtle.digest("SHA-256", e)), af = new TextEncoder();
function of(e, t) {
	let n = Pd(e, "image/jpeg");
	return !n || !t ? "Its preview picture can't be read." : Math.max(n.width, n.height) > 1920 ? "Its preview picture is bigger than Full HD." : Math.abs(n.width / n.height - t.width / t.height) > .01 * (t.width / t.height) ? "Its preview picture isn't the same shape as the picture." : null;
}
async function sf(e) {
	let t = (...e) => ({
		ok: !1,
		problems: [...new Set(e)].slice(0, 8)
	});
	if (!Fd.includes(e.kind)) return t("This kind of thing can't be published yet.");
	if ([...e.about].length > 300 || !U(e.about)) return t("The line about it can be up to 300 characters, with no hidden ones.");
	let n = e.note ?? "";
	if ([...n].length > 300 || !U(n)) return t("What's new can be up to 300 characters, with no hidden ones.");
	let r = e.maker.trim(), i = Wd(r, "Your profile name") ?? (Ud(r) ? "Your profile name sounds like it's from QloudUI. Change it on your Profile first." : null);
	if (i) return t(i);
	let a = e.picture && (e.picture.length > 1e6 ? "Its preview picture is too big." : tf("Its preview picture", "image", e.picture) ?? (Yu(e.picture).is === "jpg" ? null : "Its preview picture isn't a JPEG."));
	if (e.kind === "wallpaper") {
		let r = Nd(e.file), i = r && Pd(e.file, r), o = (e.name ?? "").trim(), s = tf("The picture", "image", e.file), c = [
			s,
			!s && (!i || Math.min(i.width, i.height) < 1080 || Math.max(i.width, i.height) < 1920) ? "The picture is smaller than Full HD (1920 x 1080). A wallpaper needs at least that." : null,
			i && (i.width > 16384 || i.height > 16384 || i.width * i.height > 1e8) ? "The picture is too big to open on most computers." : null,
			o ? null : "Give it a name.",
			...qd(o, e.about, n, null),
			e.picture ? a ?? of(e.picture, i) : "It needs its preview picture.",
			e.look ? e.look.length > 1e6 || Yu(e.look)?.is !== "jpg" ? "Its clean preview isn't a JPEG of 1 MB or less." : tf("Its clean preview", "image", e.look) ?? of(e.look, i) : null
		].filter((e) => typeof e == "string");
		return c.length ? t(...c) : {
			ok: !0,
			name: o,
			file: e.file,
			ext: Yu(e.file).is,
			sha256: await rf(e.file),
			facts: {
				parts: ["wallpaper"],
				platforms: ["windows", "macos"],
				version: null,
				format: null
			}
		};
	}
	if (e.kind !== "theme") {
		let r = Md(e.file);
		if (!r.ok) return t("The file has settings QloudUI doesn't know, so it can't be published. Make it again with Qloudy or in the app.");
		if (r.item.kind !== e.kind) return t("The file isn't the kind you picked.");
		let i = [...qd(r.item.name, e.about, n, r.item), a].filter((e) => typeof e == "string");
		if (i.length) return t(...i);
		let o = af.encode(JSON.stringify(r.item));
		return {
			ok: !0,
			name: r.item.name,
			file: o,
			ext: "json",
			sha256: await rf(o),
			facts: {
				parts: r.item.kind === "plugin" ? [] : [r.item.kind],
				platforms: ["windows"],
				version: null,
				format: null
			}
		};
	}
	let o = await Vu(e.file, void 0, Rd);
	if (!o.ok) return t(`The theme ${o.say}.`);
	let s = o.theme, c = new Set(o.files.map((e) => e.asset)), l = Mu(s).filter((e) => !c.has(e)).map((e) => `It uses ${e.file}, which isn't in the file.`), u = _u.some((e) => e.metadata.name.toLowerCase() === Vd(s.metadata.name).trim().toLowerCase()) ? `${s.metadata.name} is the name of a theme QloudUI made. Save yours under a name of its own first.` : null, d = [...l, ...nf(s)];
	if (d.length) return t(...d);
	let f = [
		u,
		...qd(s.metadata.name, e.about, n, s),
		...o.files.map((e) => tf(e.asset.file, e.asset.kind, e.bytes)),
		a
	].filter((e) => typeof e == "string");
	if (f.length) return t(...f);
	let p = gu({
		...s,
		metadata: {
			...s.metadata,
			author: r
		}
	});
	if (!p.ok) return t("Your profile name can't go into the theme. Change it on your Profile first.");
	let m = p.theme, h = Iu([{
		name: "theme.json",
		data: af.encode(JSON.stringify(m))
	}, ...o.files.map((e) => ({
		name: e.asset.file,
		data: e.bytes
	}))]);
	return {
		ok: !0,
		name: s.metadata.name,
		file: h,
		ext: "crackedui",
		sha256: await rf(h),
		facts: Wu(m)
	};
}
export { Fd as KINDS, Ld as MAX_ABOUT, Id as MAX_COVER, Rd as MAX_HELD, sf as checkSubmission, Wd as wordsProblem };
