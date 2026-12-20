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
}, l = {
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
}, u = {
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
}, d = {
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
}, f = {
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
};
// node_modules/zod/v4/core/util.js
function p(e) {
	let t = Object.values(e).filter((e) => typeof e == "number");
	return Object.entries(e).filter(([e, n]) => t.indexOf(+e) === -1).map(([e, t]) => t);
}
function m(e, t = "|") {
	return e.map((e) => ye(e)).join(t);
}
function h(e, t) {
	return typeof t == "bigint" ? t.toString() : t;
}
var g = class {
	constructor(e) {
		this._getter = e, this._value = void 0;
	}
	get value() {
		let e = this._getter;
		return e !== void 0 && (this._value = e(), this._getter = void 0), this._value;
	}
};
function ee(e) {
	return new g(e);
}
function te(e) {
	return e == null;
}
function ne(e) {
	let t = +!!e.startsWith("^"), n = e.endsWith("$") ? e.length - 1 : e.length;
	return e.slice(t, n);
}
function re(e, t) {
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
function ie(e) {
	let t = Object.getOwnPropertyDescriptor(e, "shape");
	return t?.get ? t.get.raw : t?.value;
}
function v(e) {
	return ie(e._zod.def) ?? e._zod.def.shape;
}
function ae(e, t, n) {
	Object.defineProperty(e, t, {
		get() {
			let e = n();
			return _(this, t, e), e;
		},
		enumerable: !0,
		configurable: !0
	});
}
function oe(e, t, n) {
	t in e ? _(e, t, n) : e[t] = n;
}
function se(e, t, n, r) {
	let i = v(t);
	for (let a of n) {
		let n = Object.getOwnPropertyDescriptor(i, a);
		n.enumerable && (n.get ? ae(e, a, () => {
			let e = t._zod.def.shape[a];
			return r ? r(e, a) : e;
		}) : oe(e, a, r ? r(n.value, a) : n.value));
	}
}
function ce(e, t) {
	for (let n of Reflect.ownKeys(t)) {
		let r = Object.getOwnPropertyDescriptor(t, n);
		r.enumerable && (r.get ? ae(e, n, () => t[n]) : oe(e, n, r.value));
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
function le(e) {
	return JSON.stringify(e);
}
function ue(e) {
	return e.toLowerCase().trim().replace(/[^\w\s-]/g, "").replace(/[\s_-]+/g, "-").replace(/^-+|-+$/g, "");
}
var de = "captureStackTrace" in Error ? Error.captureStackTrace : (...e) => {};
function fe(e) {
	return typeof e == "object" && !!e && !Array.isArray(e);
}
var pe = /* @__PURE__*/ ee(() => {
	if (T.jitless || typeof navigator < "u" && navigator?.userAgent?.includes("Cloudflare")) return !1;
	try {
		return Function(""), !0;
	} catch {
		return !1;
	}
});
function me(e) {
	if (fe(e) === !1) return !1;
	let t = e.constructor;
	if (t === void 0 || typeof t != "function") return !0;
	let n = t.prototype;
	return fe(n) !== !1 && Object.prototype.hasOwnProperty.call(n, "isPrototypeOf") !== !1;
}
function he(e) {
	return me(e) ? { ...e } : Array.isArray(e) ? [...e] : e instanceof Map ? new Map(e) : e instanceof Set ? new Set(e) : e;
}
var ge = /* @__PURE__*/ new Set([
	"string",
	"number",
	"symbol"
]);
function _e(e) {
	return e.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
function ve(e, t, n) {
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
function ye(e) {
	return typeof e == "bigint" ? e.toString() + "n" : typeof e == "string" ? `"${e}"` : `${e}`;
}
function be(e) {
	return Object.keys(e).filter((t) => e[t]._zod.optin !== void 0 && e[t]._zod.optout === "optional");
}
var xe = {
	safeint: [-(2 ** 53 - 1), 2 ** 53 - 1],
	int32: [-0x80000000, 0x7fffffff],
	uint32: [0, 0xffffffff],
	float32: [-34028234663852886e22, 34028234663852886e22],
	float64: [-Number.MAX_VALUE, Number.MAX_VALUE]
}, Se = {
	int64: [/* @__PURE__*/ BigInt("-9223372036854775808"), /* @__PURE__*/ BigInt("9223372036854775807")],
	uint64: [/* @__PURE__*/ BigInt(0), /* @__PURE__*/ BigInt("18446744073709551615")]
};
function Ce(e, t) {
	let n = e._zod.def, r = n.checks;
	if (r && r.length > 0) throw Error(".pick() cannot be used on object schemas containing refinements");
	let i = {};
	return se(i, e, we(e, t)), ve(e, y(n, {
		shape: i,
		checks: []
	}));
}
function we(e, t) {
	let n = v(e), r = [];
	for (let e of Reflect.ownKeys(t)) {
		if (!Object.getOwnPropertyDescriptor(n, e)?.enumerable) throw Error(`Unrecognized key: "${String(e)}"`);
		t[e] && r.push(e);
	}
	return r;
}
function Te(e, t) {
	let n = e._zod.def, r = n.checks;
	if (r && r.length > 0) throw Error(".omit() cannot be used on object schemas containing refinements");
	let i = new Set(we(e, t)), a = {};
	return se(a, e, Reflect.ownKeys(v(e)).filter((e) => !i.has(e))), ve(e, y(n, {
		shape: a,
		checks: []
	}));
}
function Ee(e, t) {
	if (!me(t)) throw Error("Invalid input to extend: expected a plain object");
	let n = e._zod.def.checks;
	if (n && n.length > 0) {
		let n = v(e);
		for (let e of Reflect.ownKeys(t)) if (Object.getOwnPropertyDescriptor(n, e) !== void 0) throw Error("Cannot overwrite keys on object schemas containing refinements. Use `.safeExtend()` instead.");
	}
	return ve(e, y(e._zod.def, { shape: De(e, t) }));
}
function De(e, t) {
	let n = {};
	return se(n, e, Reflect.ownKeys(v(e))), ce(n, t), n;
}
function Oe(e, t) {
	if (!me(t)) throw Error("Invalid input to safeExtend: expected a plain object");
	return ve(e, y(e._zod.def, { shape: De(e, t) }));
}
function ke(e, t) {
	if (!t?._zod?.def) throw Error("Invalid input to merge: expected an object schema. To merge a plain shape, use `.extend()`.");
	if (e._zod.def.checks?.length) throw Error(".merge() cannot be used on object schemas containing refinements. Use .safeExtend() instead.");
	let n = {};
	return se(n, e, Reflect.ownKeys(v(e))), se(n, t, Reflect.ownKeys(v(t))), ve(e, y(e._zod.def, {
		shape: n,
		get catchall() {
			return t._zod.def.catchall;
		},
		checks: t._zod.def.checks ?? []
	}));
}
function Ae(e, t, n, r = "partial") {
	let i = t._zod.def.checks;
	if (i && i.length > 0) throw Error(`.${r}() cannot be used on object schemas containing refinements`);
	let a = n ? new Set(we(t, n)) : void 0, o = {};
	return se(o, t, Reflect.ownKeys(v(t)), e && ((t, n) => a && !a.has(n) ? t : new e({
		type: "optional",
		innerType: t
	}))), ve(t, y(t._zod.def, {
		shape: o,
		checks: []
	}));
}
function je(e, t, n) {
	let r = n ? new Set(we(t, n)) : void 0, i = {};
	return se(i, t, Reflect.ownKeys(v(t)), (t, n) => r && !r.has(n) ? t : new e({
		type: "nonoptional",
		innerType: t
	})), ve(t, y(t._zod.def, { shape: i }));
}
function x(e, t = 0) {
	if (e.aborted === !0) return !0;
	for (let n = t; n < e.issues.length; n++) if (e.issues[n]?.continue !== !0) return !0;
	return !1;
}
function Me(e, t = 0) {
	if (e.aborted === !0) return !0;
	for (let n = t; n < e.issues.length; n++) if (e.issues[n]?.continue === !1) return !0;
	return !1;
}
function Ne(e, t) {
	return t.map((t) => {
		var n;
		return (n = t).path ?? (n.path = []), t.path.unshift(e), t;
	});
}
function Pe(e) {
	return typeof e == "string" ? e : e?.message;
}
function Fe(e) {
	let t = [];
	for (let n of e ?? []) {
		let e = n._zod.def;
		if (!/_(length|size)$|_equals$/.test(e.check)) break;
		let r = e.maximum ?? e.length ?? e.size;
		r >= 0 && t.push([r, n]);
	}
	return t;
}
function Ie(e, t, n) {
	var r;
	for (let i = t; i < e.length; i++) (r = e[i]).schema ?? (r.schema = n);
}
function Le(e, t, n) {
	var r;
	let i = e.inst?._zod?.traits;
	i?.has("$ZodType") && (i.has("$ZodCheck") ? (r = e).schema ?? (r.schema = e.inst) : e.schema = e.inst);
	let a = e.schema === e.inst ? void 0 : e.schema?._zod.def?.error, o = e.message ? e.message : Pe(e.inst?._zod.def?.error?.(e)) ?? Pe(a?.(e)) ?? Pe(t?.error?.(e)) ?? Pe(n.customError?.(e)) ?? Pe(n.localeError?.(e)) ?? "Invalid input", s = {};
	for (let t of Object.keys(e)) t !== "inst" && t !== "schema" && t !== "continue" && t !== "input" && t !== "__proto__" && (s[t] = e[t]);
	return s.path ??= [], s.message = o, t?.reportInput && (s.input = e.input), s;
}
var Re = /[\uD800-\uDBFF]/;
function ze(e) {
	let t = e.length;
	if (!Re.test(e)) return t;
	let n = t;
	for (let r = 0; r < t - 1; r++) (e.charCodeAt(r) & 64512) == 55296 && (e.charCodeAt(r + 1) & 64512) == 56320 && (n--, r++);
	return n;
}
function Be(e) {
	return Array.isArray(e) ? "array" : typeof e == "string" ? "string" : "unknown";
}
function Ve(e) {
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
function He(...e) {
	let [t, n, r] = e;
	return typeof t == "string" ? {
		message: t,
		code: "custom",
		input: n,
		inst: r
	} : { ...t };
}
function Ue(e, t) {
	for (let n in t) {
		let r = Object.getOwnPropertyDescriptor(t, n);
		r.get ? Object.defineProperty(e, n, {
			...r,
			enumerable: !1
		}) : Ke(e, n, r.value);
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
function We(e, t, n) {
	return S(e, t, n, !1);
}
/* @__NO_SIDE_EFFECTS__ */
function Ge(e, t) {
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
function Ke(e, t, n) {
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
function qe(e, t) {
	let n = Object.getPrototypeOf(e);
	return t in n ? void 0 : n;
}
var Je, Ye = !1, Xe = {
	configurable: !0,
	get() {
		Ye = !0;
	}
};
function C(e, t, n) {
	let r = Object.getPrototypeOf(e._zod);
	t in r && Je !== e._zod ? Je = void 0 : (Je = e._zod, Object.defineProperty(r, t, {
		configurable: !0,
		get() {
			Object.defineProperty(this, t, Xe);
			let e = Ye;
			Ye = !1;
			try {
				let r = n(this);
				return Ye ? delete this[t] : Object.defineProperty(this, t, {
					configurable: !0,
					writable: !0,
					value: r
				}), Ye ||= e, r;
			} catch (n) {
				throw delete this[t], Ye ||= e, n;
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
function Ze(e, t, n, r) {
	let i = qe(e, t);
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
var Qe = "~constantCatch";
function $e(e) {
	let t = () => e;
	return t[Qe] = !0, t;
}
// node_modules/zod/v4/core/core.js
var et, tt = {
	value: void 0,
	enumerable: !1
}, nt = "captureStackTrace" in Error ? Error : null;
function rt(e) {
	let t = nt;
	if (t) {
		let n = t.stackTraceLimit;
		if (typeof n == "number") {
			try {
				t.stackTraceLimit = 0;
			} catch {
				return nt = null, new e();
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
			tt.value = new a(r);
			try {
				Object.defineProperty(n, "_zod", tt);
			} finally {
				tt.value = void 0;
			}
		} else if (n._zod.traits.has(e)) return;
		if (n._zod.traits.add(e), t(n, r), s) {
			let e = Object.getPrototypeOf(n), t = n._zod.constr.prototype, r = e;
			for (; r && r !== t;) r = Object.getPrototypeOf(r);
			let i = r ?? e;
			s.has(i) || (s.add(i), Ue(i, o));
		}
		let i = d.prototype;
		for (let e in i) Object.prototype.hasOwnProperty.call(i, e) && (e in n || (n[e] = i[e].bind(n)));
	}
	let l = r?.Parent ?? Object;
	class u extends l {}
	Object.defineProperty(u, "name", { value: e });
	function d(e) {
		let t = r?.Parent ? rt(u) : this;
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
var it = class extends Error {
	constructor() {
		super("Encountered Promise during synchronous parse. Use .parseAsync() instead.");
	}
}, at = class extends Error {
	constructor(e) {
		super(`Encountered unidirectional transform during encode: ${e}`), this.name = "ZodEncodeError";
	}
};
(et = globalThis).__zod_globalConfig ?? (et.__zod_globalConfig = {});
var T = globalThis.__zod_globalConfig;
function E(e) {
	return e && Object.assign(T, e), T;
}
// node_modules/zod/v4/core/errors.js
function ot() {
	let e = this._zod;
	return e.message ??= JSON.stringify(e.def, h, 2), e.message;
}
function st(e) {
	this._zod.message = e;
}
var ct = {
	get: ot,
	set: st,
	enumerable: !0,
	configurable: !0
}, lt = {
	value: void 0,
	enumerable: !1
}, ut = /* @__PURE__ */ new WeakSet([Object.prototype, Error.prototype]), dt = /* @__PURE__ */ w("$ZodError", (e, t) => {
	e.name = "$ZodError", lt.value = t, Object.defineProperty(e, "issues", lt), lt.value = void 0, Object.defineProperty(e, "message", ct);
	let n = Object.getPrototypeOf(e);
	ut.has(n) || (ut.add(n), Object.defineProperty(n, "toString", {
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
function ft(e, t, n) {
	return Object.prototype.hasOwnProperty.call(e, t) || (t === "__proto__" ? Object.defineProperty(e, t, {
		value: n(),
		writable: !0,
		enumerable: !0,
		configurable: !0
	}) : e[t] = n()), e[t];
}
function pt(e, t = (e) => e.message) {
	let n = {}, r = [];
	for (let i of e.issues) i.path.length > 0 ? ft(n, i.path[0], () => []).push(t(i)) : r.push(t(i));
	return {
		formErrors: r,
		fieldErrors: n
	};
}
function mt(e, t = (e) => e.message) {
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
function ht(e, t) {
	return {
		callee: t?.callee ?? e,
		Err: t?.Err
	};
}
var gt = (e) => {
	let t = (n, r, i, a) => {
		let o = i ? {
			...i,
			async: !1
		} : { async: !1 }, s = n._zod.run({
			value: r,
			issues: []
		}, o);
		if (s instanceof Promise) throw new it();
		if (s.issues.length) {
			let n = new ((a?.Err) ?? e)(s.issues.map((e) => Le(e, o, E())));
			throw de(n, a?.callee ?? t), n;
		}
		return s.value;
	};
	return t;
}, _t = (e) => {
	let t = async (n, r, i, a) => {
		let o = i ? {
			...i,
			async: !0
		} : { async: !0 }, s = n._zod.run({
			value: r,
			issues: []
		}, o);
		if (s instanceof Promise && (s = await s), s.issues.length) {
			let n = new ((a?.Err) ?? e)(s.issues.map((e) => Le(e, o, E())));
			throw de(n, a?.callee ?? t), n;
		}
		return s.value;
	};
	return t;
}, vt = (e) => (t, n, r) => {
	let i = r ? {
		...r,
		async: !1
	} : { async: !1 }, a = t._zod.run({
		value: n,
		issues: []
	}, i);
	if (a instanceof Promise) throw new it();
	return a.issues.length ? yt(e, a.issues, i) : {
		success: !0,
		data: a.value
	};
};
function yt(e, t, n) {
	let r;
	return {
		success: !1,
		get error() {
			return r || (r = new e(t.map((e) => Le(e, n, E()))), t = void 0, n = void 0), r;
		},
		set error(e) {
			r = e, t = void 0, n = void 0;
		}
	};
}
var bt = (e) => async (t, n, r) => {
	let i = r ? {
		...r,
		async: !0
	} : { async: !0 }, a = t._zod.run({
		value: n,
		issues: []
	}, i);
	return a instanceof Promise && (a = await a), a.issues.length ? yt(e, a.issues, i) : {
		success: !0,
		data: a.value
	};
}, xt = /* @__PURE__ */ Symbol.for("zod.compile.invalid"), St = /* @__PURE__ */ Symbol.for("zod.compile.fallback"), Ct = ((e, t, n) => {
	let r = e._zod.bag.validator;
	if (r !== void 0) {
		if (r(t) !== xt) return !0;
		if (r.definite === !0 && n === void 0) return !1;
	}
	return wt(e, t, n);
});
function wt(e, t, n) {
	let r = n ? {
		...n,
		async: !1,
		abortEarly: !0
	} : {
		async: !1,
		abortEarly: !0
	}, i = e._zod.bag.fallbackRun, a;
	if (i ? (r[St] = !0, a = i({
		value: t,
		issues: []
	}, r)) : a = e._zod.run({
		value: t,
		issues: []
	}, r), a instanceof Promise) throw new it();
	return a.issues.length === 0;
}
var Tt = async (e, t, n) => {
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
}, Et = (e) => {
	let t = gt(e), n = (e, r, i, a) => {
		let o = i ? {
			...i,
			direction: "backward"
		} : { direction: "backward" };
		return t(e, r, o, ht(n, a));
	};
	return n;
}, Dt = (e) => {
	let t = gt(e), n = (e, r, i, a) => t(e, r, i, ht(n, a));
	return n;
}, Ot = (e) => {
	let t = _t(e), n = async (e, r, i, a) => {
		let o = i ? {
			...i,
			direction: "backward"
		} : { direction: "backward" };
		return await t(e, r, o, ht(n, a));
	};
	return n;
}, kt = (e) => {
	let t = _t(e), n = async (e, r, i, a) => await t(e, r, i, ht(n, a));
	return n;
}, At = (e) => (t, n, r) => {
	let i = r ? {
		...r,
		direction: "backward"
	} : { direction: "backward" };
	return vt(e)(t, n, i);
}, jt = (e) => (t, n, r) => vt(e)(t, n, r), Mt = (e) => async (t, n, r) => {
	let i = r ? {
		...r,
		direction: "backward"
	} : { direction: "backward" };
	return bt(e)(t, n, i);
}, Nt = (e) => async (t, n, r) => bt(e)(t, n, r), Pt = /^[cC][0-9a-z]{6,}$/, Ft = /^[0-9a-z]+$/, It = /^[0-7][0-9A-HJKMNP-TV-Za-hjkmnp-tv-z]{25}$/, Lt = /^[0-9a-vA-V]{20}$/, Rt = /^[A-Za-z0-9]{27}$/, zt = /^[a-zA-Z0-9_-]{21}$/;
function Bt(e) {
	return RegExp(`^[a-zA-Z0-9_-]{${e}}$`);
}
var Vt = /^P(?:(\d+W)|(?!.*W)(?=\d|T\d)(\d+Y)?(\d+M)?(\d+D)?(T(?=\d)(\d+H)?(\d+M)?(\d+([.,]\d+)?S)?)?)$/, Ht = /^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12})$/, Ut = (e) => e ? RegExp(`^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-${e}[0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12})$`) : /^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$/, Wt = /^(?:[A-Za-z0-9_'+\-]+\.)*[A-Za-z0-9_'+\-]*[A-Za-z0-9_+-]@(?:[A-Za-z0-9][A-Za-z0-9\-]*\.)+[A-Za-z]{2,}$/, Gt = "^(?=[\\s\\S]*[\\p{Extended_Pictographic}\\p{Regional_Indicator}\\u20E3])[\\p{Extended_Pictographic}\\p{Emoji_Component}]+$";
function Kt() {
	return new RegExp(Gt, "u");
}
var qt = /^(?:(?:25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])\.){3}(?:25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])$/, Jt = /^(([0-9a-fA-F]{1,4}:){7}[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,7}:|([0-9a-fA-F]{1,4}:){1,6}:[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,5}(:[0-9a-fA-F]{1,4}){1,2}|([0-9a-fA-F]{1,4}:){1,4}(:[0-9a-fA-F]{1,4}){1,3}|([0-9a-fA-F]{1,4}:){1,3}(:[0-9a-fA-F]{1,4}){1,4}|([0-9a-fA-F]{1,4}:){1,2}(:[0-9a-fA-F]{1,4}){1,5}|[0-9a-fA-F]{1,4}:((:[0-9a-fA-F]{1,4}){1,6})|:((:[0-9a-fA-F]{1,4}){1,7}|:))$/, Yt = /^((25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])\.){3}(25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])\/([0-9]|[1-2][0-9]|3[0-2])$/, Xt = /^(([0-9a-fA-F]{1,4}:){7}[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,7}:|([0-9a-fA-F]{1,4}:){1,6}:[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,5}(:[0-9a-fA-F]{1,4}){1,2}|([0-9a-fA-F]{1,4}:){1,4}(:[0-9a-fA-F]{1,4}){1,3}|([0-9a-fA-F]{1,4}:){1,3}(:[0-9a-fA-F]{1,4}){1,4}|([0-9a-fA-F]{1,4}:){1,2}(:[0-9a-fA-F]{1,4}){1,5}|[0-9a-fA-F]{1,4}:((:[0-9a-fA-F]{1,4}){1,6})|:((:[0-9a-fA-F]{1,4}){1,7}|:))\/(12[0-8]|1[01][0-9]|[1-9]?[0-9])$/, Zt = /^$|^(?:[0-9a-zA-Z+/]{4})*(?:(?:[0-9a-zA-Z+/]{2}==)|(?:[0-9a-zA-Z+/]{3}=))?$/, Qt = /^(?:[A-Za-z0-9_-]{4})*(?:[A-Za-z0-9_-]{2,3})?$/, $t = /^https?$/, en = /^\+[1-9]\d{6,14}$/, tn = "(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))";
function nn(e) {
	return RegExp(`^${e}$`);
}
var rn = /*@__PURE__*/ nn(tn);
function an(e) {
	let t = "(?:[01]\\d|2[0-3]):[0-5]\\d";
	return typeof e.precision == "number" ? e.precision === -1 ? `${t}` : e.precision === 0 ? `${t}:[0-5]\\d` : `${t}:[0-5]\\d\\.\\d{${e.precision}}` : e.seconds ? `${t}:[0-5]\\d(?:\\.\\d+)?` : `${t}(?::[0-5]\\d(?:\\.\\d+)?)?`;
}
function on(e) {
	return RegExp(`^${an(e)}$`);
}
function sn(e) {
	let t = ["Z"];
	e.offset && t.push("([+-](?:[01]\\d|2[0-3]):[0-5]\\d)");
	let n = `${an({
		precision: e.precision,
		seconds: !0
	})}(?:${t.join("|")})`, r = e.local ? `${n}|${an({ precision: e.precision })}` : n;
	return RegExp(`^${tn}T(?:${r})$`);
}
var cn = /^[\s\S]{0,}$/, ln = /^-?\d+$/, un = /^-?\d+(?:\.\d+)?$/, dn = /^(?:true|false)$/i, fn = /^[^A-Z]*$/, pn = /^[^a-z]*$/, D = /*@__PURE__*/ w("$ZodCheck", (e, t) => {
	var n;
	e._zod ??= {}, e._zod.def = t, (n = e._zod).onattach ?? (n.onattach = []);
}), mn = (e) => {
	let t = e.value;
	return !te(t) && t.length !== void 0;
}, hn = {
	number: "number",
	bigint: "bigint",
	object: "date"
}, gn = /*@__PURE__*/ w("$ZodCheckLessThan", (e, t) => {
	D.init(e, t);
	let n = hn[typeof t.value];
	e._zod.check = (r) => {
		(t.inclusive ? r.value <= t.value : r.value < t.value) || r.issues.push({
			origin: hn[typeof r.value] ?? n,
			code: "too_big",
			maximum: typeof t.value == "object" ? t.value.getTime() : t.value,
			input: r.value,
			inclusive: t.inclusive,
			inst: e,
			continue: !t.abort
		});
	};
}), _n = /*@__PURE__*/ w("$ZodCheckGreaterThan", (e, t) => {
	D.init(e, t);
	let n = hn[typeof t.value];
	e._zod.check = (r) => {
		(t.inclusive ? r.value >= t.value : r.value > t.value) || r.issues.push({
			origin: hn[typeof r.value] ?? n,
			code: "too_small",
			minimum: typeof t.value == "object" ? t.value.getTime() : t.value,
			input: r.value,
			inclusive: t.inclusive,
			inst: e,
			continue: !t.abort
		});
	};
}), vn = /*@__PURE__*/ w("$ZodCheckMultipleOf", (e, t) => {
	D.init(e, t), e._zod.check = (n) => {
		if (typeof n.value != typeof t.value) throw Error("Cannot mix number and bigint in multiple_of check.");
		(typeof n.value == "bigint" ? t.value !== BigInt(0) && n.value % t.value === BigInt(0) : re(n.value, t.value) === 0) || n.issues.push({
			origin: typeof n.value,
			code: "not_multiple_of",
			divisor: t.value,
			input: n.value,
			inst: e,
			continue: !t.abort
		});
	};
}), yn = /*@__PURE__*/ w("$ZodCheckNumberFormat", (e, t) => {
	D.init(e, t), t.format = t.format || "float64";
	let n = t.format?.includes("int"), r = n ? "int" : "number", [i, a] = xe[t.format];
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
}), bn = /*@__PURE__*/ w("$ZodCheckMaxLength", (e, t) => {
	var n;
	D.init(e, t), (n = e._zod.def).when ?? (n.when = mn), e._zod.check = (n) => {
		let r = n.value, i = r.length;
		if ((typeof r == "string" && i > t.maximum ? ze(r) : i) <= t.maximum) return;
		let a = Be(r);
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
}), xn = /*@__PURE__*/ w("$ZodCheckMinLength", (e, t) => {
	var n;
	D.init(e, t), (n = e._zod.def).when ?? (n.when = mn), e._zod.check = (n) => {
		let r = n.value, i = r.length;
		if ((typeof r == "string" && i >= t.minimum && i < t.minimum * 2 ? ze(r) : i) >= t.minimum) return;
		let a = Be(r);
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
}), Sn = /*@__PURE__*/ w("$ZodCheckLengthEquals", (e, t) => {
	var n;
	D.init(e, t), (n = e._zod.def).when ?? (n.when = mn), e._zod.check = (n) => {
		let r = n.value, i = r.length, a = typeof r == "string" && i >= t.length && i <= t.length * 2 ? ze(r) : i;
		if (a === t.length) return;
		let o = Be(r), s = a > t.length;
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
}), Cn = /*@__PURE__*/ w("$ZodCheckStringFormat", (e, t) => {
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
}), wn = /*@__PURE__*/ w("$ZodCheckRegex", (e, t) => {
	Cn.init(e, t), e._zod.check = (n) => {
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
}), Tn = /*@__PURE__*/ w("$ZodCheckLowerCase", (e, t) => {
	t.pattern ??= fn, Cn.init(e, t);
}), En = /*@__PURE__*/ w("$ZodCheckUpperCase", (e, t) => {
	t.pattern ??= pn, Cn.init(e, t);
}), Dn = /*@__PURE__*/ w("$ZodCheckIncludes", (e, t) => {
	D.init(e, t);
	let n = _e(t.includes);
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
}), On = /*@__PURE__*/ w("$ZodCheckStartsWith", (e, t) => {
	D.init(e, t);
	let n = RegExp(`^${_e(t.prefix)}.*`);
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
}), kn = /*@__PURE__*/ w("$ZodCheckEndsWith", (e, t) => {
	D.init(e, t);
	let n = RegExp(`.*${_e(t.suffix)}$`);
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
}), An = /*@__PURE__*/ w("$ZodCheckOverwrite", (e, t) => {
	D.init(e, t), e._zod.check = (e) => {
		e.value = t.tx(e.value);
	};
}), jn = class {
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
}, Mn = {
	major: 4,
	minor: 6,
	patch: 7
}, O = /*@__PURE__*/ w("$ZodType", (e, t) => {
	var n;
	e ??= {}, e._zod.def = t, e._zod.bag = e._zod.bag || {}, e._zod.version = Mn;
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
					if (Me(t) || !o._zod.def.when(t)) continue;
				} else if (i) continue;
				let n = t.issues.length, s = o._zod.check(t);
				if (s instanceof Promise && r?.async === !1) throw new it();
				if (a || s instanceof Promise) a = (a ?? Promise.resolve()).then(async () => {
					await s, t.issues.length !== n && (Ie(t.issues, n, e), i ||= x(t, n));
				});
				else {
					if (t.issues.length === n) continue;
					Ie(t.issues, n, e), i ||= x(t, n);
				}
			}
			return a ? a.then(() => t) : t;
		}, n = (n, r, a) => {
			if (x(n)) return n.aborted = !0, n;
			let o = t(r, i, a);
			if (o instanceof Promise) {
				if (a.async === !1) throw new it();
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
				if (a.async === !1) throw new it();
				return o.then((e) => t(e, i, a));
			}
			return t(o, i, a);
		};
	}
}, {
	get "~standard"() {
		return We(this, "~standard", Fn(this));
	},
	set "~standard"(e) {
		S(this, "~standard", e);
	}
}), Nn = (e, t) => e.issues.length ? { issues: e.issues.map((e) => Le(e, t, E())) } : { value: e.value };
async function Pn(e, t) {
	let n = { async: !0 };
	return Nn(await e._zod.run({
		value: t,
		issues: []
	}, n), n);
}
function Fn(e) {
	return {
		validate: (t) => {
			let n = { async: !1 };
			try {
				let r = e._zod.run({
					value: t,
					issues: []
				}, n);
				if (!(r instanceof Promise)) return Nn(r, n);
			} catch {}
			return Pn(e, t);
		},
		vendor: "zod",
		version: 1
	};
}
var In = /*@__PURE__*/ w("$ZodString", (e, t) => {
	O.init(e, t), e._zod.pattern = t.pattern ?? cn, e._zod.parse = (n, r) => {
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
	Cn.init(e, t), In.init(e, t);
}), Ln = /*@__PURE__*/ w("$ZodGUID", (e, t) => {
	t.pattern ??= Ht, k.init(e, t);
}), Rn = /*@__PURE__*/ w("$ZodUUID", (e, t) => {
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
		t.pattern ??= Ut(e);
	} else t.pattern ??= Ut();
	k.init(e, t);
}), zn = /*@__PURE__*/ w("$ZodEmail", (e, t) => {
	t.pattern ??= Wt, k.init(e, t);
});
function Bn(e) {
	try {
		return typeof URL < "u" && typeof URL.canParse == "function" ? URL.canParse(e) : (new URL(e), !0);
	} catch {
		return !1;
	}
}
function Vn(e, t) {
	return !("normalize" in t) && !("hostname" in t) && !("protocol" in t) ? Bn(e) || 2 : Hn(e, t);
}
function Hn(e, t) {
	if (!t.normalize && t.protocol?.source === $t.source && !/^https?:\/\//i.test(e)) return 1;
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
var Un = /[\t\n\r]/g;
function Wn(e) {
	return e.replace(Un, "");
}
function Gn(e, t) {
	return t.lastIndex = 0, t.test(e.hostname);
}
function Kn(e, t) {
	return t.lastIndex = 0, t.test(e.protocol.endsWith(":") ? e.protocol.slice(0, -1) : e.protocol);
}
var qn = /*@__PURE__*/ w("$ZodURL", (e, t) => {
	k.init(e, t), e._zod.check = (n) => {
		try {
			let r = n.value.trim(), i = Vn(r, t);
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
				n.value = Wn(r);
				return;
			}
			t.hostname && !Gn(i, t.hostname) && n.issues.push({
				code: "invalid_format",
				format: "url",
				note: "Invalid hostname",
				pattern: t.hostname.source,
				input: n.value,
				inst: e,
				continue: !t.abort
			}), t.protocol && !Kn(i, t.protocol) && n.issues.push({
				code: "invalid_format",
				format: "url",
				note: "Invalid protocol",
				pattern: t.protocol.source,
				input: n.value,
				inst: e,
				continue: !t.abort
			}), n.value = t.normalize ? i.href : Wn(r);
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
}), Jn = /*@__PURE__*/ w("$ZodEmoji", (e, t) => {
	t.pattern ??= Kt(), k.init(e, t);
}), Yn = /*@__PURE__*/ w("$ZodNanoID", (e, t) => {
	if (t.length !== void 0 && (!Number.isInteger(t.length) || t.length < 1)) throw Error(`Invalid nanoid length: ${t.length}`);
	t.pattern ??= t.length === void 0 ? zt : Bt(t.length), k.init(e, t);
}), Xn = /*@__PURE__*/ w("$ZodCUID", (e, t) => {
	t.pattern ??= Pt, k.init(e, t);
}), Zn = /*@__PURE__*/ w("$ZodCUID2", (e, t) => {
	t.pattern ??= Ft, k.init(e, t);
}), Qn = /*@__PURE__*/ w("$ZodULID", (e, t) => {
	t.pattern ??= It, k.init(e, t);
}), $n = /*@__PURE__*/ w("$ZodXID", (e, t) => {
	t.pattern ??= Lt, k.init(e, t);
}), er = /*@__PURE__*/ w("$ZodKSUID", (e, t) => {
	t.pattern ??= Rt, k.init(e, t);
}), tr = /*@__PURE__*/ w("$ZodISODateTime", (e, t) => {
	t.pattern ??= sn(t), k.init(e, t);
}), nr = /*@__PURE__*/ w("$ZodISODate", (e, t) => {
	t.pattern ??= rn, k.init(e, t);
}), rr = /*@__PURE__*/ w("$ZodISOTime", (e, t) => {
	t.pattern ??= on(t), k.init(e, t);
}), ir = /*@__PURE__*/ w("$ZodISODuration", (e, t) => {
	t.pattern ??= Vt, k.init(e, t);
}), ar = /*@__PURE__*/ w("$ZodIPv4", (e, t) => {
	t.pattern ??= qt, k.init(e, t);
}), or = /^[0-9a-fA-F:.]+$/;
function sr(e) {
	return or.test(e) ? Bn(`http://[${e}]`) : !1;
}
var cr = /*@__PURE__*/ w("$ZodIPv6", (e, t) => {
	t.pattern ??= Jt, k.init(e, t), e._zod.check = (n) => {
		sr(n.value) || n.issues.push({
			code: "invalid_format",
			format: "ipv6",
			input: n.value,
			inst: e,
			continue: !t.abort
		});
	};
}), lr = /*@__PURE__*/ w("$ZodCIDRv4", (e, t) => {
	t.pattern ??= Yt, k.init(e, t);
});
function ur(e) {
	let t = e.split("/");
	if (t.length !== 2) return !1;
	let [n, r] = t;
	if (!r) return !1;
	let i = Number(r);
	return `${i}` !== r || i < 0 || i > 128 ? !1 : sr(n);
}
var dr = /*@__PURE__*/ w("$ZodCIDRv6", (e, t) => {
	t.pattern ??= Xt, k.init(e, t), e._zod.check = (n) => {
		ur(n.value) || n.issues.push({
			code: "invalid_format",
			format: "cidrv6",
			input: n.value,
			inst: e,
			continue: !t.abort
		});
	};
});
function fr(e) {
	if (e === "") return !0;
	if (/\s/.test(e) || e.length % 4 != 0) return !1;
	try {
		return atob(e), !0;
	} catch {
		return !1;
	}
}
var pr = /^[0-9a-zA-Z+/]*={0,2}$/, mr = /*@__PURE__*/ w("$ZodBase64", (e, t) => {
	t.pattern ??= pr, k.init(e, t), e._zod.check = (n) => {
		fr(n.value) || n.issues.push({
			code: "invalid_format",
			format: "base64",
			input: n.value,
			inst: e,
			continue: !t.abort
		});
	};
}), hr = /^[A-Za-z0-9_-]*$/;
function gr(e) {
	if (!hr.test(e)) return !1;
	let t = e.replace(/[-_]/g, (e) => e === "-" ? "+" : "/");
	return fr(t.padEnd(Math.ceil(t.length / 4) * 4, "="));
}
var _r = /*@__PURE__*/ w("$ZodBase64URL", (e, t) => {
	t.pattern ??= hr, k.init(e, t), e._zod.check = (n) => {
		gr(n.value) || n.issues.push({
			code: "invalid_format",
			format: "base64url",
			input: n.value,
			inst: e,
			continue: !t.abort
		});
	};
}), vr = /*@__PURE__*/ w("$ZodE164", (e, t) => {
	t.pattern ??= en, k.init(e, t);
});
function yr(e, t = null) {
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
var br = /*@__PURE__*/ w("$ZodJWT", (e, t) => {
	k.init(e, t), e._zod.check = (n) => {
		yr(n.value, t.alg) || n.issues.push({
			code: "invalid_format",
			format: "jwt",
			input: n.value,
			inst: e,
			continue: !t.abort
		});
	};
}), xr = /*@__PURE__*/ w("$ZodNumber", (e, t) => {
	O.init(e, t), e._zod.pattern = un, e._zod.parse = (n, r) => {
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
}), Sr = /*@__PURE__*/ w("$ZodNumberFormat", (e, t) => {
	yn.init(e, t), xr.init(e, t);
}), Cr = /*@__PURE__*/ w("$ZodBoolean", (e, t) => {
	O.init(e, t), e._zod.pattern = dn, e._zod.parse = (n, r) => {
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
}), wr = /*@__PURE__*/ w("$ZodUnknown", (e, t) => {
	O.init(e, t), e._zod.parse = (e) => e;
}), Tr = /*@__PURE__*/ w("$ZodNever", (e, t) => {
	O.init(e, t), e._zod.parse = (t, n) => (t.issues.push({
		expected: "never",
		code: "invalid_type",
		input: t.value,
		inst: e
	}), t);
});
function Er(e, t) {
	let n = Fe(e._zod.def.checks);
	if (!n.length) return;
	let r = Math.min(...n.map((e) => e[0])), i = e._zod.parse;
	e._zod.parse = (n, a) => {
		let o = t(n.value);
		if (o > r && !a?.skipChecks && a?.direction !== "backward") {
			for (let [t, r] of Fe(e._zod.def.checks)) if (o > t && r._zod.def.when(n)) {
				let t = n.issues.length;
				return r._zod.check(n), n.issues[t].continue = !1, Ie(n.issues, t, e), n;
			}
		}
		return i(n, a);
	};
}
var Dr = (e) => Array.isArray(e) ? e.length : -1;
function Or(e, t, n) {
	e.issues.length && t.issues.push(...Ne(n, e.issues)), t.value[n] = e.value;
}
var kr = /*@__PURE__*/ w("$ZodArray", (e, t) => {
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
			if (c instanceof Promise) o.push(c.then((t) => Or(t, r, e)));
			else if (Or(c, r, e), s && c.issues.length !== 0 && x(c)) break;
		}
		return o.length ? Promise.all(o).then(() => r) : r;
	}, Er(e, Dr);
});
function Ar(e, t, n, r, i, a) {
	let o = n in r, s = a === "optional";
	if (o || !s || i !== "optional") {
		if (e.issues.length) {
			if (i !== void 0 && s && !o) return;
			t.issues.push(...Ne(n, e.issues));
		}
		!o && i === void 0 ? e.issues.length || t.issues.push({
			code: "invalid_type",
			expected: "nonoptional",
			input: void 0,
			path: [n]
		}) : e.value === void 0 ? (o || i === "defaulted" && !s) && (t.value[n] = void 0) : t.value[n] = e.value;
	}
}
var jr = [];
function Mr(e) {
	let t = Object.keys(e.shape), n = Object.getOwnPropertySymbols(e.shape), r = n.length ? n : jr, i = r.length ? [...t, ...r] : t;
	for (let t of i) if (!e.shape?.[t]?._zod?.traits?.has("$ZodType")) throw Error(`Invalid element at key "${String(t)}": expected a Zod schema`);
	let a = be(e.shape);
	return {
		...e,
		allKeys: i,
		symbolKeys: r,
		keySet: new Set(t),
		numKeys: t.length,
		optionalKeys: new Set(a)
	};
}
function Nr(e, t, n, r, i, a, o) {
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
		a instanceof Promise ? e.push(a.then((e) => Ar(e, n, i, t, d, f))) : Ar(a, n, i, t, d, f);
	}
	return s.length && n.issues.push({
		code: "unrecognized_keys",
		keys: s,
		input: t,
		inst: a,
		continue: !0
	}), e.length ? Promise.all(e).then(() => n) : n;
}
var Pr = /*@__PURE__*/ w("$ZodObject", (e, t) => {
	O.init(e, t);
	let n = Object.getOwnPropertyDescriptor(t, "shape"), r = n?.get ? n.get.raw : t.shape ?? {};
	if (r) {
		let e = () => {
			let n = { ...r };
			return Object.defineProperty(t, "shape", { value: n }), e.raw = n, n;
		};
		e.raw = r, Object.defineProperty(t, "shape", { get: e });
	}
	let i = ee(() => Mr(t));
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
	let a = fe, o = t.catchall, s, c = T.memoizer;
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
			s instanceof Promise ? l.push(s.then((n) => Ar(n, t, e, r, a, o))) : Ar(s, t, e, r, a, o);
		}
		return o ? Nr(l, r, t, n, i.value, e, d === !0) : l.length ? Promise.all(l).then(() => t) : t;
	};
}), Fr = /*@__PURE__*/ w("$ZodObjectJIT", (e, t) => {
	Pr.init(e, t);
	let n = e._zod.parse, r = ee(() => Mr(t)), i = T.memoizer, a = (t) => {
		let n = r.value, a = n.symbolKeys, o = new jn(["payload", "ctx"], {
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
			let n = l[e], r = typeof e == "symbol" ? `syms[${a.indexOf(e)}]` : le(e), i = `${r} in input`, u = t[e], d = u?._zod?.optin, f = d !== void 0, p = u?._zod?.optout === "optional";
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
	}, o, s = fe, c = !T.jitless, l = c && pe.value, u = t.catchall, d;
	e._zod.parse = (i, f) => {
		d ??= r.value;
		let p = i.value;
		return s(p) ? c && l && f?.async === !1 && f.jitless !== !0 ? (o ||= a(t.shape), i = o(i, f), u ? Nr([], p, i, f, d, e, f?.abortEarly === !0) : i) : n(i, f) : (i.issues.push({
			expected: "object",
			code: "invalid_type",
			input: p,
			inst: e
		}), i);
	};
});
function Ir(e, t, n, r) {
	for (let n of e) if (n.issues.length === 0) return t.value = n.value, t;
	let i = e.filter((e) => !x(e));
	return i.length === 1 ? (t.value = i[0].value, i[0]) : (t.issues.push({
		code: "invalid_union",
		input: t.value,
		inst: n,
		errors: e.map((e) => e.issues.map((e) => Le(e, r, E())))
	}), t);
}
var Lr = /*@__PURE__*/ w("$ZodUnion", (e, t) => {
	O.init(e, t), C(e, "optin", (e) => e.def.options.some((e) => e._zod.optin === "defaulted") ? "defaulted" : e.def.options.some((e) => e._zod.optin !== void 0) ? "optional" : void 0), C(e, "optout", (e) => e.def.options.some((e) => e._zod.optout === "optional") ? "optional" : void 0), C(e, "values", (e) => {
		if (e.def.options.every((e) => e._zod.values)) return new Set(e.def.options.flatMap((e) => Array.from(e._zod.values)));
	}), C(e, "pattern", (e) => {
		if (e.def.options.every((e) => e._zod.pattern)) {
			let t = e.def.options.map((e) => e._zod.pattern);
			return RegExp(`^(${t.map((e) => ne(e.source)).join("|")})$`);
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
		return a ? Promise.all(o).then((t) => Ir(t, r, e, i)) : Ir(o, r, e, i);
	};
});
function Rr(e) {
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
var zr = /*@__PURE__*/ w("$ZodDiscriminatedUnion", (e, t) => {
	t.inclusive = !1, Lr.init(e, t);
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
		let r = ie(e._zod.def);
		if (r && !Object.prototype.hasOwnProperty.call(r, t.discriminator)) throw Error(`Invalid discriminated union option at index "${n}"`);
	});
	let r = ee(() => Rr(t));
	e._zod.parse = (i, a) => {
		let o = i.value;
		if (!fe(o)) return i.issues.push({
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
}), Br = /*@__PURE__*/ w("$ZodIntersection", (e, t) => {
	O.init(e, t), e._zod.parse = (e, n) => {
		let r = e.value, i = t.left._zod.run({
			value: r,
			issues: []
		}, n), a = t.right._zod.run({
			value: r,
			issues: []
		}, n);
		return i instanceof Promise || a instanceof Promise ? Promise.all([i, a]).then(([t, n]) => Hr(e, t, n)) : Hr(e, i, a);
	};
});
function Vr(e, t) {
	if (e === t || e instanceof Date && t instanceof Date && +e == +t) return {
		valid: !0,
		data: e
	};
	if (me(e) && me(t)) {
		let n = Object.keys(t), r = Object.keys(e).filter((e) => n.indexOf(e) !== -1), i = {
			...e,
			...t
		};
		Object.prototype.hasOwnProperty.call(i, "__proto__") && delete i.__proto__;
		for (let n of r) {
			if (n === "__proto__") continue;
			let r = Vr(e[n], t[n]);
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
			let i = Vr(e[r], t[r]);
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
function Hr(e, t, n) {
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
	let c = Vr(t.value, n.value);
	if (!c.valid) {
		if (x(e)) return e;
		throw Error(`Unmergable intersection. Error path: ${JSON.stringify(c.mergeErrorPath)}`);
	}
	return e.value = c.data, e;
}
var Ur = /*@__PURE__*/ w("$ZodTuple", (e, t) => {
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
		let s = [], c = Wr(n, "optin"), l = Wr(n, "optout");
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
				r instanceof Promise ? s.push(r.then((t) => Gr(t, i, e))) : Gr(r, i, e);
			}
		}
		return s.length ? Promise.all(s).then(() => Kr(u, i, n, o, l)) : Kr(u, i, n, o, l);
	};
});
function Wr(e, t) {
	for (let n = e.length - 1; n >= 0; n--) if (!(t === "optin" ? e[n]._zod.optin !== void 0 : e[n]._zod.optout === "optional")) return n + 1;
	return 0;
}
function Gr(e, t, n) {
	e.issues.length && t.issues.push(...Ne(n, e.issues)), t.value[n] = e.value;
}
function Kr(e, t, n, r, i) {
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
			t.issues.push(...Ne(a, o.issues));
		}
		t.value[a] = o.value;
	}
	for (let e = t.value.length - 1; e >= r.length && n[e]._zod.optout === "optional" && t.value[e] === void 0; e--) t.value.length = e;
	return t;
}
var qr = /*@__PURE__*/ w("$ZodRecord", (e, t) => {
	O.init(e, t);
	let n = T.memoizer;
	n?.attach(e), e._zod.parse = (r, i) => {
		let a = r.value;
		if (!me(a)) return r.issues.push({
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
						issues: s.issues.map((e) => Le(e, i, E())),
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
					e.issues.length && r.issues.push(...Ne(n, e.issues)), r.value[l] = e.value;
				})) : (u.issues.length && r.issues.push(...Ne(n, u.issues)), r.value[l] = u.value);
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
				if (typeof n == "string" && un.test(n) && l.issues.length) {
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
						issues: l.issues.map((e) => Le(e, i, E())),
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
					e.issues.length && r.issues.push(...Ne(n, e.issues)), r.value[u] = e.value;
				})) : (d.issues.length && r.issues.push(...Ne(n, d.issues)), r.value[u] = d.value);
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
}), Jr = /*@__PURE__*/ w("$ZodEnum", (e, t) => {
	O.init(e, t);
	let n = p(t.entries), r = new Set(n);
	e._zod.values = r, C(e, "pattern", (e) => {
		let t = p(e.def.entries).filter((e) => ge.has(typeof e));
		return RegExp(t.length ? `^(${t.map((e) => _e(e.toString())).join("|")})$` : "^[^\\s\\S]$");
	}), e._zod.parse = (t, i) => {
		let a = t.value;
		return r.has(a) || t.issues.push({
			code: "invalid_value",
			values: n,
			input: a,
			inst: e
		}), t;
	};
}), Yr = /*@__PURE__*/ w("$ZodLiteral", (e, t) => {
	O.init(e, t);
	let n = new Set(t.values);
	e._zod.values = n, C(e, "pattern", (e) => {
		let t = e.def.values;
		return RegExp(t.length ? `^(${t.map((e) => typeof e == "string" ? _e(e) : e ? _e(e.toString()) : String(e)).join("|")})$` : "^[^\\s\\S]$");
	}), e._zod.parse = (r, i) => {
		let a = r.value;
		return n.has(a) || r.issues.push({
			code: "invalid_value",
			values: t.values,
			input: a,
			inst: e
		}), r;
	};
}), Xr = /*@__PURE__*/ w("$ZodTransform", (e, t) => {
	O.init(e, t), e._zod.optin = "optional", T.memoizer?.guard(e), e._zod.parse = (n, r) => {
		if (r.direction === "backward") throw new at(e.constructor.name);
		let i = t.transform(n.value, n);
		if (r.async) return (i instanceof Promise ? i : Promise.resolve(i)).then((e) => (n.value = e, n));
		if (i instanceof Promise) throw new it();
		return n.value = i, n;
	};
});
function Zr(e, t) {
	return e.value = t.issues.length ? void 0 : t.value, e;
}
var Qr = /*@__PURE__*/ w("$ZodOptional", (e, t) => {
	O.init(e, t), C(e, "optin", (e) => e.def.innerType._zod.optin === "defaulted" ? "defaulted" : "optional"), e._zod.optout = "optional", C(e, "values", (e) => {
		let t = e.def.innerType._zod.values;
		return t ? /* @__PURE__ */ new Set([...t, void 0]) : void 0;
	}), C(e, "pattern", (e) => {
		let t = e.def.innerType._zod.pattern;
		return t ? RegExp(`^(${ne(t.source)})?$`) : void 0;
	}), e._zod.parse = (e, n) => {
		if (e.value === void 0) {
			if (t.innerType._zod.optin !== "defaulted") return e;
			let r = t.innerType._zod.run({
				value: e.value,
				issues: []
			}, n);
			return r instanceof Promise ? r.then((t) => Zr(e, t)) : Zr(e, r);
		}
		return t.innerType._zod.run(e, n);
	};
}), $r = /*@__PURE__*/ w("$ZodExactOptional", (e, t) => {
	Qr.init(e, t), C(e, "values", (e) => e.def.innerType._zod.values), C(e, "pattern", (e) => e.def.innerType._zod.pattern), e._zod.parse = (e, n) => t.innerType._zod.run(e, n);
}), ei = /*@__PURE__*/ w("$ZodNullable", (e, t) => {
	O.init(e, t), C(e, "optin", (e) => e.def.innerType._zod.optin), C(e, "optout", (e) => e.def.innerType._zod.optout), C(e, "pattern", (e) => {
		let t = e.def.innerType._zod.pattern;
		return t ? RegExp(`^(${ne(t.source)}|null)$`) : void 0;
	}), C(e, "values", (e) => e.def.innerType._zod.values ? /* @__PURE__ */ new Set([...e.def.innerType._zod.values, null]) : void 0), e._zod.parse = (e, n) => e.value === null ? e : t.innerType._zod.run(e, n);
}), ti = /*@__PURE__*/ w("$ZodDefault", (e, t) => {
	O.init(e, t), e._zod.optin = "defaulted", C(e, "values", (e) => e.def.innerType._zod.values), e._zod.parse = (e, n) => {
		if (n.direction === "backward") return t.innerType._zod.run(e, n);
		if (e.value === void 0) return e.value = t.defaultValue, e;
		let r = t.innerType._zod.run(e, n);
		return r instanceof Promise ? r.then((e) => ni(e, t)) : ni(r, t);
	};
});
function ni(e, t) {
	return e.value === void 0 && (e.value = t.defaultValue), e;
}
var ri = /*@__PURE__*/ w("$ZodPrefault", (e, t) => {
	O.init(e, t), e._zod.optin = "defaulted", C(e, "values", (e) => e.def.innerType._zod.values), e._zod.parse = (e, n) => (n.direction === "backward" || e.value === void 0 && (e.value = t.defaultValue), t.innerType._zod.run(e, n));
}), ii = /*@__PURE__*/ w("$ZodNonOptional", (e, t) => {
	O.init(e, t), C(e, "values", (e) => {
		let t = e.def.innerType._zod.values;
		return t ? new Set([...t].filter((e) => e !== void 0)) : void 0;
	}), e._zod.parse = (n, r) => {
		let i = t.innerType._zod.run(n, r);
		return i instanceof Promise ? i.then((t) => ai(t, e)) : ai(i, e);
	};
});
function ai(e, t) {
	return !e.issues.length && e.value === void 0 && e.issues.push({
		code: "invalid_type",
		expected: "nonoptional",
		input: e.value,
		inst: t
	}), e;
}
function oi(e, t, n, r) {
	return t.issues.length ? (e.value = n.catchValue({
		...t,
		value: e.value,
		error: { issues: t.issues.map((e) => Le(e, r, E())) },
		input: e.value
	}), e) : (e.value = t.value, t.memo && (e.memo = !0), e);
}
var si = /*@__PURE__*/ w("$ZodCatch", (e, t) => {
	O.init(e, t), C(e, "optin", (e) => e.def.innerType._zod.optin === "defaulted" ? "defaulted" : "optional"), C(e, "optout", (e) => e.def.innerType._zod.optout), C(e, "values", (e) => e.def.innerType._zod.values), e._zod.parse = (e, n) => {
		if (n.direction === "backward") return t.innerType._zod.run(e, n);
		let r = t.innerType._zod.run({
			value: e.value,
			issues: []
		}, n);
		return r instanceof Promise ? r.then((r) => oi(e, r, t, n)) : oi(e, r, t, n);
	};
}), ci = /*@__PURE__*/ w("$ZodPipe", (e, t) => {
	O.init(e, t), C(e, "values", (e) => e.def.in._zod.values), C(e, "optin", (e) => e.def.in._zod.optin), C(e, "optout", (e) => e.def.out._zod.optout), C(e, "propValues", (e) => e.def.in._zod.propValues), e._zod.parse = (e, n) => {
		if (n.direction === "backward") {
			let r = t.out._zod.run(e, n);
			return r instanceof Promise ? r.then((e) => li(e, t.in, n)) : li(r, t.in, n);
		}
		let r = t.in._zod.run(e, n);
		return r instanceof Promise ? r.then((e) => li(e, t.out, n)) : li(r, t.out, n);
	};
});
function li(e, t, n) {
	return e.issues.some((e) => e.code !== "unrecognized_keys") ? (e.aborted = !0, e) : t._zod.run({
		value: e.value,
		issues: e.issues
	}, n);
}
var ui = /*@__PURE__*/ w("$ZodReadonly", (e, t) => {
	O.init(e, t), C(e, "propValues", (e) => e.def.innerType._zod.propValues), C(e, "values", (e) => e.def.innerType._zod.values), C(e, "optin", (e) => e.def.innerType?._zod?.optin), C(e, "optout", (e) => e.def.innerType?._zod?.optout), e._zod.parse = (e, n) => {
		if (n.direction === "backward") return t.innerType._zod.run(e, n);
		let r = t.innerType._zod.run(e, n);
		return r instanceof Promise ? r.then(di) : di(r);
	};
});
function di(e) {
	return e.memo || (e.value = Object.freeze(e.value)), e;
}
var fi = /*@__PURE__*/ w("$ZodCustom", (e, t) => {
	D.init(e, t), O.init(e, t), e._zod.parse = (e, t) => e, e._zod.check = (n) => {
		let r = n.value, i = t.fn(r);
		if (i instanceof Promise) return i.then((t) => pi(t, n, r, e));
		pi(i, n, r, e);
	};
});
function pi(e, t, n, r) {
	if (!e) {
		let e = {
			code: "custom",
			input: n,
			inst: r,
			path: [...r._zod.def.path ?? []],
			continue: !r._zod.def.abort
		};
		r._zod.def.params && (e.params = r._zod.def.params), t.issues.push(He(e));
	}
}
// node_modules/zod/v4/core/memoizer.js
var mi = class extends Error {
	constructor() {
		super("Cannot parse a reference cycle that closes through a transform"), this.name = "ZodCyclicError";
	}
}, hi = "~memo", gi = [];
function _i(e) {
	return typeof e == "object" && !!e;
}
function vi(e) {
	return e.map((e) => e.path ? {
		...e,
		path: e.path.slice()
	} : { ...e });
}
var yi = /*@__PURE__*/ new WeakMap(), bi = 0, xi = 1, Si = 2;
function Ci(e, t, n) {
	let r = yi.get(e);
	if (r !== void 0) return r ? Si : bi;
	if (t.has(e)) return Si;
	t.add(e);
	let i = bi, a = (e) => {
		if (i !== Si && e?._zod) {
			let r = Ci(e, t, n);
			r > i && (i = r);
		}
	}, o = (e, r) => {
		let i = bi;
		for (let a of Reflect.ownKeys(e)) {
			let o = Object.getOwnPropertyDescriptor(e, a);
			if (r && !o.enumerable) continue;
			let s = o.get ? xi : o.value?._zod ? Ci(o.value, t, n) : bi;
			s > i && (i = s);
		}
		return i;
	}, s = (e) => {
		e > i && (i = e);
	}, c = e._zod.def;
	switch (c.type) {
		case "object": {
			let e = ie(c);
			s(e ? o(e, !0) : xi), a(c.catchall);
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
			s(r ? Ci(r, t, !1) : xi);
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
	return t.delete(e), wi(e, i);
}
function wi(e, t) {
	return t !== xi && yi.set(e, t === Si), t;
}
function Ti(e, t) {
	let n = e.buckets.get(t);
	return n || (n = /* @__PURE__ */ new WeakMap(), e.buckets.set(t, n)), n;
}
var Ei, Di = [], Oi = {
	alloc(e, t, n) {
		let r = Ei;
		if (!r) return n;
		Ei = void 0;
		let i = {
			value: n,
			issues: null
		};
		return r.set(t.value, i), Di.push(i), n;
	},
	guard(e) {
		var t;
		(t = e._zod).deferred ?? (t.deferred = []), e._zod.deferred.push(() => {
			let t = e._zod.parse, n = (e, n) => {
				if (n.direction !== "backward" && Ai(n, e.value)) throw new mi();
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
					let i = Ci(e, /* @__PURE__ */ new Set(), !1);
					if (i === bi) return e._zod.parse = t, e._zod.run === o && (e._zod.run = t), t(s, c);
					i === Si || r ? n = !0 : r = !0;
				}
				let l = s.value;
				if (!_i(l)) return t(s, c);
				let u = c[hi];
				u || (u = {
					buckets: /* @__PURE__ */ new WeakMap(),
					backEdges: void 0
				}, c[hi] = u);
				let d;
				i === c ? d = a : (d = Ti(u, e), i = c, a = d);
				let f = d.get(l);
				if (f) return s.value = f.value, f.issues ? f.issues.length && s.issues.push(...vi(f.issues)) : (s.memo = !0, u.backEdges ?? (u.backEdges = /* @__PURE__ */ new WeakSet()), u.backEdges.add(f.value)), s;
				Ei = d;
				let p = Di.length, m = t(s, c);
				Ei = void 0;
				let h = Di.length > p ? Di.pop() : void 0;
				return m instanceof Promise ? m.then((e) => (h && (h.issues = e.issues.length ? vi(e.issues) : gi), e)) : (h && (h.issues = m.issues.length ? vi(m.issues) : gi), m);
			};
			e._zod.parse = o, e._zod.run === t && (e._zod.run = o);
		});
	}
};
function ki() {
	return Oi;
}
function Ai(e, t) {
	let n = e[hi]?.backEdges;
	return n !== void 0 && _i(t) && n.has(t);
}
// node_modules/zod/v4/locales/en.js
var ji = () => {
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
			case "invalid_type": return `Invalid input: expected ${i(e.expected)}, received ${i(Ve(e.input), e.input)}`;
			case "invalid_value": return e.values.length === 1 ? `Invalid input: expected ${ye(e.values[0])}` : `Invalid option: expected one of ${m(e.values, "|")}`;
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
			case "unrecognized_keys": return `Unrecognized key${e.keys.length > 1 ? "s" : ""}: ${m(e.keys, ", ")}`;
			case "invalid_key": return `Invalid key in ${e.origin}`;
			case "invalid_union": return e.options && Array.isArray(e.options) && e.options.length > 0 ? `Invalid discriminator value. Expected ${e.options.map((e) => `'${e}'`).join(" | ")}` : e.inclusive === !1 ? "Invalid input: more than one option matched" : "Invalid input";
			case "invalid_element": return `Invalid value in ${e.origin}`;
			default: return "Invalid input";
		}
	};
};
function Mi() {
	return { localeError: ji() };
}
// node_modules/zod/v4/core/registries.js
var Ni, Pi = class {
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
function Fi() {
	return new Pi();
}
(Ni = globalThis).__zod_globalRegistry ?? (Ni.__zod_globalRegistry = Fi());
var Ii = globalThis.__zod_globalRegistry;
// node_modules/zod/v4/core/api.js
function Li(e) {
	return e.checks &&= [...e.checks], e;
}
// @__NO_SIDE_EFFECTS__
function Ri(e, t) {
	return new e(Li({
		type: "string",
		...b(t)
	}));
}
// @__NO_SIDE_EFFECTS__
function zi(e, t) {
	return new e({
		type: "string",
		format: "email",
		check: "string_format",
		abort: !1,
		...b(t)
	});
}
// @__NO_SIDE_EFFECTS__
function Bi(e, t) {
	return new e({
		type: "string",
		format: "guid",
		check: "string_format",
		abort: !1,
		...b(t)
	});
}
// @__NO_SIDE_EFFECTS__
function Vi(e, t) {
	return new e({
		type: "string",
		format: "uuid",
		check: "string_format",
		abort: !1,
		...b(t)
	});
}
// @__NO_SIDE_EFFECTS__
function Hi(e, t) {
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
function Ui(e, t) {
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
function Wi(e, t) {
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
function Gi(e, t) {
	return new e({
		type: "string",
		format: "url",
		check: "string_format",
		abort: !1,
		...b(t)
	});
}
// @__NO_SIDE_EFFECTS__
function Ki(e, t) {
	return new e({
		type: "string",
		format: "emoji",
		check: "string_format",
		abort: !1,
		...b(t)
	});
}
// @__NO_SIDE_EFFECTS__
function qi(e, t) {
	return new e({
		type: "string",
		format: "nanoid",
		check: "string_format",
		abort: !1,
		...b(t)
	});
}
// @__NO_SIDE_EFFECTS__
function Ji(e, t) {
	return new e({
		type: "string",
		format: "cuid",
		check: "string_format",
		abort: !1,
		...b(t)
	});
}
// @__NO_SIDE_EFFECTS__
function Yi(e, t) {
	return new e({
		type: "string",
		format: "cuid2",
		check: "string_format",
		abort: !1,
		...b(t)
	});
}
// @__NO_SIDE_EFFECTS__
function Xi(e, t) {
	return new e({
		type: "string",
		format: "ulid",
		check: "string_format",
		abort: !1,
		...b(t)
	});
}
// @__NO_SIDE_EFFECTS__
function Zi(e, t) {
	return new e({
		type: "string",
		format: "xid",
		check: "string_format",
		abort: !1,
		...b(t)
	});
}
// @__NO_SIDE_EFFECTS__
function Qi(e, t) {
	return new e({
		type: "string",
		format: "ksuid",
		check: "string_format",
		abort: !1,
		...b(t)
	});
}
// @__NO_SIDE_EFFECTS__
function $i(e, t) {
	return new e({
		type: "string",
		format: "ipv4",
		check: "string_format",
		abort: !1,
		...b(t)
	});
}
// @__NO_SIDE_EFFECTS__
function ea(e, t) {
	return new e({
		type: "string",
		format: "ipv6",
		check: "string_format",
		abort: !1,
		...b(t)
	});
}
// @__NO_SIDE_EFFECTS__
function ta(e, t) {
	return new e({
		type: "string",
		format: "cidrv4",
		check: "string_format",
		abort: !1,
		...b(t)
	});
}
// @__NO_SIDE_EFFECTS__
function na(e, t) {
	return new e({
		type: "string",
		format: "cidrv6",
		check: "string_format",
		abort: !1,
		...b(t)
	});
}
// @__NO_SIDE_EFFECTS__
function ra(e, t) {
	return new e({
		type: "string",
		format: "base64",
		check: "string_format",
		abort: !1,
		...b(t)
	});
}
// @__NO_SIDE_EFFECTS__
function ia(e, t) {
	return new e({
		type: "string",
		format: "base64url",
		check: "string_format",
		abort: !1,
		...b(t)
	});
}
// @__NO_SIDE_EFFECTS__
function aa(e, t) {
	return new e({
		type: "string",
		format: "e164",
		check: "string_format",
		abort: !1,
		...b(t)
	});
}
// @__NO_SIDE_EFFECTS__
function oa(e, t) {
	return new e({
		type: "string",
		format: "jwt",
		check: "string_format",
		abort: !1,
		...b(t)
	});
}
// @__NO_SIDE_EFFECTS__
function sa(e, t) {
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
function ca(e, t) {
	return new e({
		type: "string",
		format: "date",
		check: "string_format",
		...b(t)
	});
}
// @__NO_SIDE_EFFECTS__
function la(e, t) {
	return new e({
		type: "string",
		format: "time",
		check: "string_format",
		precision: null,
		...b(t)
	});
}
// @__NO_SIDE_EFFECTS__
function ua(e, t) {
	return new e({
		type: "string",
		format: "duration",
		check: "string_format",
		...b(t)
	});
}
// @__NO_SIDE_EFFECTS__
function da(e, t) {
	return new e({
		type: "number",
		check: "number_format",
		abort: !1,
		format: "safeint",
		...b(t)
	});
}
// @__NO_SIDE_EFFECTS__
function fa(e, t) {
	return new e({
		type: "boolean",
		...b(t)
	});
}
// @__NO_SIDE_EFFECTS__
function pa(e) {
	return new e({ type: "unknown" });
}
// @__NO_SIDE_EFFECTS__
function ma(e, t) {
	return new e({
		type: "never",
		...b(t)
	});
}
// @__NO_SIDE_EFFECTS__
function ha(e, t) {
	return new gn({
		check: "less_than",
		...b(t),
		value: e,
		inclusive: !1
	});
}
// @__NO_SIDE_EFFECTS__
function ga(e, t) {
	return new gn({
		check: "less_than",
		...b(t),
		value: e,
		inclusive: !0
	});
}
// @__NO_SIDE_EFFECTS__
function _a(e, t) {
	return new _n({
		check: "greater_than",
		...b(t),
		value: e,
		inclusive: !1
	});
}
// @__NO_SIDE_EFFECTS__
function va(e, t) {
	return new _n({
		check: "greater_than",
		...b(t),
		value: e,
		inclusive: !0
	});
}
// @__NO_SIDE_EFFECTS__
function ya(e, t) {
	return new vn({
		check: "multiple_of",
		...b(t),
		value: e
	});
}
// @__NO_SIDE_EFFECTS__
function ba(e, t) {
	return new bn({
		check: "max_length",
		...b(t),
		maximum: e
	});
}
// @__NO_SIDE_EFFECTS__
function xa(e, t) {
	return new xn({
		check: "min_length",
		...b(t),
		minimum: e
	});
}
// @__NO_SIDE_EFFECTS__
function Sa(e, t) {
	return new Sn({
		check: "length_equals",
		...b(t),
		length: e
	});
}
// @__NO_SIDE_EFFECTS__
function Ca(e, t) {
	return new wn({
		check: "string_format",
		format: "regex",
		...b(t),
		pattern: e
	});
}
// @__NO_SIDE_EFFECTS__
function wa(e) {
	return new Tn({
		check: "string_format",
		format: "lowercase",
		...b(e)
	});
}
// @__NO_SIDE_EFFECTS__
function Ta(e) {
	return new En({
		check: "string_format",
		format: "uppercase",
		...b(e)
	});
}
// @__NO_SIDE_EFFECTS__
function Ea(e, t) {
	return new Dn({
		check: "string_format",
		format: "includes",
		...b(t),
		includes: e
	});
}
// @__NO_SIDE_EFFECTS__
function Da(e, t) {
	return new On({
		check: "string_format",
		format: "starts_with",
		...b(t),
		prefix: e
	});
}
// @__NO_SIDE_EFFECTS__
function Oa(e, t) {
	return new kn({
		check: "string_format",
		format: "ends_with",
		...b(t),
		suffix: e
	});
}
// @__NO_SIDE_EFFECTS__
function ka(e) {
	return new An({
		check: "overwrite",
		tx: e
	});
}
// @__NO_SIDE_EFFECTS__
function Aa(e) {
	return /* @__PURE__ */ ka((t) => t.normalize(e));
}
// @__NO_SIDE_EFFECTS__
function ja() {
	return /* @__PURE__ */ ka((e) => e.trim());
}
// @__NO_SIDE_EFFECTS__
function Ma() {
	return /* @__PURE__ */ ka((e) => e.toLowerCase());
}
// @__NO_SIDE_EFFECTS__
function Na() {
	return /* @__PURE__ */ ka((e) => e.toUpperCase());
}
// @__NO_SIDE_EFFECTS__
function Pa() {
	return /* @__PURE__ */ ka((e) => ue(e));
}
// @__NO_SIDE_EFFECTS__
function Fa(e, t, n) {
	return new e({
		type: "array",
		element: t,
		...b(n)
	});
}
// @__NO_SIDE_EFFECTS__
function Ia(e, t, n) {
	return new e({
		type: "custom",
		check: "custom",
		fn: t,
		...b(n)
	});
}
// @__NO_SIDE_EFFECTS__
function La(e, t) {
	let n = /* @__PURE__ */ Ra((t) => (t.addIssue = (e) => {
		if (typeof e == "string") t.issues.push(He(e, t.value, n._zod.def));
		else {
			let r = e;
			r.fatal && (r.continue = !1), r.code ??= "custom", "input" in r || (r.input = t.value), r.inst ??= n, r.continue ??= !n._zod.def.abort, t.issues.push(He(r));
		}
	}, e(t.value, t)), t);
	return n;
}
// @__NO_SIDE_EFFECTS__
function Ra(e, t) {
	let n = new D({
		check: "custom",
		...b(t)
	});
	return n._zod.check = e, n;
}
// node_modules/zod/v4/core/to-json-schema.js
function za(e, ...t) {
	for (let n of t) for (let t of Reflect.ownKeys(n)) Object.prototype.propertyIsEnumerable.call(n, t) && _(e, t, n[t]);
	return e;
}
function Ba(e) {
	let t = e?.target ?? "draft-2020-12";
	return t === "draft-4" && (t = "draft-04"), t === "draft-7" && (t = "draft-07"), {
		processors: e.processors ?? {},
		metadataRegistry: e?.metadata ?? Ii,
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
	return c && za(o.schema, c), t.io === "input" && M(e) && (delete o.schema.examples, delete o.schema.default), t.io === "input" && "_prefault" in o.schema && ((r = o.schema).default ?? (r.default = o.schema._prefault)), delete o.schema._prefault, t.seen.get(e).schema;
}
function Va(e) {
	return e.replace(/~/g, "~0").replace(/\//g, "~1");
}
function Ha(e, t) {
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
				ref: `${i("__shared")}#/${r}/${Va(a)}`
			};
		}
		let i = `#/${r}/`;
		if (t[1] === n && !t[1].schema.id) return { ref: "#" };
		let a = t[1].schema.id ?? `__schema${e.counter++}`;
		return {
			defId: a,
			ref: i + Va(a)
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
function Ua(e) {
	let t = e.anyOf;
	if (!Array.isArray(t) || t.length === 0 || e.type !== void 0) return;
	let n = [];
	for (let e of t) {
		if (!e || typeof e != "object") return;
		Ua(e);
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
var Wa = /* @__PURE__ */ new Set([
	"type",
	"properties",
	"required",
	"additionalProperties"
]), Ga = ["oneOf", "anyOf"];
function Ka(e) {
	let t = e.additionalProperties;
	return t === void 0 || t === !1 || typeof t != "object" || !t ? null : Object.keys(t).length ? t : null;
}
function qa(e) {
	let t = [];
	for (let n of e) {
		if (typeof n != "object" || n.type !== "object") return null;
		for (let e in n) if (!Wa.has(e)) return null;
		t.push(n);
	}
	let n = {}, r = /* @__PURE__ */ new Set();
	for (let e of t) {
		for (let r in e.properties) {
			if (Object.prototype.hasOwnProperty.call(n, r)) continue;
			let e = [];
			for (let n of t) {
				let t = n.properties?.[r] ?? Ka(n);
				t != null && (e.some((e) => JSON.stringify(e) === JSON.stringify(t)) || e.push(t));
			}
			_(n, r, e.length === 1 ? e[0] : qa(e) ?? { allOf: e });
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
			let t = Ka(n);
			t && !e.some((e) => JSON.stringify(e) === JSON.stringify(t)) && e.push(t);
		}
		e.length === 1 ? i.additionalProperties = e[0] : e.length > 1 && (i.additionalProperties = { allOf: e });
	}
	return i;
}
function Ja(e) {
	let t = e.allOf;
	if (!Array.isArray(t) || t.length < 2) return;
	for (let t of Wa) if (t in e) return;
	let n = t.filter((e) => Ga.some((t) => Array.isArray(e[t]))), r = null;
	if (!n.length) r = qa(t);
	else {
		let e = n[0], i = Ga.find((t) => Array.isArray(e[t]));
		if (Object.keys(e).length !== 1) return;
		let a = t.filter((t) => t !== e), o = e[i].map((e) => qa([...a, e]));
		if (o.some((e) => !e)) return;
		r = { [i]: o };
	}
	r && (delete e.allOf, za(e, r));
}
function Ya(e, t) {
	let n = e.seen.get(t);
	if (!n) throw Error("Unprocessed schema. This is a bug in Zod.");
	let r = (t) => {
		let n = e.seen.get(t);
		if (n.ref === null) return;
		let i = n.def ?? n.schema, a = { ...i }, o = n.ref;
		if (n.ref = null, o) {
			r(o);
			let n = e.seen.get(o), s = n.schema;
			if (s.$ref && (e.target === "draft-07" || e.target === "draft-04" || e.target === "openapi-3.0") ? (i.allOf = i.allOf ?? [], i.allOf.push(s)) : za(i, s), za(i, a), t._zod.parent === o) for (let e in i) e !== "$ref" && e !== "allOf" && (e in a || delete i[e]);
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
		if (e.target !== "openapi-3.0") for (let t of e.seen.entries()) Ua(t[1].def ?? t[1].schema);
		for (let t of e.deferred) t();
		if (e.intersections.length) {
			let t = /* @__PURE__ */ new Map();
			for (let n of e.seen.values()) for (let e of [n.schema, n.def]) {
				let n = e?.allOf;
				if (!Array.isArray(n)) continue;
				let r = t.get(n);
				r ? r.push(e) : t.set(n, [e]);
			}
			for (let n of e.intersections) for (let e of t.get(n) ?? []) Ja(e);
		}
	}
	let i = {};
	if (e.target === "draft-2020-12" ? i.$schema = "https://json-schema.org/draft/2020-12/schema" : e.target === "draft-07" ? i.$schema = "http://json-schema.org/draft-07/schema#" : e.target === "draft-04" ? i.$schema = "http://json-schema.org/draft-04/schema#" : e.target, e.external?.uri) {
		let n = e.external.registry.get(t)?.id;
		if (!n) throw Error("Schema is missing an `id` property");
		i.$id = e.external.uri(n);
	}
	za(i, n.defId ? n.schema : n.def ?? n.schema);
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
					input: Za(t, "input", e.processors),
					output: Za(t, "output", e.processors)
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
var Xa = (e, t = {}) => (n) => {
	let r = Ba({
		...n,
		processors: t
	});
	return j(e, r), Ha(r, e), Ya(r, e);
}, Za = (e, t, n = {}) => (r) => {
	let { libraryOptions: i, target: a } = r ?? {}, o = Ba({
		...i ?? {},
		target: a,
		io: t,
		processors: n
	});
	return j(e, o), Ha(o, e), Ya(o, e);
}, Qa = (e, t, n) => {
	(e[t] === void 0 || n > e[t]) && (e[t] = n);
}, $a = (e, t, n) => {
	(e[t] === void 0 || n < e[t]) && (e[t] = n);
}, eo = (e, t) => {
	Qa(e, "minimum", t), $a(e, "maximum", t);
}, to = (e, t) => {
	e.multipleOf ??= [], e.multipleOf.includes(t) || e.multipleOf.push(t);
}, no = (e, t) => {
	e.patterns ??= /* @__PURE__ */ new Set(), e.patterns.add(t);
}, ro = (e, t) => {
	e.mime = e.mime ? e.mime.filter((e) => t.includes(e)) : [...t];
}, io = (e, t) => {
	e.format = t, t.includes("int") && (e.isInt = !0);
}, ao = (e, t) => Qa(e, "minimum", t.minimum), oo = (e, t) => $a(e, "maximum", t.maximum), so = (e) => (t, n) => {
	io(t, n.format);
	let [r, i] = e[n.format];
	Qa(t, "minimum", r), $a(t, "maximum", i);
}, co = {
	greater_than: (e, t) => Qa(e, t.inclusive ? "minimum" : "exclusiveMinimum", t.value),
	less_than: (e, t) => $a(e, t.inclusive ? "maximum" : "exclusiveMaximum", t.value),
	multiple_of: (e, t) => to(e, t.value),
	number_format: so(xe),
	bigint_format: so(Se),
	min_length: ao,
	max_length: oo,
	length_equals: (e, t) => eo(e, t.length),
	min_size: ao,
	max_size: oo,
	size_equals: (e, t) => eo(e, t.size),
	string_format: (e, t) => {
		io(e, t.format), t.pattern && no(e, t.pattern), (t.format === "base64" || t.format === "base64url") && (e.contentEncoding = t.format), (t.local || t.precision === -1) && (e.laxFormat = !0);
	},
	mime_type: (e, t) => ro(e, t.mime)
};
function N(e) {
	let t = {}, n = e._zod.def, r = e._zod.traits.has("$ZodCheck") ? [e, ...n.checks ?? []] : n.checks ?? [];
	for (let e of r) co[e._zod.def.check]?.(t, e._zod.def);
	let i = e._zod.bag;
	i.minimum !== void 0 && Qa(t, "minimum", i.minimum), i.exclusiveMinimum !== void 0 && Qa(t, "exclusiveMinimum", i.exclusiveMinimum), i.maximum !== void 0 && $a(t, "maximum", i.maximum), i.exclusiveMaximum !== void 0 && $a(t, "exclusiveMaximum", i.exclusiveMaximum), i.multipleOf !== void 0 && to(t, i.multipleOf), i.format !== void 0 && (t.format ??= i.format, i.format.includes("int") && (t.isInt = !0)), i.mime && ro(t, i.mime);
	for (let e of i.patterns ?? []) no(t, e);
	return t;
}
var lo = {
	guid: "uuid",
	url: "uri",
	datetime: "date-time",
	json_string: "json-string",
	regex: ""
}, uo = /* @__PURE__ */ new Map([[pr, Zt], [hr, Qt]]), fo = (e) => uo.get(e) ?? e, po = (e, t, n, r) => {
	let i = n;
	i.type = "string";
	let { minimum: a, maximum: o, format: s, patterns: c, contentEncoding: l, laxFormat: u } = N(e);
	if (typeof a == "number" && (i.minLength = a), typeof o == "number" && (i.maxLength = o), s && (i.format = lo[s] ?? s, i.format === "" && delete i.format, (s === "time" || u) && delete i.format), l && (i.contentEncoding = l), c && c.size > 0) {
		let e = [...c].map(fo);
		e.length === 1 ? i.pattern = e[0].source : e.length > 1 && (i.allOf = [...e.map((e) => ({
			...t.target === "draft-07" || t.target === "draft-04" || t.target === "openapi-3.0" ? { type: "string" } : {},
			pattern: e.source
		}))]);
	}
}, mo = (e, t, n, r) => {
	let i = n, { minimum: a, maximum: o, multipleOf: s, exclusiveMaximum: c, exclusiveMinimum: l, isInt: u } = N(e);
	i.type = u ? "integer" : "number";
	let d = typeof l == "number" && l >= (a ?? -1e400), f = typeof c == "number" && c <= (o ?? 1e400), p = t.target === "draft-04" || t.target === "openapi-3.0";
	if (d ? p ? (i.minimum = l, i.exclusiveMinimum = !0) : i.exclusiveMinimum = l : typeof a == "number" && (i.minimum = a), f ? p ? (i.maximum = c, i.exclusiveMaximum = !0) : i.exclusiveMaximum = c : typeof o == "number" && (i.maximum = o), s) {
		let n = /* @__PURE__ */ new Set();
		for (let a of s) Number.isFinite(a) && a !== 0 ? n.add(Math.abs(a)) : A(e, t, i, r, `A multipleOf divisor of ${a} cannot be represented in JSON Schema`);
		let [a, ...o] = n;
		a !== void 0 && (i.multipleOf = a), o.length && (i.allOf = [...i.allOf ?? [], ...o.map((e) => ({ multipleOf: e }))]);
	}
}, ho = (e, t, n, r) => {
	n.type = "boolean";
}, go = (e, t, n, r) => {
	n.not = {};
}, _o = (e, t, n, r) => {
	let i = p(e._zod.def.entries);
	i.length === 0 ? n.not = {} : (i.every((e) => typeof e == "number") && (n.type = "number"), i.every((e) => typeof e == "string") && (n.type = "string"), n.enum = i);
}, vo = (e, t, n, r) => {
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
}, yo = (e, t, n, r) => {
	A(e, t, n, r, "Custom types cannot be represented in JSON Schema");
}, bo = (e, t, n, r) => {
	A(e, t, n, r, "Transforms cannot be represented in JSON Schema");
}, xo = (e, t, n, r) => {
	let i = n, a = e._zod.def, { minimum: o, maximum: s } = N(e);
	typeof o == "number" && (i.minItems = o), typeof s == "number" && (i.maxItems = s), i.type = "array", i.items = j(a.element, t, {
		...r,
		path: [...r.path, "items"]
	});
};
function So(e) {
	let t = e._zod.def;
	return t.type === "pipe" && t.in._zod.traits.has("$ZodTransform") ? So(t.out) : t.type === "catch" ? So(t.innerType) : e._zod.optin;
}
var Co = (e, t, n, r) => {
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
		(t.io === "input" ? So(n) === void 0 : n._zod.optout === void 0) && s.push(e);
	}
	s.length > 0 && (i.required = s), a.catchall?._zod.def.type === "never" ? i.additionalProperties = !1 : a.catchall ? a.catchall && (i.additionalProperties = j(a.catchall, t, {
		...r,
		path: [...r.path, "additionalProperties"]
	})) : t.io === "output" && (i.additionalProperties = !1);
}, wo = (e, t, n, r) => {
	let i = e._zod.def, a = i.inclusive === !1, o = i.options.map((e, n) => j(e, t, {
		...r,
		path: [
			...r.path,
			a ? "oneOf" : "anyOf",
			n
		]
	}));
	a ? n.oneOf = o : n.anyOf = o;
}, To = (e, t, n, r) => {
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
}, Eo = (e, t, n, r) => {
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
		if (!(t.io === "input" ? So(e) !== void 0 : e._zod.optout === "optional")) break;
		u--;
	}
	let d = a.items.length, f = !a.rest;
	t.target === "draft-2020-12" ? (i.prefixItems = c, f ? i.items = !1 : l && (i.items = l), u > 0 && (i.minItems = u), f && (i.maxItems = d)) : t.target === "openapi-3.0" ? (i.items = { anyOf: c }, l && i.items.anyOf.push(l), u > 0 && (i.minItems = u), f && (i.maxItems = d)) : (i.items = c, f ? i.additionalItems = !1 : l && (i.additionalItems = l), u > 0 && (i.minItems = u), f && (i.maxItems = d));
	let { minimum: p, maximum: m } = N(e);
	typeof p == "number" && (i.minItems = p), typeof m == "number" && (i.maxItems = m);
};
function Do(e, t, n) {
	if (t.$ref) {
		if (n.has(t)) return t;
		n.add(t);
		let r = e.get(t)?.def;
		if (!r) return t;
		let i = Do(e, r, n);
		return i === r ? t : i;
	}
	for (let r of ["anyOf", "oneOf"]) {
		let i = t[r];
		if (!Array.isArray(i)) continue;
		let a = i.map((t) => Do(e, t, n));
		a.some((e, t) => e !== i[t]) && (t = {
			...t,
			[r]: a
		});
	}
	let r = Array.isArray(t.type) ? t.type : [t.type], i = !r.includes("string") && r.some((e) => e === "number" || e === "integer"), a = t.enum ?? (t.const === void 0 ? void 0 : [t.const]);
	if (!i && !a?.some((e) => typeof e == "number")) return t;
	let { minimum: o, maximum: s, exclusiveMinimum: c, exclusiveMaximum: l, multipleOf: u, format: d, id: f, ...p } = t;
	return p.enum ? p.enum = p.enum.map((e) => typeof e == "number" ? String(e) : e) : typeof p.const == "number" && (p.const = String(p.const)), i && (p.type = "string", a || (p.pattern = (r.includes("number") ? un : ln).source)), p;
}
var Oo = /* @__PURE__ */ new WeakMap();
function ko(e) {
	let t = /* @__PURE__ */ new Map();
	for (let n of e.seen.values()) n.def && !t.has(n.schema) && t.set(n.schema, n);
	let n = /* @__PURE__ */ new Map();
	for (let r of Oo.get(e) ?? []) {
		let i = e.seen.get(r), a = (i?.def ?? i?.schema)?.propertyNames;
		if (!a || a === !0 || n.has(a)) continue;
		let o = Do(t, a, /* @__PURE__ */ new Set());
		o !== a && n.set(a, o);
	}
	if (n.size) for (let t of e.seen.values()) for (let e of [t.schema, t.def]) {
		let t = e && n.get(e.propertyNames);
		t && (e.propertyNames = t);
	}
}
var Ao = (e, t, n, r) => {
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
		for (let t of s) _(i.patternProperties, fo(t).source, e);
	} else {
		if (t.target === "draft-07" || t.target === "draft-2020-12") {
			i.propertyNames = j(a.keyType, t, {
				...r,
				path: [...r.path, "propertyNames"]
			});
			let n = Oo.get(t);
			n || (n = [], Oo.set(t, n), t.deferred.push(() => ko(t))), n.push(e);
		}
		i.additionalProperties = j(a.valueType, t, {
			...r,
			path: [...r.path, "additionalProperties"]
		});
	}
	let c = o._zod.values, l = t.io === "input" && So(a.valueType) !== void 0;
	if (c && !a.partial && !l) {
		let e = [...c].filter((e) => typeof e == "string" || typeof e == "number");
		e.length > 0 && (i.required = e.map(String));
	}
}, jo = (e, t, n, r) => {
	let i = e._zod.def, a = j(i.innerType, t, r), o = t.seen.get(e);
	t.target === "openapi-3.0" ? (o.ref = i.innerType, n.nullable = !0) : n.anyOf = [a, { type: "null" }];
}, Mo = (e, t, n, r) => {
	let i = e._zod.def;
	j(i.innerType, t, r);
	let a = t.seen.get(e);
	a.ref = i.innerType;
}, No = Symbol();
function Po(e, t, n, r, i) {
	let a = !1, o = JSON.stringify(e, (e, t) => typeof t == "bigint" ? (a = !0, null) : t);
	return a ? (A(t, n, r, i, "BigInt defaults cannot be represented in JSON Schema"), No) : JSON.parse(o);
}
var Fo = (e, t, n, r) => {
	let i = e._zod.def;
	j(i.innerType, t, r);
	let a = t.seen.get(e);
	a.ref = i.innerType;
	let o = Po(i.defaultValue, e, t, n, r);
	o !== No && (n.default = o);
}, Io = (e, t, n, r) => {
	let i = e._zod.def;
	j(i.innerType, t, r);
	let a = t.seen.get(e);
	if (a.ref = i.innerType, t.io !== "input") return;
	let o = Po(i.defaultValue, e, t, n, r);
	o !== No && (n._prefault = o);
}, Lo = (e, t, n, r) => {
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
}, Ro = (e, t, n, r) => {
	let i = e._zod.def, a = i.in._zod.traits.has("$ZodTransform"), o = t.io === "input" ? a ? i.out : i.in : i.out;
	j(o, t, r);
	let s = t.seen.get(e);
	s.ref = o;
}, zo = (e, t, n, r) => {
	let i = e._zod.def;
	j(i.innerType, t, r);
	let a = t.seen.get(e);
	a.ref = i.innerType, n.readOnly = !0;
}, Bo = (e, t, n, r) => {
	let i = e._zod.def;
	j(i.innerType, t, r);
	let a = t.seen.get(e);
	a.ref = i.innerType;
}, Vo = /* @__PURE__ */ new WeakSet([Object.prototype, Error.prototype]);
function Ho(e, t, n) {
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
	dt.init(e, t), e.name = "ZodError";
	let n = Object.getPrototypeOf(e);
	Vo.has(n) || (Vo.add(n), Ho(n, "format", (e) => (t) => mt(e, t)), Ho(n, "flatten", (e) => (t) => pt(e, t)), Ho(n, "addIssue", (e) => (t) => {
		e.issues.push(t), e.message = JSON.stringify(e.issues, h, 2);
	}), Ho(n, "addIssues", (e) => (t) => {
		e.issues.push(...t), e.message = JSON.stringify(e.issues, h, 2);
	}), Object.defineProperty(n, "isEmpty", {
		configurable: !0,
		enumerable: !1,
		get() {
			return this.issues.length === 0;
		}
	}));
}, void 0, { Parent: Error }), Uo = /* @__PURE__ */ gt(P), Wo = /* @__PURE__ */ _t(P), Go = /* @__PURE__ */ vt(P), Ko = /* @__PURE__ */ bt(P), qo = /* @__PURE__ */ Et(P), Jo = /* @__PURE__ */ Dt(P), Yo = /* @__PURE__ */ Ot(P), Xo = /* @__PURE__ */ kt(P), Zo = /* @__PURE__ */ At(P), Qo = /* @__PURE__ */ jt(P), $o = /* @__PURE__ */ Mt(P), es = /* @__PURE__ */ Nt(P);
// node_modules/zod/v4/classic/schemas.js
function ts() {
	T.localeError || E(Mi());
}
function ns() {
	T.memoizer || E({ memoizer: ki() });
}
var F = /*@__PURE__*/ w("ZodType", (e, t) => (ts(), O.init(e, t), e.def = t, e.type = t.type, e), {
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
		return ve(this, e, t);
	},
	brand() {
		return this;
	},
	register(e, t) {
		return e.add(this, t), this;
	},
	refine(e, t) {
		return this.check(_c(e, t));
	},
	superRefine(e, t) {
		return this.check(vc(e, t));
	},
	overwrite(e) {
		return this.check(/* @__PURE__ */ ka(e));
	},
	optional() {
		return $s(this);
	},
	exactOptional() {
		return tc(this);
	},
	nullable() {
		return rc(this);
	},
	nullish() {
		return $s(rc(this));
	},
	nonoptional(e) {
		return lc(this, e);
	},
	array() {
		return z(this);
	},
	or(e) {
		return zs([this, e]);
	},
	and(e) {
		return Us(this, e);
	},
	transform(e) {
		return pc(this, Zs(e));
	},
	default(e) {
		return ac(this, e);
	},
	prefault(e) {
		return sc(this, e);
	},
	catch(e) {
		return dc(this, e);
	},
	pipe(e) {
		return pc(this, e);
	},
	readonly() {
		return hc(this);
	},
	describe(e) {
		let t = this.clone();
		return Ii.add(t, { description: e }), t;
	},
	meta(...e) {
		if (e.length === 0) return Ii.get(this);
		let t = this.clone();
		return Ii.add(t, e[0]), t;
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
		return We(this, "~standard", {
			...Fn(this),
			jsonSchema: {
				input: Za(this, "input"),
				output: Za(this, "output")
			}
		});
	},
	set "~standard"(e) {
		S(this, "~standard", e);
	},
	parse: function e(t, n) {
		return Uo(this, t, n, { callee: e });
	},
	parseAsync: async function e(t, n) {
		return await Wo(this, t, n, { callee: e });
	},
	safeParse(e, t) {
		return Go(this, e, t);
	},
	async safeParseAsync(e, t) {
		return Ko(this, e, t);
	},
	get spa() {
		return this?.safeParseAsync;
	},
	set spa(e) {
		S(this, "spa", e);
	},
	validate(e, t) {
		return Ct(this, e, t);
	},
	validateAsync(e, t) {
		return Tt(this, e, t);
	},
	encode: function e(t, n) {
		return qo(this, t, n, { callee: e });
	},
	decode: function e(t, n) {
		return Jo(this, t, n, { callee: e });
	},
	encodeAsync: async function e(t, n) {
		return await Yo(this, t, n, { callee: e });
	},
	decodeAsync: async function e(t, n) {
		return await Xo(this, t, n, { callee: e });
	},
	safeEncode(e, t) {
		return Zo(this, e, t);
	},
	safeDecode(e, t) {
		return Qo(this, e, t);
	},
	async safeEncodeAsync(e, t) {
		return $o(this, e, t);
	},
	async safeDecodeAsync(e, t) {
		return es(this, e, t);
	},
	toJSONSchema(e) {
		return Xa(this, {})(e);
	},
	get description() {
		return Ii.get(this)?.description;
	},
	get _def() {
		return this._zod.def;
	}
}), rs = /*@__PURE__*/ w("_ZodString", (e, t) => {
	In.init(e, t), F.init(e, t), e._zod.processJSONSchema = (t, n, r) => po(e, t, n, r);
}, /*@__PURE__*/ Ge({
	format: (e) => N(e).format ?? null,
	minLength: (e) => N(e).minimum ?? null,
	maxLength: (e) => N(e).maximum ?? null
}, {
	regex(...e) {
		return this.check(/* @__PURE__ */ Ca(...e));
	},
	includes(...e) {
		return this.check(/* @__PURE__ */ Ea(...e));
	},
	startsWith(...e) {
		return this.check(/* @__PURE__ */ Da(...e));
	},
	endsWith(...e) {
		return this.check(/* @__PURE__ */ Oa(...e));
	},
	min(...e) {
		return this.check(/* @__PURE__ */ xa(...e));
	},
	max(...e) {
		return this.check(/* @__PURE__ */ ba(...e));
	},
	length(...e) {
		return this.check(/* @__PURE__ */ Sa(...e));
	},
	nonempty(...e) {
		return this.check(/* @__PURE__ */ xa(1, ...e));
	},
	lowercase(e) {
		return this.check(/* @__PURE__ */ wa(e));
	},
	uppercase(e) {
		return this.check(/* @__PURE__ */ Ta(e));
	},
	trim() {
		return this.check(/* @__PURE__ */ ja());
	},
	normalize(...e) {
		return this.check(/* @__PURE__ */ Aa(...e));
	},
	toLowerCase() {
		return this.check(/* @__PURE__ */ Ma());
	},
	toUpperCase() {
		return this.check(/* @__PURE__ */ Na());
	},
	slugify() {
		return this.check(/* @__PURE__ */ Pa());
	}
})), is = /*@__PURE__*/ w("ZodString", (e, t) => {
	In.init(e, t), rs.init(e, t);
}, {
	email(e) {
		return this.check(/* @__PURE__ */ zi(ls, e));
	},
	url(e) {
		return this.check(/* @__PURE__ */ Gi(fs, e));
	},
	jwt(e) {
		return this.check(/* @__PURE__ */ oa(Ds, e));
	},
	emoji(e) {
		return this.check(/* @__PURE__ */ Ki(ps, e));
	},
	guid(e) {
		return this.check(/* @__PURE__ */ Bi(us, e));
	},
	uuid(e) {
		return this.check(/* @__PURE__ */ Vi(ds, e));
	},
	uuidv4(e) {
		return this.check(/* @__PURE__ */ Hi(ds, e));
	},
	uuidv6(e) {
		return this.check(/* @__PURE__ */ Ui(ds, e));
	},
	uuidv7(e) {
		return this.check(/* @__PURE__ */ Wi(ds, e));
	},
	nanoid(e) {
		return this.check(/* @__PURE__ */ qi(ms, e));
	},
	cuid(e) {
		return this.check(/* @__PURE__ */ Ji(hs, e));
	},
	cuid2(e) {
		return this.check(/* @__PURE__ */ Yi(gs, e));
	},
	ulid(e) {
		return this.check(/* @__PURE__ */ Xi(_s, e));
	},
	base64(e) {
		return this.check(/* @__PURE__ */ ra(ws, e));
	},
	base64url(e) {
		return this.check(/* @__PURE__ */ ia(Ts, e));
	},
	xid(e) {
		return this.check(/* @__PURE__ */ Zi(vs, e));
	},
	ksuid(e) {
		return this.check(/* @__PURE__ */ Qi(ys, e));
	},
	ipv4(e) {
		return this.check(/* @__PURE__ */ $i(bs, e));
	},
	ipv6(e) {
		return this.check(/* @__PURE__ */ ea(xs, e));
	},
	cidrv4(e) {
		return this.check(/* @__PURE__ */ ta(Ss, e));
	},
	cidrv6(e) {
		return this.check(/* @__PURE__ */ na(Cs, e));
	},
	e164(e) {
		return this.check(/* @__PURE__ */ aa(Es, e));
	},
	datetime(e) {
		return this.check(/* @__PURE__ */ sa(as, e));
	},
	date(e) {
		return this.check(/* @__PURE__ */ ca(os, e));
	},
	time(e) {
		return this.check(/* @__PURE__ */ la(ss, e));
	},
	duration(e) {
		return this.check(/* @__PURE__ */ ua(cs, e));
	}
});
function I(e) {
	return /* @__PURE__ */ Ri(is, e);
}
var L = /*@__PURE__*/ w("ZodStringFormat", (e, t) => {
	k.init(e, t), rs.init(e, t);
}), as = /*@__PURE__*/ w("ZodISODateTime", (e, t) => {
	tr.init(e, t), L.init(e, t);
}), os = /*@__PURE__*/ w("ZodISODate", (e, t) => {
	nr.init(e, t), L.init(e, t);
}), ss = /*@__PURE__*/ w("ZodISOTime", (e, t) => {
	rr.init(e, t), L.init(e, t);
}), cs = /*@__PURE__*/ w("ZodISODuration", (e, t) => {
	ir.init(e, t), L.init(e, t);
}), ls = /*@__PURE__*/ w("ZodEmail", (e, t) => {
	zn.init(e, t), L.init(e, t);
}), us = /*@__PURE__*/ w("ZodGUID", (e, t) => {
	Ln.init(e, t), L.init(e, t);
}), ds = /*@__PURE__*/ w("ZodUUID", (e, t) => {
	Rn.init(e, t), L.init(e, t);
}), fs = /*@__PURE__*/ w("ZodURL", (e, t) => {
	qn.init(e, t), L.init(e, t);
}), ps = /*@__PURE__*/ w("ZodEmoji", (e, t) => {
	Jn.init(e, t), L.init(e, t);
}), ms = /*@__PURE__*/ w("ZodNanoID", (e, t) => {
	Yn.init(e, t), L.init(e, t);
}), hs = /*@__PURE__*/ w("ZodCUID", (e, t) => {
	Xn.init(e, t), L.init(e, t);
}), gs = /*@__PURE__*/ w("ZodCUID2", (e, t) => {
	Zn.init(e, t), L.init(e, t);
}), _s = /*@__PURE__*/ w("ZodULID", (e, t) => {
	Qn.init(e, t), L.init(e, t);
}), vs = /*@__PURE__*/ w("ZodXID", (e, t) => {
	$n.init(e, t), L.init(e, t);
}), ys = /*@__PURE__*/ w("ZodKSUID", (e, t) => {
	er.init(e, t), L.init(e, t);
}), bs = /*@__PURE__*/ w("ZodIPv4", (e, t) => {
	ar.init(e, t), L.init(e, t);
}), xs = /*@__PURE__*/ w("ZodIPv6", (e, t) => {
	cr.init(e, t), L.init(e, t);
}), Ss = /*@__PURE__*/ w("ZodCIDRv4", (e, t) => {
	lr.init(e, t), L.init(e, t);
}), Cs = /*@__PURE__*/ w("ZodCIDRv6", (e, t) => {
	dr.init(e, t), L.init(e, t);
}), ws = /*@__PURE__*/ w("ZodBase64", (e, t) => {
	mr.init(e, t), L.init(e, t);
}), Ts = /*@__PURE__*/ w("ZodBase64URL", (e, t) => {
	_r.init(e, t), L.init(e, t);
}), Es = /*@__PURE__*/ w("ZodE164", (e, t) => {
	vr.init(e, t), L.init(e, t);
}), Ds = /*@__PURE__*/ w("ZodJWT", (e, t) => {
	br.init(e, t), L.init(e, t);
}), Os = /*@__PURE__*/ w("ZodNumber", (e, t) => {
	xr.init(e, t), F.init(e, t), e._zod.processJSONSchema = (t, n, r) => mo(e, t, n, r), e.isFinite = !0;
}, /*@__PURE__*/ Ge({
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
		return this.check(/* @__PURE__ */ _a(e, t));
	},
	gte(e, t) {
		return this.check(/* @__PURE__ */ va(e, t));
	},
	min(e, t) {
		return this.check(/* @__PURE__ */ va(e, t));
	},
	lt(e, t) {
		return this.check(/* @__PURE__ */ ha(e, t));
	},
	lte(e, t) {
		return this.check(/* @__PURE__ */ ga(e, t));
	},
	max(e, t) {
		return this.check(/* @__PURE__ */ ga(e, t));
	},
	int(e) {
		return this.check(As(e));
	},
	safe(e) {
		return this.check(As(e));
	},
	positive(e) {
		return this.check(/* @__PURE__ */ _a(0, e));
	},
	nonnegative(e) {
		return this.check(/* @__PURE__ */ va(0, e));
	},
	negative(e) {
		return this.check(/* @__PURE__ */ ha(0, e));
	},
	nonpositive(e) {
		return this.check(/* @__PURE__ */ ga(0, e));
	},
	multipleOf(e, t) {
		return this.check(/* @__PURE__ */ ya(e, t));
	},
	step(e, t) {
		return this.check(/* @__PURE__ */ ya(e, t));
	},
	finite() {
		return this;
	}
})), ks = /*@__PURE__*/ w("ZodNumberFormat", (e, t) => {
	Sr.init(e, t), Os.init(e, t);
});
function As(e) {
	return /* @__PURE__ */ da(ks, e);
}
var js = /*@__PURE__*/ w("ZodBoolean", (e, t) => {
	Cr.init(e, t), F.init(e, t), e._zod.processJSONSchema = (t, n, r) => ho(e, t, n, r);
});
function R(e) {
	return /* @__PURE__ */ fa(js, e);
}
var Ms = /*@__PURE__*/ w("ZodUnknown", (e, t) => {
	wr.init(e, t), F.init(e, t), e._zod.processJSONSchema = (e, t, n) => void 0;
});
function Ns() {
	return /* @__PURE__ */ pa(Ms);
}
var Ps = /*@__PURE__*/ w("ZodNever", (e, t) => {
	Tr.init(e, t), F.init(e, t), e._zod.processJSONSchema = (t, n, r) => go(e, t, n, r);
});
function Fs(e) {
	return /* @__PURE__ */ ma(Ps, e);
}
var Is = /*@__PURE__*/ w("ZodArray", (e, t) => {
	ns(), kr.init(e, t), F.init(e, t), e._zod.processJSONSchema = (t, n, r) => xo(e, t, n, r), e.element = t.element;
}, {
	min(e, t) {
		return this.check(/* @__PURE__ */ xa(e, t));
	},
	nonempty(e) {
		return this.check(/* @__PURE__ */ xa(1, e));
	},
	max(e, t) {
		return this.check(/* @__PURE__ */ ba(e, t));
	},
	length(e, t) {
		return this.check(/* @__PURE__ */ Sa(e, t));
	},
	unwrap() {
		return this.element;
	}
});
function z(e, t) {
	return /* @__PURE__ */ Fa(Is, e, t);
}
var Ls = /*@__PURE__*/ w("ZodObject", (e, t) => {
	ns(), Fr.init(e, t), F.init(e, t), e._zod.processJSONSchema = (t, n, r) => Co(e, t, n, r), Ze(e, "shape", (e) => e._zod.def.shape, !1);
}, {
	keyof() {
		return V(Object.keys(this._zod.def.shape));
	},
	catchall(e) {
		return this.clone(y(this._zod.def, { catchall: e }));
	},
	passthrough() {
		return this.clone(y(this._zod.def, { catchall: Ns() }));
	},
	loose() {
		return this.clone(y(this._zod.def, { catchall: Ns() }));
	},
	strict() {
		return this.clone(y(this._zod.def, { catchall: Fs() }));
	},
	strip() {
		return this.clone(y(this._zod.def, { catchall: void 0 }));
	},
	extend(e) {
		return Ee(this, e);
	},
	safeExtend(e) {
		return Oe(this, e);
	},
	merge(e) {
		return ke(this, e);
	},
	pick(e) {
		return Ce(this, e);
	},
	omit(e) {
		return Te(this, e);
	},
	partial(...e) {
		return Ae(Qs, this, e[0]);
	},
	exactPartial(...e) {
		return Ae(ec, this, e[0], "exactPartial");
	},
	required(...e) {
		return je(cc, this, e[0]);
	}
});
function B(e, t) {
	return new Ls({
		type: "object",
		shape: e,
		catchall: Fs(),
		...b(t)
	});
}
var Rs = /*@__PURE__*/ w("ZodUnion", (e, t) => {
	Lr.init(e, t), F.init(e, t), e._zod.processJSONSchema = (t, n, r) => wo(e, t, n, r), e.options = t.options;
});
function zs(e, t) {
	return new Rs({
		type: "union",
		options: e,
		...b(t)
	});
}
var Bs = /*@__PURE__*/ w("ZodDiscriminatedUnion", (e, t) => {
	Rs.init(e, t), zr.init(e, t);
});
function Vs(e, t, n) {
	return new Bs({
		type: "union",
		options: t,
		discriminator: e,
		...b(n)
	});
}
var Hs = /*@__PURE__*/ w("ZodIntersection", (e, t) => {
	Br.init(e, t), F.init(e, t), e._zod.processJSONSchema = (t, n, r) => To(e, t, n, r);
});
function Us(e, t) {
	return new Hs({
		type: "intersection",
		left: e,
		right: t
	});
}
var Ws = /*@__PURE__*/ w("ZodTuple", (e, t) => {
	ns(), Ur.init(e, t), F.init(e, t), e._zod.processJSONSchema = (t, n, r) => Eo(e, t, n, r);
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
			items: e.items.map((e) => new Qs({
				type: "optional",
				innerType: e
			}))
		});
	}
});
function Gs(e, t, n) {
	let r = t instanceof O;
	return new Ws({
		type: "tuple",
		items: e,
		rest: r ? t : null,
		...b(r ? n : t)
	});
}
var Ks = /*@__PURE__*/ w("ZodRecord", (e, t) => {
	ns(), qr.init(e, t), F.init(e, t), e._zod.processJSONSchema = (t, n, r) => Ao(e, t, n, r), e.keyType = t.keyType, e.valueType = t.valueType;
});
function qs(e, t, n) {
	return !t || !t._zod ? new Ks({
		type: "record",
		keyType: I(),
		valueType: e,
		...b(t)
	}) : new Ks({
		type: "record",
		keyType: e,
		valueType: t,
		...b(n)
	});
}
var Js = /*@__PURE__*/ w("ZodEnum", (e, t) => {
	Jr.init(e, t), F.init(e, t), e._zod.processJSONSchema = (t, n, r) => _o(e, t, n, r), e.enum = t.entries, e.options = [...e._zod.values];
	let n = new Set(Object.keys(t.entries));
	e.extract = (e, r) => {
		let i = {};
		for (let r of e) if (n.has(r)) i[r] = t.entries[r];
		else throw Error(`Key ${r} not found in enum`);
		return new Js({
			...t,
			checks: [],
			...b(r),
			entries: i
		});
	}, e.exclude = (e, r) => {
		let i = { ...t.entries };
		for (let t of e) if (n.has(t)) delete i[t];
		else throw Error(`Key ${t} not found in enum`);
		return new Js({
			...t,
			checks: [],
			...b(r),
			entries: i
		});
	};
});
function V(e, t) {
	return new Js({
		type: "enum",
		entries: Array.isArray(e) ? Object.fromEntries(e.map((e) => [e, e])) : e,
		...b(t)
	});
}
var Ys = /*@__PURE__*/ w("ZodLiteral", (e, t) => {
	Yr.init(e, t), F.init(e, t), e._zod.processJSONSchema = (t, n, r) => vo(e, t, n, r), e.values = new Set(t.values), Object.defineProperty(e, "value", { get() {
		if (t.values.length > 1) throw Error("This schema contains multiple valid literal values. Use `.values` instead.");
		return t.values[0];
	} });
});
function H(e, t) {
	return new Ys({
		type: "literal",
		values: Array.isArray(e) ? e : [e],
		...b(t)
	});
}
var Xs = /*@__PURE__*/ w("ZodTransform", (e, t) => {
	ns(), Xr.init(e, t), F.init(e, t), e._zod.processJSONSchema = (t, n, r) => bo(e, t, n, r), e._zod.parse = (n, r) => {
		if (r.direction === "backward") throw new at(e.constructor.name);
		n.addIssue = (r) => {
			if (typeof r == "string") n.issues.push(He(r, n.value, t));
			else {
				let t = r;
				t.fatal && (t.continue = !1), t.code ??= "custom", "input" in t || (t.input = n.value), t.inst ??= e, n.issues.push(He(t));
			}
		};
		let i = t.transform(n.value, n);
		return i instanceof Promise ? i.then((e) => (n.value = e, n)) : (n.value = i, n);
	};
});
function Zs(e) {
	return new Xs({
		type: "transform",
		transform: e
	});
}
var Qs = /*@__PURE__*/ w("ZodOptional", (e, t) => {
	Qr.init(e, t), F.init(e, t), e._zod.processJSONSchema = (t, n, r) => Bo(e, t, n, r), e.unwrap = () => e._zod.def.innerType;
});
function $s(e) {
	return new Qs({
		type: "optional",
		innerType: e
	});
}
var ec = /*@__PURE__*/ w("ZodExactOptional", (e, t) => {
	$r.init(e, t), F.init(e, t), e._zod.processJSONSchema = (t, n, r) => Bo(e, t, n, r), e.unwrap = () => e._zod.def.innerType;
});
function tc(e) {
	return new ec({
		type: "optional",
		innerType: e
	});
}
var nc = /*@__PURE__*/ w("ZodNullable", (e, t) => {
	ei.init(e, t), F.init(e, t), e._zod.processJSONSchema = (t, n, r) => jo(e, t, n, r), e.unwrap = () => e._zod.def.innerType;
});
function rc(e) {
	return new nc({
		type: "nullable",
		innerType: e
	});
}
var ic = /*@__PURE__*/ w("ZodDefault", (e, t) => {
	ti.init(e, t), F.init(e, t), e._zod.processJSONSchema = (t, n, r) => Fo(e, t, n, r), e.unwrap = () => e._zod.def.innerType, e.removeDefault = e.unwrap;
});
function ac(e, t) {
	return new ic({
		type: "default",
		innerType: e,
		get defaultValue() {
			return typeof t == "function" ? t() : he(t);
		}
	});
}
var oc = /*@__PURE__*/ w("ZodPrefault", (e, t) => {
	ri.init(e, t), F.init(e, t), e._zod.processJSONSchema = (t, n, r) => Io(e, t, n, r), e.unwrap = () => e._zod.def.innerType;
});
function sc(e, t) {
	return new oc({
		type: "prefault",
		innerType: e,
		get defaultValue() {
			return typeof t == "function" ? t() : he(t);
		}
	});
}
var cc = /*@__PURE__*/ w("ZodNonOptional", (e, t) => {
	ii.init(e, t), F.init(e, t), e._zod.processJSONSchema = (t, n, r) => Mo(e, t, n, r), e.unwrap = () => e._zod.def.innerType;
});
function lc(e, t) {
	return new cc({
		type: "nonoptional",
		innerType: e,
		...b(t)
	});
}
var uc = /*@__PURE__*/ w("ZodCatch", (e, t) => {
	si.init(e, t), F.init(e, t), e._zod.processJSONSchema = (t, n, r) => Lo(e, t, n, r), e.unwrap = () => e._zod.def.innerType, e.removeCatch = e.unwrap;
});
function dc(e, t) {
	return new uc({
		type: "catch",
		innerType: e,
		catchValue: typeof t == "function" ? t : $e(t)
	});
}
var fc = /*@__PURE__*/ w("ZodPipe", (e, t) => {
	ci.init(e, t), F.init(e, t), e._zod.processJSONSchema = (t, n, r) => Ro(e, t, n, r), e.in = t.in, e.out = t.out;
});
function pc(e, t) {
	return new fc({
		type: "pipe",
		in: e,
		out: t
	});
}
var mc = /*@__PURE__*/ w("ZodReadonly", (e, t) => {
	ui.init(e, t), F.init(e, t), e._zod.processJSONSchema = (t, n, r) => zo(e, t, n, r), e.unwrap = () => e._zod.def.innerType;
});
function hc(e) {
	return new mc({
		type: "readonly",
		innerType: e
	});
}
var gc = /*@__PURE__*/ w("ZodCustom", (e, t) => {
	fi.init(e, t), F.init(e, t), e._zod.processJSONSchema = (t, n, r) => yo(e, t, n, r);
});
function _c(e, t = {}) {
	return /* @__PURE__ */ Ia(gc, e, t);
}
function vc(e, t) {
	return /* @__PURE__ */ La(e, t);
}
// src/zod-setup.ts
E({ jitless: !0 });
// package.json
var yc = "0.1.4", bc = (e) => ({
	ok: !1,
	problems: [`file: ${e}`]
});
function xc(e) {
	if (e.length > 262144) return bc("larger than 256 KB");
	let t;
	try {
		t = new TextDecoder("utf-8", {
			fatal: !0,
			ignoreBOM: !0
		}).decode(e);
	} catch {
		return bc("not valid UTF-8 text");
	}
	let n;
	try {
		n = JSON.parse(t);
	} catch (e) {
		return bc(`not valid JSON (${e.message})`);
	}
	let r;
	try {
		r = Sc(t);
	} catch {
		return bc("nested more than 32 levels deep");
	}
	return r === null ? wc(n) ? bc("contains invalid Unicode (a lone surrogate)") : {
		ok: !0,
		json: n
	} : bc(`the key "${r}" appears twice in one object`);
}
function Sc(e) {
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
var Cc = /[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/;
function wc(e) {
	return typeof e == "string" ? Cc.test(e) : Array.isArray(e) ? e.some(wc) : e && typeof e == "object" ? Object.entries(e).some(([e, t]) => Cc.test(e) || wc(t)) : !1;
}
// src/schema/text.ts
var Tc = /[\u007f-\u009f\u00ad\u034f\u061c\u115f-\u1160\u17b4-\u17b5\u180e\u200b-\u200f\u2028-\u202e\u2060-\u206f\u2800\u3164\ufeff\uffa0\ufff9-\ufffb]|[\u{e0000}-\u{e007f}]/u, U = (e) => !Tc.test(e);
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
var Ec = V([
	"small",
	"detailed",
	"bold"
]), Dc = "no hidden or right-to-left control characters", Oc = (e) => I().max(e).regex(/^[^\u0000-\u001f]*$/, "no control characters").refine(U, Dc), kc = I().min(1).max(40).regex(/^[^\u0000-\u001f ]([^\u0000-\u001f]*[^\u0000-\u001f ])?$/, "1 to 40 characters, no control characters, no space at either end").refine(U, Dc), Ac = I().regex(/^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/, "a date like 2027-06-30").refine((e) => {
	let [t, n, r] = e.split("-").map(Number), i = new Date(Date.UTC(t, n - 1, r));
	return i.getUTCMonth() === n - 1 && i.getUTCDate() === r;
}, "a date that exists on the calendar"), jc = I().max(40).regex(/^[A-Za-z][A-Za-z_]*(\/[A-Za-z0-9_+-]+){0,2}$/, "a time zone like Asia/Tokyo"), Mc = Vs("kind", [
	B({
		kind: H("weather"),
		look: Ec,
		units: V(["c", "f"])
	}),
	B({
		kind: H("calendar"),
		look: Ec,
		weekStart: V(["monday", "sunday"])
	}),
	B({
		kind: H("countdown"),
		look: Ec,
		label: kc,
		date: Ac
	}),
	B({
		kind: H("note"),
		look: Ec,
		text: Oc(200)
	}),
	B({
		kind: H("battery"),
		look: Ec
	}),
	B({
		kind: H("media"),
		look: Ec
	}),
	B({
		kind: H("worldclock"),
		look: Ec,
		zones: z(jc).min(1).max(4)
	}),
	B({
		kind: H("launch"),
		look: Ec
	})
]), Nc = V(["classic", "pop"]);
function Pc(e, t, n, r) {
	return B({
		...e,
		type: H("widget"),
		style: B({
			background: t,
			text: t,
			accent: t,
			radius: n,
			font: r,
			face: Nc.optional()
		}),
		props: Mc
	});
}
var Fc = {
	background: "color",
	text: "color",
	accent: "color",
	radius: "radius",
	font: "typography"
}, Ic = I().regex(/^#[0-9a-f]{6}$/i, "a colour like #5fe3cf"), Lc = I().min(1).max(40).regex(/^[^\u0000-\u001f ]([^\u0000-\u001f]*[^\u0000-\u001f ])?$/, "1 to 40 characters, no control characters, no space at either end"), W = I().max(40).regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "lowercase words joined by dashes"), Rc = I().regex(/^\d+\.\d+\.\d+$/, "a version like 1.0.0"), G = (e, t) => As().min(e).max(t), zc = (e) => !/^(con|prn|aux|nul|com[1-9\u00b9\u00b2\u00b3]|lpt[1-9\u00b9\u00b2\u00b3]|conin\$|conout\$)$/i.test(e.split(".")[0].trimEnd()), Bc = (e, t) => I().max(80).regex(RegExp(`^[a-z0-9][a-z0-9._-]*\\.(${e})$`, "i"), `a file name like ${t}`).refine(zc, "a reserved Windows name"), Vc = Bc("jpe?g|png|webp", "midnight-city.jpg"), Hc = /^\{([a-z]+)\.([a-z0-9]+(?:-[a-z0-9]+)*)\}$/, Uc = Hc.source.slice(1, -1), K = I().regex(RegExp(`^(#[0-9a-fA-F]{6}|${Uc})$`), "a colour like #5fe3cf, or a token link like {color.accent}"), q = zs([G(0, 48), I().regex(Hc, "a token link like {radius.md}")]), Wc = V([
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
]), Gc = [
	"display",
	"handwritten",
	"condensed",
	"modern",
	"geometric"
], Kc = [
	"inter",
	"poppins",
	"montserrat",
	"dmsans",
	"jetbrains",
	"bebas"
], qc = zs([Wc, I().regex(Hc, "a token link like {typography.ui}")]), Jc = V([
	"cover",
	"contain",
	"center",
	"tile"
]), Yc = V([
	"top-left",
	"top-center",
	"top-right",
	"center-left",
	"center",
	"center-right",
	"bottom-left",
	"bottom-center",
	"bottom-right"
]), Xc = V(["above-windows", "desktop"]), Zc = zs([G(1, 1e4), H("auto")]), Qc = B({
	anchor: Yc,
	x: G(-1e4, 1e4),
	y: G(-1e4, 1e4),
	width: Zc,
	height: Zc
}), $c = (e) => U(e) && e.split("\\").slice(1).filter(Boolean).every((e) => zc(e) && !/[ .]$/.test(e)), el = I().max(260).regex(/^[a-z]:\\[^<>"|?*:\u0000-\u001f]+\.(exe|lnk)$/i, "a full path to an .exe or .lnk file").refine($c, "a path with no device names (like nul or com1), no name ending in a space or dot, and no hidden characters"), tl = I().max(260).regex(/^\/[^\u0000-\u001f\u007f]*[^/\u0000-\u001f\u007f]\.app$/i, "a full path to an .app, like /Applications/Notes.app").refine((e) => U(e) && !e.split("/").some((e) => e === "..") && !e.split("/").slice(0, -1).some((e) => /\.app$/i.test(e)), "a path with no .. , no .app folder inside another and no hidden characters"), nl = B({
	name: Lc.refine(U, "a name with no hidden characters"),
	path: I().max(260).superRefine((e, t) => {
		let n = (e.startsWith("/") ? tl : el).safeParse(e);
		if (!n.success) for (let e of n.error.issues) t.addIssue({
			code: "custom",
			message: e.message
		});
	})
}), J = {
	id: W,
	display: W,
	layer: Xc,
	frame: Qc
}, rl = B({
	...J,
	type: H("dock"),
	style: B({
		background: K,
		accent: K,
		radius: q
	}),
	props: B({
		iconSize: G(32, 80),
		autoHide: R(),
		pinned: z(nl).max(24),
		magnify: G(110, 200).optional()
	})
}), il = B({
	...J,
	type: H("clock"),
	style: B({
		color: K,
		font: qc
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
}), al = B({
	background: K,
	accent: K,
	radius: q
}), ol = V([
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
]), sl = V([
	"start",
	"search",
	"apps",
	"tray",
	"clock"
]), cl = B({
	...J,
	type: H("taskbar"),
	style: B({
		background: K,
		accent: K,
		text: K,
		radius: q
	}),
	props: B({
		position: V(["bottom", "top"]),
		height: G(32, 64),
		labels: R(),
		centered: R(),
		autoHide: R(),
		look: V(["bar", "pills"]).optional(),
		items: z(sl).max(5).refine((e) => new Set(e).size === e.length, "each item once").optional(),
		trayIcons: z(ol).max(10).refine((e) => new Set(e).size === e.length, "each icon once").optional()
	})
}), ll = V([
	"alt+space",
	"ctrl+space",
	"ctrl+alt+space",
	"win+shift+space"
]), ul = B({
	...J,
	type: H("launcher"),
	style: B({
		background: K,
		accent: K,
		radius: q,
		font: qc
	}),
	props: B({
		hotkey: ll,
		width: G(480, 900),
		results: G(4, 12),
		webSearch: R()
	})
}), dl = B({
	...J,
	type: H("start"),
	style: al,
	props: B({
		columns: G(3, 8),
		showRecent: R(),
		pinned: z(nl).max(48)
	})
}), fl = [
	"notifications",
	"language",
	"power"
], pl = B({
	...J,
	type: H("tray"),
	style: al,
	props: B({
		toggles: z(ol).max(10).refine((e) => new Set(e).size === e.length, "each toggle once"),
		showMedia: R()
	})
}), ml = [
	"taskbar",
	"launcher",
	"start",
	"tray"
], hl = Pc(J, K, q, qc), gl = B({
	...J,
	type: H("rail"),
	style: B({
		background: K,
		accent: K,
		text: K,
		radius: q
	}),
	props: B({
		side: V(["left", "right"]),
		width: G(36, 72),
		clock: R(),
		workspaces: G(0, 10),
		autoHide: R()
	})
}), _l = V([
	"overview",
	"media",
	"performance",
	"workspaces"
]), vl = V(["win+shift+d", "ctrl+alt+shift+d"]), yl = B({
	...J,
	type: H("dashboard"),
	style: B({
		background: K,
		accent: K,
		text: K,
		radius: q,
		font: qc
	}),
	props: B({
		edge: V([
			"top",
			"left",
			"right"
		]),
		tabs: z(_l).min(1).max(4).refine((e) => new Set(e).size === e.length, "each tab once"),
		hotkey: vl
	})
}), bl = ["rail", "dashboard"], xl = B({
	...J,
	type: H("notifications"),
	style: B({
		background: K,
		accent: K,
		text: K,
		radius: q
	}),
	props: B({ showCalendar: R() })
}), Sl = [
	"media",
	"volume",
	"battery"
], Cl = B({
	...J,
	type: H("island"),
	style: B({
		background: K,
		accent: K,
		text: K
	}),
	props: B({
		shows: z(V(Sl)).min(1).max(3).refine((e) => new Set(e).size === e.length, "each one once"),
		expandOnHover: R()
	})
}), wl = ["notifications", "island"], Tl = Vs("type", [
	rl,
	il,
	cl,
	ul,
	dl,
	pl,
	hl,
	gl,
	yl,
	xl,
	Cl
]), Y = {
	background: "color",
	accent: "color",
	radius: "radius"
}, El = {
	dock: { ...Y },
	clock: {
		color: "color",
		font: "typography"
	},
	taskbar: {
		...Y,
		text: "color"
	},
	launcher: {
		...Y,
		font: "typography"
	},
	start: { ...Y },
	tray: { ...Y },
	widget: { ...Fc },
	rail: {
		...Y,
		text: "color"
	},
	dashboard: {
		...Y,
		text: "color",
		font: "typography"
	},
	notifications: {
		...Y,
		text: "color"
	},
	island: {
		background: "color",
		accent: "color",
		text: "color"
	}
}, Dl = B({
	id: V([
		"side",
		"main-notes",
		"stack",
		"three",
		"wide-centre",
		"grid",
		"focus"
	]),
	gap: zs([
		H(0),
		H(8),
		H(16)
	])
}), Ol = B({
	border: K,
	corners: V([
		"default",
		"round",
		"small",
		"square"
	])
}), kl = B(Object.fromEntries([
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
].map((e) => [e, W.optional()]))), Al = B(Object.fromEntries([
	"click",
	"open",
	"close",
	"notify"
].map((e) => [e, W.optional()]))), jl = B({
	corner: V([
		"top-left",
		"top-right",
		"bottom-left",
		"bottom-right"
	]),
	iconSize: G(32, 96),
	spacingX: G(0, 64),
	spacingY: G(0, 64),
	label: K,
	labelShadow: R(),
	tint: K,
	tintStrength: G(0, 60)
}), Ml = /\.(appinstaller|application|appref-ms|appx|appxbundle|bat|chm|cmd|com|cpl|diagcab|dll|exe|gadget|hta|inf|iso|jar|jnlp|js|jse|library-ms|lnk|msc|msi|msix|msixbundle|msp|pif|ps1|psc1|psm1|reg|scf|scr|sct|search-ms|settingcontent-ms|theme|themepack|url|vbe|vbs|vhd|vhdx|ws|wsc|wsf|wsh|xll)$/i, Nl = (e) => I().max(e).regex(/^https:\/\/[a-z0-9-]+(\.[a-z0-9-]+)*(:\d{1,5})?(\/[^\s"<>\\^`{|}\u0000-\u001f]*)?$/i, "an https:// web address").refine(U, "an address with no hidden characters"), Pl = Vs("kind", [
	B({
		kind: H("app"),
		value: el
	}),
	B({
		kind: H("folder"),
		value: I().max(260).regex(/^[a-z]:\\([^<>"|?*:\u0000-\u001f]*[^<>"|?*:\u0000-\u001f .])?$/i, "a full path to a folder, like C:\\Users").refine((e) => !Ml.test(e.replace(/\\+$/, "")), "a folder, not a file Windows would run").refine($c, "a path with no device names (like nul or com1), no name ending in a space or dot, and no hidden characters")
	}),
	B({
		kind: H("link"),
		value: Nl(2e3)
	}),
	B({
		kind: H("page"),
		value: W
	})
]), Fl = V([
	"ctrl+alt+shift+1",
	"ctrl+alt+shift+2",
	"ctrl+alt+shift+3",
	"ctrl+alt+shift+4",
	"ctrl+alt+shift+5",
	"ctrl+alt+shift+6",
	"ctrl+alt+shift+7",
	"ctrl+alt+shift+8",
	"ctrl+alt+shift+9"
]), Il = B({
	id: W,
	label: Lc.refine(U, "a name with no hidden characters"),
	target: Pl,
	icon: W.optional(),
	hotkey: Fl.optional(),
	col: G(0, 31),
	row: G(0, 31),
	enabled: R()
}), Ll = B({
	thickness: G(2, 24),
	color: K,
	radius: q
}), Rl = B({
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
}), zl = V(["light", "dark"]), Bl = B({
	appearance: B({
		windows: zl,
		apps: zl
	}).optional(),
	accent: K.optional(),
	lockScreen: W.optional()
}).refine((e) => Object.values(e).some((e) => e !== void 0), "set at least one of appearance, accent or lockScreen, or leave system out"), Vl = B({
	creator: Lc.refine(U, "a name with no hidden characters").optional(),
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
	source: Nl(300).optional()
}).refine((e) => Object.values(e).some((e) => e !== void 0), "give at least one of creator, licence or source, or leave credit out"), Hl = I().regex(/^[0-9a-f]{64}$/, "64 lowercase hex characters"), Ul = Vs("kind", [
	B({
		id: W,
		kind: H("image"),
		file: Vc,
		sha256: Hl,
		bytes: G(1, 5e7),
		credit: Vl.optional()
	}),
	B({
		id: W,
		kind: H("cursor"),
		file: Bc("cur|ani", "arrow.cur"),
		sha256: Hl,
		bytes: G(1, 1e6),
		credit: Vl.optional()
	}),
	B({
		id: W,
		kind: H("sound"),
		file: Bc("wav", "click.wav"),
		sha256: Hl,
		bytes: G(1, 2e6),
		credit: Vl.optional()
	}),
	B({
		id: W,
		kind: H("icon"),
		file: Bc("png|webp|ico", "folder.png"),
		sha256: Hl,
		bytes: G(1, 512e3),
		credit: Vl.optional()
	})
]), Wl = (e) => qs(I().max(32).regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "token names are lowercase words joined by dashes"), e).refine((e) => Object.keys(e).length <= 64, "at most 64 tokens in a group"), Gl = B({
	format: H("crackedui.theme"),
	schemaVersion: zs([
		H(1),
		H(2),
		H(3),
		H(4),
		H(5),
		H(6),
		H(7),
		H(8),
		H(9)
	]),
	metadata: B({
		id: W,
		name: Lc,
		version: Rc,
		author: Lc.optional(),
		description: I().max(280).regex(/^[^\u0000-\u001f]*$/, "no control characters").optional(),
		remixOf: B({
			id: I().regex(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/, "a published theme's id"),
			name: Lc
		}).optional()
	}),
	compatibility: B({
		minimumAppVersion: Rc,
		minimumRuntimeVersion: Rc,
		platforms: z(V(["windows", "macos"])).min(1).refine((e) => new Set(e).size === e.length, "each platform once")
	}),
	designTokens: B({
		color: Wl(Ic),
		typography: Wl(Wc),
		radius: Wl(G(0, 48))
	}),
	assets: z(Ul).max(64),
	displays: z(B({
		id: W,
		match: H("primary"),
		wallpaper: B({
			asset: W,
			fit: Jc
		})
	})).length(1, "exactly one display for now"),
	components: z(Tl).max(32),
	windows: Ol.optional(),
	cursor: kl.optional(),
	sounds: Al.optional(),
	desktop: jl.optional(),
	shortcuts: z(Il).max(48).optional(),
	edge: Ll.optional(),
	motion: Rl.optional(),
	layout: Dl.optional(),
	system: Bl.optional()
});
Object.keys(Gl.shape);
var Kl = (e) => e.components.some((e) => ml.includes(e.type)) || e.assets.some((e) => e.kind !== "image") || !!(e.windows || e.cursor || e.sounds), ql = (e) => !!(e.desktop || e.shortcuts) || e.assets.some((e) => e.kind === "icon") || e.components.some((e) => e.type === "widget" || e.type === "tray" && e.props.toggles.some((e) => fl.includes(e)) || e.type === "taskbar" && e.props.look === "pills" || "font" in e.style && Gc.includes(e.style.font)) || Object.values(e.designTokens?.typography ?? {}).some((e) => Gc.includes(e)), Jl = (e) => !!(e.edge || e.motion) || e.components.some((e) => bl.includes(e.type) || e.type === "taskbar" && (e.props.items !== void 0 || e.props.trayIcons !== void 0)), Yl = (e) => !!e.compatibility?.platforms.includes("macos"), Xl = (e) => !!e.layout || e.components.some((e) => wl.includes(e.type) || e.type === "clock" && e.props.face !== void 0 || e.type === "dock" && e.props.magnify !== void 0), Zl = (e) => !!e.system, Ql = (e) => !!e.metadata.remixOf || e.assets.some((e) => e.credit), $l = (e) => e.components.some((e) => "font" in e.style && Kc.includes(e.style.font) || e.type === "widget" && e.style.face !== void 0) || Object.values(e.designTokens?.typography ?? {}).some((e) => Kc.includes(e)), eu = (e, t) => Object.prototype.hasOwnProperty.call(e, t);
function tu(e, t) {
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
	}), e.schemaVersion === 1 && Kl(e) && n(["schemaVersion"], "this theme uses theme format 2 parts, so schemaVersion must be 2"), e.schemaVersion < 3 && ql(e) && n(["schemaVersion"], "this theme uses theme format 3 parts, so schemaVersion must be 3"), e.schemaVersion < 4 && Jl(e) && n(["schemaVersion"], "this theme uses theme format 4 parts, so schemaVersion must be 4"), e.schemaVersion < 5 && Yl(e) && n(["schemaVersion"], "this theme lists macos, a theme format 5 platform, so schemaVersion must be 5"), e.schemaVersion < 6 && Xl(e) && n(["schemaVersion"], "this theme uses theme format 6 parts, so schemaVersion must be 6"), e.schemaVersion < 7 && Zl(e) && n(["schemaVersion"], "this theme sets Windows' own look, a theme format 7 part, so schemaVersion must be 7"), e.schemaVersion < 8 && Ql(e) && n(["schemaVersion"], "this theme uses credit or remixOf, theme format 8 parts, so schemaVersion must be 8"), e.schemaVersion < 9 && $l(e) && n(["schemaVersion"], "this theme uses a theme format 9 font or widget face, so schemaVersion must be 9");
	for (let t of [
		...ml,
		...bl,
		...wl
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
		let i = r === void 0 ? null : Hc.exec(r);
		i && i[1] !== "color" ? n(t, `links to ${r}, but ${t[t.length - 1]} needs a color token`) : i && !eu(e.designTokens.color, i[2]) && n(t, `there's no token called ${r}`);
	};
	c(["windows", "border"], e.windows?.border), c(["desktop", "label"], e.desktop?.label), c(["desktop", "tint"], e.desktop?.tint), c(["edge", "color"], e.edge?.color), c(["system", "accent"], e.system?.accent);
	let l = e.system?.lockScreen, u = l === void 0 ? null : o(l) ?? "missing";
	u === "missing" ? n(["system", "lockScreen"], `no asset called "${l}"`) : u && u !== "image" && n(["system", "lockScreen"], `"${l}" is a ${u}, not a picture`);
	let d = typeof e.edge?.radius == "string" ? Hc.exec(e.edge.radius) : null;
	d && d[1] !== "radius" ? n(["edge", "radius"], `links to ${e.edge.radius}, but radius needs a radius token`) : d && !eu(e.designTokens.radius, d[2]) && n(["edge", "radius"], `there's no token called ${e.edge.radius}`);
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
			let o = typeof a == "string" ? Hc.exec(a) : null;
			if (!o) continue;
			let s = El[t.type][i];
			o[1] === s ? eu(e.designTokens[s], o[2]) || n([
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
var nu = Gl.superRefine(tu), ru = (e, t) => {
	let [n, r] = [e, t].map((e) => e.split(".").map(Number));
	for (let e = 0; e < 3; e++) if (n[e] !== r[e]) return n[e] > r[e];
	return !1;
};
function iu(e) {
	if (!e || typeof e != "object" || Array.isArray(e)) return "file: not a theme (expected a JSON object)";
	let t = e;
	if (t.format !== "crackedui.theme") return "format: not a QloudUI theme (expected \"crackedui.theme\")";
	if (typeof t.schemaVersion == "number" && t.schemaVersion > 9) return `schemaVersion: made for a newer QloudUI (theme format ${t.schemaVersion}). Update QloudUI to open it.`;
	let n = t.compatibility && typeof t.compatibility == "object" ? t.compatibility.minimumAppVersion : void 0;
	return typeof n == "string" && /^\d+\.\d+\.\d+$/.test(n) && ru(n, "0.1.4") ? `compatibility.minimumAppVersion: needs QloudUI ${n} or newer (this is ${yc})` : null;
}
function au(e) {
	let t = iu(e);
	if (t) return {
		ok: !1,
		problems: [t]
	};
	let n = nu.safeParse(e);
	return n.success ? {
		ok: !0,
		theme: n.data
	} : {
		ok: !1,
		problems: n.error.issues.map((e) => `${e.path.join(".") || "file"}: ${e.message}`)
	};
}
var ou = Object.values(/* @__PURE__ */ Object.assign({
	"../../resources/default-themes/arena.json": e,
	"../../resources/default-themes/catppuccin-mocha.json": t,
	"../../resources/default-themes/cloud-nine.json": n,
	"../../resources/default-themes/cumulus.json": r,
	"../../resources/default-themes/ink-paper.json": i,
	"../../resources/default-themes/lofi-room.json": a,
	"../../resources/default-themes/midnight-city.json": o,
	"../../resources/default-themes/study-os.json": s
})).map((e) => nu.parse(e));
Object.values(/* @__PURE__ */ Object.assign({
	"../../resources/premium-themes/dune-hour.json": c,
	"../../resources/premium-themes/glasshouse.json": l,
	"../../resources/premium-themes/ice-cave.json": u,
	"../../resources/premium-themes/kyoto-rain.json": d,
	"../../resources/premium-themes/night-orbit.json": f
})).map((e) => nu.parse(e));
// src/import-words.ts
var su = 40, X = "Nothing in it was run.", cu = {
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
function lu(e) {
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
	let i = [...new Set(e.map((e) => cu[e.split(/[.:]/)[0]] ?? cu.file))], a = i.length > 1 ? `${i.slice(0, -1).join(", ")} and ${i[i.length - 1]}` : i[0], o = /^([^:\s]+): /.exec(t)?.[1];
	return `It has settings this app can't read, in ${a}${o && o !== "file" ? `, starting with ${o}` : ""}, so it can't be opened. ${X}`;
}
function uu(e) {
	let t = e.slice(0, su);
	return /[\uD800-\uDBFF]$/.test(t) && (t = t.slice(0, -1)), t.trimEnd();
}
function du(e) {
	if (!e.length) return {
		ok: !1,
		say: `It's empty. ${X}`
	};
	if (e[0] === 239 && e[1] === 187 && e[2] === 191) return {
		ok: !1,
		say: `It starts with a hidden mark some editors add (a byte-order mark), which a theme file can't have. Save it as UTF-8 without one. ${X}`
	};
	let t = xc(e);
	if (!t.ok) return {
		ok: !1,
		say: lu(t.problems)
	};
	let n = [], r = t.json?.metadata;
	r && typeof r.name == "string" && r.name.length > su && (r.name = uu(r.name), n.push(`Its name was longer than ${su} characters, so it's kept as "${r.name}".`));
	let i = au(t.json);
	return i.ok ? {
		ok: !0,
		theme: i.theme,
		notes: n
	} : {
		ok: !1,
		say: lu(i.problems)
	};
}
// src/open-bundle.ts
var fu = 5e7, pu = {
	cursor: 1e6,
	sound: 2e6,
	icon: 512e3
}, mu = "setup.json", hu = ou.map((e) => ({
	name: e.metadata.name,
	asset: e.assets.find((t) => t.id === e.displays[0].wallpaper.asset)
})), gu = 64e6, _u = 66, vu = /^[a-z0-9-]+\.[a-z0-9]+$/, yu = (e) => e.kind === "image" ? fu : pu[e.kind], bu = new Set(hu.map((e) => e.asset.sha256)), xu = (e) => e.assets.filter((e) => !bu.has(e.sha256)), Su = Uint32Array.from({ length: 256 }, (e, t) => {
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
function Eu(e) {
	let t = new DataView(e.buffer, e.byteOffset, e.byteLength), n = -1;
	for (let r = e.length - 22; r >= Math.max(0, e.length - 22 - 65535); r--) if (t.getUint32(r, !0) === 0x6054b50) {
		n = r;
		break;
	}
	if (n < 0) return "damaged";
	let r = t.getUint16(n + 10, !0), i = t.getUint32(n + 12, !0), a = t.getUint32(n + 16, !0);
	if (r > _u) return `has ${r} files inside. A theme carries at most 64`;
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
		if (!vu.test(g)) return `has a file named "${[...g].slice(0, 60).join("")}" inside. A theme's files have plain names and no folders`;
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
async function Du(e) {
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
var Ou = (e) => [...new Uint8Array(e)].map((e) => e.toString(16).padStart(2, "0")).join(""), ku = (e) => e >= 1e6 ? `${(e / 1e6).toFixed(1).replace(/\.0$/, "")} MB` : `${Math.max(1, Math.round(e / 1e3))} KB`;
async function Au(e, t, n) {
	if (e.length > 64e6) return {
		ok: !1,
		say: `is ${ku(e.length)}. A theme with its files can be up to ${ku(gu)}`
	};
	let r = Eu(e);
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
		say: `would unpack to ${ku(i)}. A theme with its files can be up to ${ku(a)}`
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
	let s = await Du(o);
	if (!s) return {
		ok: !1,
		say: "has a damaged theme.json"
	};
	let c = du(s);
	if (!c.ok) return {
		ok: !1,
		say: `has a theme inside with a problem. ${c.say.replace(/\.$/, "")}`
	};
	let l = new Map(xu(c.theme).map((e) => [e.file, e])), u = [], d;
	for (let e of r) {
		if (e === o) continue;
		if (t && e.name === "setup.json") {
			let n = e.size <= 5e6 ? await Du(e) : null, r = n && t(n);
			if (!r) return {
				ok: !1,
				say: `has a damaged ${mu} inside`
			};
			d = r;
			continue;
		}
		let n = l.get(e.name);
		if (!n) return {
			ok: !1,
			say: `has ${e.name} inside, which the theme doesn't use`
		};
		if (e.size > yu(n)) return {
			ok: !1,
			say: `has ${e.name} inside at ${ku(e.size)}. ${{
				image: "Pictures",
				cursor: "Cursors",
				sound: "Sounds",
				icon: "Icons"
			}[n.kind]} can be up to ${ku(yu(n))}`
		};
		let r = await Du(e), i = {
			ok: !1,
			say: `has ${e.name} inside, which was changed after the theme was made, so nothing was added`
		};
		if (!r || r.length !== n.bytes) return r ? i : {
			ok: !1,
			say: `has a damaged ${e.name} inside`
		};
		if (Ou(await crypto.subtle.digest("SHA-256", r)) !== n.sha256) return i;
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
var ju = {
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
function Mu(e) {
	let t = /* @__PURE__ */ new Set(["wallpaper", ...e.components.map((e) => e.type)]);
	return e.windows && t.add("windows"), e.cursor && Object.values(e.cursor).some(Boolean) && t.add("cursor"), e.sounds && Object.values(e.sounds).some(Boolean) && t.add("sounds"), e.desktop && t.add("desktop"), e.edge && t.add("edge"), e.motion && t.add("motion"), e.layout && t.add("layout"), e.system && t.add("system"), e.shortcuts?.length && t.add("shortcuts"), Object.keys(ju).filter((e) => t.has(e));
}
var Nu = (e) => ({
	parts: Mu(e),
	platforms: e.compatibility.platforms,
	version: /^(\d{1,5}\.){2}\d{1,5}$/.test(e.metadata.version) ? e.metadata.version : null,
	format: e.schemaVersion
}), Pu = {
	IHDR: 13,
	PLTE: 768,
	tRNS: 256,
	gAMA: 4,
	cHRM: 32,
	sRGB: 1,
	sBIT: 4,
	cICP: 4
}, Fu = {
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
}, Iu = [
	219,
	192,
	193,
	194,
	196,
	218,
	221
], Lu = 2e4;
function Ru(e) {
	let t = new DataView(e.buffer, e.byteOffset, e.byteLength), n = (t, n) => String.fromCharCode(...e.subarray(t, t + n)), r = [], i = /* @__PURE__ */ new Set(), a = (e, t, n) => n <= (e[t] ?? -1) && !i.has(t) && !!i.add(t), o = 0;
	try {
		if (e[0] === 255 && e[1] === 216 && e[2] === 255) for (let e = 2;;) {
			if (t.getUint8(e) !== 255 || ++o > Lu) return null;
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
			if (Iu.includes(s) || s === 224 && n(e + 4, 5) === "JFIF\0" && a({ JFIF: 18 }, "JFIF", c) || s === 238 && n(e + 4, 5) === "Adobe" && a({ Adobe: 16 }, "Adobe", c) || r.push([e, e + c]), s === 218 && c !== 8 + 2 * t.getUint8(e + 4)) return null;
			if (e += c, s === 218) for (i.add("scan"); t.getUint8(e) !== 255 || t.getUint8(e + 1) === 0 || t.getUint8(e + 1) >= 208 && t.getUint8(e + 1) <= 215;) e++;
		}
		if (n(0, 8) === "PNG\r\n\n") {
			if (n(12, 4) !== "IHDR" || t.getUint32(8) !== 13) return null;
			for (let s = 8;;) {
				let c = t.getUint32(s), l = n(s + 4, 4), u = s;
				if (++o > Lu) return null;
				if (s += 12 + c, t.getUint8(s - 1), l === "IEND") return i.has("IDAT") && c === 0 ? {
					is: "png",
					end: s,
					extra: r
				} : null;
				if (l === "IDAT") {
					if (!i.has(l) && ((e[u + 8] & 15) != 8 || t.getUint16(u + 8) % 31)) return null;
					i.add(l);
				} else a(Pu, l, c) || r.push([u, s]);
			}
		}
		if (n(0, 4) === "RIFF") {
			let s = Fu[n(8, 4)], c = t.getUint32(4, !0), l = 8 + c + (c % 2 && e.length > 8 + c ? 1 : 0);
			if (!s || l > e.length) return null;
			for (let i = 12; i < 8 + c;) {
				let c = n(i, 4), u = t.getUint32(i + 4, !0), d = Math.min(i + 8 + u + u % 2, l);
				if (i + 8 + u > l || ++o > Lu) return null;
				if (c === "LIST" && n(i + 8, 4) !== "fram" || !a(s.most, c, u)) r.push([i, d]), i = d;
				else {
					if (c === "LIST") for (let r = i + 12; r < i + 8 + u;) {
						let a = t.getUint32(r + 4, !0), o = n(r, 4) === "icon" && r + 8 + a <= i + 8 + u ? Ru(e.subarray(r + 8, r + 8 + a)) : null;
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
					let t = Ru(e.subarray(r, i));
					if (!t || t.end !== a || t.extra.length) return null;
				} else if (t.getUint32(r, !0) !== 40 || a < zu(t, r)) return null;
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
function zu(e, t) {
	let n = e.getInt32(t + 4, !0), r = Math.abs(e.getInt32(t + 8, !0)) / 2, i = e.getUint16(t + 14, !0);
	return n > 0 && r >= 1 && i > 0 ? 40 + Math.ceil(n * i / 32) * 4 * r : 1e400;
}
var Bu = 5242880, Vu = I().max(40).regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "lowercase words joined by dashes"), Hu = I().regex(/^\d+\.\d+\.\d+$/, "a version like 1.0.0"), Z = (e, t) => As().min(e).max(t), Uu = "no hidden or right-to-left control characters", Wu = (e) => I().min(1).max(e).regex(/^[^\u0000-\u001f]*$/, "no control characters").refine(U, Uu).refine((e) => !/:\/\/|\\|\.\.\//.test(e), "no web addresses or paths"), Gu = I().regex(/^[0-9a-f]{64}$/, "64 lowercase hex characters"), Ku = (e) => {
	let [t, n, r] = e.split("-").map(Number), i = new Date(Date.UTC(t, n - 1, r));
	return i.getUTCMonth() === n - 1 && i.getUTCDate() === r;
}, qu = V([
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
]), Ju = [
	"cpu",
	"memory",
	"network",
	"battery",
	"volume",
	"disk"
], Yu = V([
	"time",
	"date",
	"media",
	"weather",
	"calendar",
	"countdown",
	...Ju
]), Xu = V(Ju), Zu = zs([V([
	"accent",
	"text",
	"surface",
	"muted"
]), I().regex(/^#[0-9a-f]{6}$/i, "a colour like #5fe3cf")]), Qu = [
	"dot",
	"bolt",
	"wave",
	"star",
	"chevron"
], $u = [
	"grain",
	"lines",
	"dots",
	"glow",
	"stripes",
	"grid",
	"rings",
	"waves",
	"checks"
], ed = [
	"circle",
	"square",
	"diamond",
	"triangle",
	"cross",
	"ring"
], Q = {
	at: Gs([
		Z(0, 2e3),
		Z(0, 2e3),
		Z(1, 2e3),
		Z(1, 2e3)
	]),
	color: Zu.optional(),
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
}, td = Vs("block", [
	B({
		block: H("text"),
		...Q,
		reading: Yu.optional(),
		text: Wu(24).optional(),
		size: V([
			"sm",
			"md",
			"lg"
		]).optional()
	}).refine((e) => e.reading === void 0 != (e.text === void 0), "give either a reading or a text, not both"),
	B({
		block: H("icon"),
		...Q,
		icon: V(Qu)
	}),
	B({
		block: H("ring"),
		...Q,
		reading: Xu.optional()
	}),
	B({
		block: H("bar"),
		...Q,
		reading: Xu.optional()
	}),
	B({
		block: H("graph"),
		...Q,
		reading: Xu
	}),
	B({
		block: H("waveform"),
		...Q,
		reading: V(["volume", "media"]).optional()
	}),
	B({
		block: H("picture"),
		...Q,
		art: V($u)
	}),
	B({
		block: H("list"),
		...Q,
		rows: z(Yu).min(1).max(4)
	}),
	B({
		block: H("button"),
		...Q,
		label: Wu(16)
	}),
	B({
		block: H("shape"),
		...Q,
		shape: V(ed),
		outline: R().optional()
	}),
	B({
		block: H("gradient"),
		...Q,
		to: Zu,
		angle: Z(0, 359)
	})
]), nd = B({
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
			color: Zu
		}).optional(),
		shadow: V([
			"none",
			"soft",
			"lift",
			"hard"
		]).optional(),
		place: V(["left"]).optional()
	}),
	blocks: z(td).max(24)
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
})), rd = [
	"dock",
	"taskbar",
	"widget",
	"island",
	"start",
	"launcher"
], $ = I().regex(/^#[0-9a-f]{6}$/i, "a colour like #5fe3cf"), id = B({
	accent: $,
	text: $,
	surface: $
}), ad = {
	format: H(1),
	name: Wu(40)
}, od = [
	"timer",
	"todo",
	"photos",
	"clock"
], sd = B({
	...ad,
	kind: V(rd),
	look: nd,
	palette: id.optional(),
	app: V(od).optional(),
	minutes: Gs([Z(1, 120), Z(1, 60)]).optional()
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
}), cd = B({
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
}), ld = B({
	...ad,
	kind: H("theme"),
	palette: id,
	parts: B({
		dock: nd.optional(),
		taskbar: nd.optional(),
		island: nd.optional(),
		start: nd.optional(),
		launcher: nd.optional()
	}),
	scenes: z(cd).min(6).max(12).optional()
}).refine((e) => Object.keys(e.parts).length >= 2, {
	path: ["parts"],
	message: "a theme gives looks to at least two parts"
}).refine((e) => Object.keys(e.parts).every((t) => t === "taskbar" || e.parts[t]?.box.place === void 0), {
	path: ["parts"],
	message: "only a taskbar can stand on the left"
}), ud = I().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "a time like 07:30"), dd = Vs("type", [
	B({
		type: H("time"),
		from: ud,
		to: ud,
		days: z(As().min(0).max(6)).min(1).max(7).optional()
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
]), fd = [
	"24h",
	"seconds",
	"week",
	"short",
	"utc",
	"new-york",
	"tokyo",
	"sydney"
], pd = zs([R(), H("toggle")]), md = V(["light", "dark"]), hd = Vs("do", [
	B({
		do: H("scheme"),
		then: V([
			"light",
			"dark",
			"toggle"
		]),
		otherwise: md.optional()
	}),
	B({
		do: H("wallpaper-timetable"),
		then: R(),
		otherwise: R().optional()
	}),
	B({
		do: H("hide-widgets"),
		then: pd,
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
		then: V(fd),
		otherwise: V(fd).optional()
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
		then: pd,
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
		then: pd,
		otherwise: R().optional()
	}),
	B({
		do: H("open-app"),
		then: Z(1, 3)
	})
]), gd = [
	"volume",
	"mute",
	"open-app"
], _d = (e) => gd.includes(e), vd = [
	"scheme",
	"hide-widgets",
	"keep-awake",
	"mute",
	"volume",
	"open-app"
], yd = Vs("kind", [
	sd,
	ld,
	B({
		...ad,
		kind: H("plugin"),
		when: dd,
		do: z(hd).min(1).max(4)
	}).refine((e) => new Set(e.do.map((e) => e.do)).size === e.do.length, {
		path: ["do"],
		message: "each thing is done once"
	}).refine((e) => e.when.type === "time" || e.when.type === "sun" || e.when.type === "battery" || e.when.type === "fullscreen" || e.do.every((e) => !("otherwise" in e) || e.otherwise === void 0), {
		path: ["do"],
		message: "only a trigger with an outside has an otherwise"
	}).refine((e) => e.when.type === "hotkey" || e.do.every((e) => e.then !== "toggle"), {
		path: ["do"],
		message: "toggle is for a hotkey"
	}).refine((e) => e.when.type !== "hotkey" || e.do.every((e) => vd.includes(e.do)), {
		path: ["do"],
		message: "a hotkey can do one thing: switch the look, widgets, keep awake, mute, volume or open an app"
	}).refine((e) => e.when.type !== "switch" || e.do.every((e) => !_d(e.do)), {
		path: ["do"],
		message: "a switch holds things; volume, mute and open-app happen once"
	}),
	B({
		...ad,
		kind: H("wallpaper"),
		scenes: z(cd).min(6).max(12)
	})
]), bd = I().max(120).regex(/^[a-z]+\/[a-z0-9]+(-[a-z0-9]+)*\/\d+\.\d+\.\d+\/(item\.json|preview\.webp)$/, "a path like dock/dock-harbor/1.0.0/item.json");
z(B({
	id: Vu,
	kind: qu,
	name: Wu(40),
	line: Wu(120),
	tags: z(I().max(24).regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "lowercase words")).max(8),
	preview: bd.nullable(),
	file: bd,
	bytes: Z(1, Bu),
	sha256: Gu,
	version: Hu,
	min_app: Hu,
	systems: z(V(["windows", "mac"])).min(1).max(2),
	popular: Z(0, 1e9),
	added: I().regex(/^\d{4}-\d{2}-\d{2}$/).refine(Ku, "a day on the calendar"),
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
function xd(e) {
	if (e.length > 20480) return {
		ok: !1,
		problems: ["file: larger than 20 KB"]
	};
	let t = xc(e);
	if (!t.ok) return t;
	let n = yd.safeParse(t.json);
	return n.success ? {
		ok: !0,
		item: n.data
	} : {
		ok: !1,
		problems: n.error.issues.map((e) => `${e.path.join(".") || "file"}: ${e.message}`)
	};
}
// src/picture-size.ts
function Sd(e) {
	let t = (t, n) => String.fromCharCode(...e.subarray(t, n));
	return e[0] === 255 && e[1] === 216 && e[2] === 255 ? "image/jpeg" : t(0, 8) === "PNG\r\n\n" ? "image/png" : t(0, 4) === "RIFF" && t(8, 12) === "WEBP" ? "image/webp" : null;
}
function Cd(e, t) {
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
var wd = [
	"theme",
	"dock",
	"taskbar",
	"widget",
	"island",
	"start",
	"launcher",
	"plugin",
	"wallpaper"
], Td = 1e6, Ed = 300, Dd = 21e6, Od = [
	[/[^\s@]{1,64}@[^\s@.]{1,63}\.[^\s@]{1,63}|(?:^|[\s(:])@[a-z0-9_.]{3,}/i, (e) => `“${e}” is a contact or an account name. Your own name is shown next to it already.`],
	[/* @__PURE__ */ RegExp("\\b(?:https?|ftp):\\S*|\\bwww\\.\\S+|\\b[a-z0-9-]{2,}(?:\\.[a-z0-9-]{2,})*\\.(?:com|net|org|info|biz|io|gg|shop|store|xyz|site|online|app|dev|link|live|club|top|art|design|studio|tv|co|uk|de|fr|es|eu|ru|cn|bd|ly|ee|ai|cc|gl|page|website|tech|su|vip)\\b(?:/\\S*)?|\\b[a-z0-9-]+\\.[a-z]{2,}/\\S+", "i"), (e) => `“${e}” is a web address. Links aren't allowed.`],
	[/\+\d[\d\s().-]{7,}\d|\b(?:insta(?:gram)?|snap(?:chat)?|tik ?tok|discord|twitter|e-?mail|phone)\s*[:=]\s*\S+|\b[a-z][\w.]+#\d{4}\b/i, (e) => `“${e}” is a way to reach someone. Your own name is shown next to it already.`],
	[/\b(?:us\$|usd|eur|gbp|btc)\s?\d[\d.,]*|[$€£¥₹₿]\s?\d[\d.,]*|\b\d[\d.,]*\s?(?:[$€£¥₹₿]|(?:usd|eur|euros?|dollars?|gbp|btc)\b)/i, (e) => `“${e}” is a price. Everything on the Marketplace is free.`],
	[/\b(?:for sale|buy (?:now|it|my|me|this|the)|shop now|order now|purchase|discount|coupon|promo(?: ?code)?|\d+ ?% off|paid version|full version|pro version|premium version|unlock(?:s)? (?:the )?(?:full|pro|premium)|subscription|affiliate)\b/i, (e) => `“${e}” sounds like something for sale. Everything on the Marketplace is free.`],
	[/\b(?:donat(?:e|ions?)|patreon|ko-?fi|buymeacoffee|paypal|cash ?app|venmo|onlyfans|telegram|whatsapp|subscribe|sponsor(?:ed)?|giveaway|advert(?:isement)?|follow (?:me|us)|dm (?:me|us)|check out my|join (?:my|our)|visit (?:my|our))\b/i, (e) => `“${e}” sounds like an advert. Nothing on the Marketplace may promote something else.`]
], kd = /<\s*script|<\?php|javascript:|\bpowershell\b|\bcmd(?:\.exe)?\s*\/c|\bwscript\b|\bcreateobject\s*\(|\binvoke-(?:expression|webrequest)\b|\brundll32\b|\bmshta\b|#!\s*\/(?:usr\/)?bin\/|eicar-standard-antivirus-test-file/i, Ad = (e) => e.normalize("NFKD").replace(/[\p{Default_Ignorable_Code_Point}\p{M}\p{Cf}]|(?!\s)\p{Cc}/gu, "").replace(/\s+/g, " "), jd = {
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
}, Md = (e) => {
	let t = [...Ad(e).toLowerCase()].map((e) => jd[e] ?? e).join("");
	return /\bofficial\b/.test(t) || /q[li1][o0]ud|cloudui|crackedui/.test(t.replace(/[^a-z0-9]/g, ""));
};
function Nd(e, t) {
	if (!U(e)) return `${t} has hidden characters in it. Type it again.`;
	let n = Ad(e);
	if (kd.test(n)) return `${t} has text that looks like code (“${n.match(kd)[0].trim().slice(0, 40)}”). Take it out.`;
	for (let [e, r] of Od) {
		let i = n.match(e);
		if (i) return `${t}: ${r(i[0].trim().slice(0, 40))}`;
	}
	return null;
}
var Pd = (e) => "licence" in e && e.licence !== "own-work", Fd = (e, t = "") => typeof e == "string" ? [e] : e && typeof e == "object" ? Object.entries(e).flatMap(([n, r]) => t === "credit" && n === "source" && Pd(e) ? [] : Fd(r, n)) : [];
function Id(e, t, n, r) {
	let i = [
		Nd(e, "Its name"),
		Md(e) ? "Its name sounds like it's from QloudUI. Give it a name of its own." : null,
		Nd(t, "The line about it"),
		Nd(n, "What's new")
	], a = /* @__PURE__ */ new Set([e]);
	for (let e of Fd(r)) if (!a.has(e)) {
		a.add(e);
		let t = Nd(e, "A text inside it");
		t && i.push(t);
	}
	return i.filter((e) => e !== null);
}
var Ld = {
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
}, Rd = {
	image: "a picture",
	cursor: "a cursor",
	sound: "a sound",
	icon: "an icon"
}, zd = [
	"elf",
	"elf",
	"Ïúíþ\x07\0\0",
	"Ïúíþ\f\0\0",
	"pk\n\0",
	"pk\0",
	"pk-\0",
	"this program cannot be run",
	"this program must be run"
], Bd = [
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
], Vd = [];
for (let [e, t] of [["program", zd], ["script", Bd]]) for (let n of t) {
	let t = [...n].map((e) => e.charCodeAt(0)), r = t[0];
	for (let n of /* @__PURE__ */ new Set([r, r >= 97 && r <= 122 ? r - 32 : r])) (Vd[n] ??= []).push({
		bytes: t,
		is: e
	});
}
var Hd = (e) => e >= 65 && e <= 90 ? e + 32 : e;
function Ud(e) {
	let t = new DataView(e.buffer, e.byteOffset, e.byteLength);
	for (let n = 0; n < e.length; n++) {
		let r = e[n], i = Vd[r];
		if (i) for (let { bytes: t, is: r } of i) {
			let i = 1;
			for (; i < t.length && Hd(e[n + i]) === t[i];) i++;
			if (i === t.length) return r;
		}
		if (r === 77 && e[n + 1] === 90 && n + 64 <= e.length) {
			let r = n + t.getUint32(n + 60, !0);
			if (r + 4 <= e.length && t.getUint32(r) === 0x50450000) return "program";
		}
	}
	return null;
}
function Wd(e, t, n) {
	let r = Ru(n);
	if (!r || !Ld[t].includes(r.is)) return `${e} isn't really ${Rd[t]}.`;
	if (r.end !== n.length) return `${e} has something hidden after its end. Save it again in any picture or sound editor.`;
	if (r.extra.length) return `${e} carries something besides ${Rd[t]}. Submit it from the app, which takes that out.`;
	let i = Ud(n);
	return i && `${e} has a ${i} hidden inside.`;
}
function Gd(e) {
	let t = e.components.reduce((e, t) => e + (t.type === "dock" || t.type === "start" ? t.props.pinned.length : 0), 0), n = (e.shortcuts ?? []).filter((e) => e.target.kind !== "page").length;
	return [t && "It pins apps. A shared theme can't start programs on someone's computer.", n && "It has shortcuts to an app, a folder or a web page. A shared theme can't open those on someone's computer."].filter((e) => typeof e == "string");
}
var Kd = async (e) => Ou(await crypto.subtle.digest("SHA-256", e)), qd = new TextEncoder();
function Jd(e, t) {
	let n = Cd(e, "image/jpeg");
	return !n || !t ? "Its preview picture can't be read." : Math.max(n.width, n.height) > 1920 ? "Its preview picture is bigger than Full HD." : Math.abs(n.width / n.height - t.width / t.height) > .01 * (t.width / t.height) ? "Its preview picture isn't the same shape as the picture." : null;
}
async function Yd(e) {
	let t = (...e) => ({
		ok: !1,
		problems: [...new Set(e)].slice(0, 8)
	});
	if (!wd.includes(e.kind)) return t("This kind of thing can't be published yet.");
	if ([...e.about].length > 300 || !U(e.about)) return t("The line about it can be up to 300 characters, with no hidden ones.");
	let n = e.note ?? "";
	if ([...n].length > 300 || !U(n)) return t("What's new can be up to 300 characters, with no hidden ones.");
	let r = e.maker.trim(), i = Nd(r, "Your profile name") ?? (Md(r) ? "Your profile name sounds like it's from QloudUI. Change it on your Profile first." : null);
	if (i) return t(i);
	let a = e.picture && (e.picture.length > 1e6 ? "Its preview picture is too big." : Wd("Its preview picture", "image", e.picture) ?? (Ru(e.picture).is === "jpg" ? null : "Its preview picture isn't a JPEG."));
	if (e.kind === "wallpaper") {
		let r = Sd(e.file), i = r && Cd(e.file, r), o = (e.name ?? "").trim(), s = Wd("The picture", "image", e.file), c = [
			s,
			!s && (!i || Math.min(i.width, i.height) < 1080 || Math.max(i.width, i.height) < 1920) ? "The picture is smaller than Full HD (1920 x 1080). A wallpaper needs at least that." : null,
			i && (i.width > 16384 || i.height > 16384 || i.width * i.height > 1e8) ? "The picture is too big to open on most computers." : null,
			o ? null : "Give it a name.",
			...Id(o, e.about, n, null),
			e.picture ? a ?? Jd(e.picture, i) : "It needs its preview picture.",
			e.look ? e.look.length > 1e6 || Ru(e.look)?.is !== "jpg" ? "Its clean preview isn't a JPEG of 1 MB or less." : Wd("Its clean preview", "image", e.look) ?? Jd(e.look, i) : null
		].filter((e) => typeof e == "string");
		return c.length ? t(...c) : {
			ok: !0,
			name: o,
			file: e.file,
			ext: Ru(e.file).is,
			sha256: await Kd(e.file),
			facts: {
				parts: ["wallpaper"],
				platforms: ["windows", "macos"],
				version: null,
				format: null
			}
		};
	}
	if (e.kind !== "theme") {
		let r = xd(e.file);
		if (!r.ok) return t("The file has settings QloudUI doesn't know, so it can't be published. Make it again with Qloudy or in the app.");
		if (r.item.kind !== e.kind) return t("The file isn't the kind you picked.");
		let i = [...Id(r.item.name, e.about, n, r.item), a].filter((e) => typeof e == "string");
		if (i.length) return t(...i);
		let o = qd.encode(JSON.stringify(r.item));
		return {
			ok: !0,
			name: r.item.name,
			file: o,
			ext: "json",
			sha256: await Kd(o),
			facts: {
				parts: r.item.kind === "plugin" ? [] : [r.item.kind],
				platforms: ["windows"],
				version: null,
				format: null
			}
		};
	}
	let o = await Au(e.file, void 0, Dd);
	if (!o.ok) return t(`The theme ${o.say}.`);
	let s = o.theme, c = new Set(o.files.map((e) => e.asset)), l = xu(s).filter((e) => !c.has(e)).map((e) => `It uses ${e.file}, which isn't in the file.`), u = ou.some((e) => e.metadata.name.toLowerCase() === Ad(s.metadata.name).trim().toLowerCase()) ? `${s.metadata.name} is the name of a theme QloudUI made. Save yours under a name of its own first.` : null, d = [...l, ...Gd(s)];
	if (d.length) return t(...d);
	let f = [
		u,
		...Id(s.metadata.name, e.about, n, s),
		...o.files.map((e) => Wd(e.asset.file, e.asset.kind, e.bytes)),
		a
	].filter((e) => typeof e == "string");
	if (f.length) return t(...f);
	let p = au({
		...s,
		metadata: {
			...s.metadata,
			author: r
		}
	});
	if (!p.ok) return t("Your profile name can't go into the theme. Change it on your Profile first.");
	let m = p.theme, h = Tu([{
		name: "theme.json",
		data: qd.encode(JSON.stringify(m))
	}, ...o.files.map((e) => ({
		name: e.asset.file,
		data: e.bytes
	}))]);
	return {
		ok: !0,
		name: s.metadata.name,
		file: h,
		ext: "crackedui",
		sha256: await Kd(h),
		facts: Nu(m)
	};
}
export { wd as KINDS, Ed as MAX_ABOUT, Td as MAX_COVER, Dd as MAX_HELD, Yd as checkSubmission, Nd as wordsProblem };
