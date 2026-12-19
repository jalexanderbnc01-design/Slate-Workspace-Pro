// \0rolldown/runtime.js
var e = Object.create, t = Object.defineProperty, n = Object.getOwnPropertyDescriptor, r = Object.getOwnPropertyNames, i = Object.getPrototypeOf, a = Object.prototype.hasOwnProperty, o = (e, t) => () => (t || (e((t = { exports: {} }).exports, t, t.exports), e = null), t.exports), s = (e, i, o, s) => {
	if (i && typeof i == "object" || typeof i == "function") for (let c of r(i)) !a.call(e, c) && c !== o && (s = n(i, c), t(e, c, {
		get: s && s.get && !s.configurable ? s.get : () => i[c],
		enumerable: !s || s.enumerable
	}));
	return e;
}, c = (n, r, o) => (o = n == null ? {} : e(i(n)), s(r || !n || !n.__esModule || !a.call(n, "default") ? t(o, "default", {
	value: n,
	enumerable: !0
}) : o, n)), l = /* @__PURE__ */ o(((e) => {
	var t = Symbol.for("react.transitional.element"), n = Symbol.for("react.portal"), r = Symbol.for("react.fragment"), i = Symbol.for("react.strict_mode"), a = Symbol.for("react.profiler"), o = Symbol.for("react.consumer"), s = Symbol.for("react.context"), c = Symbol.for("react.forward_ref"), l = Symbol.for("react.suspense"), u = Symbol.for("react.memo"), d = Symbol.for("react.lazy"), f = Symbol.for("react.activity"), p = Symbol.for("react.view_transition"), m = Symbol.iterator;
	function h(e) {
		return typeof e != "object" || !e ? null : (e = m && e[m] || e["@@iterator"], typeof e == "function" ? e : null);
	}
	var g = {
		isMounted: function() {
			return !1;
		},
		enqueueForceUpdate: function() {},
		enqueueReplaceState: function() {},
		enqueueSetState: function() {}
	}, _ = Object.assign, v = {};
	function y(e, t, n) {
		this.props = e, this.context = t, this.refs = v, this.updater = n || g;
	}
	y.prototype.isReactComponent = {}, y.prototype.setState = function(e, t) {
		if (typeof e != "object" && typeof e != "function" && e != null) throw Error("takes an object of state variables to update or a function which returns an object of state variables.");
		this.updater.enqueueSetState(this, e, t, "setState");
	}, y.prototype.forceUpdate = function(e) {
		this.updater.enqueueForceUpdate(this, e, "forceUpdate");
	};
	function b() {}
	b.prototype = y.prototype;
	function ee(e, t, n) {
		this.props = e, this.context = t, this.refs = v, this.updater = n || g;
	}
	var te = ee.prototype = new b();
	te.constructor = ee, _(te, y.prototype), te.isPureReactComponent = !0;
	var x = Array.isArray;
	function ne() {}
	var S = {
		H: null,
		A: null,
		T: null,
		S: null
	}, re = Object.prototype.hasOwnProperty;
	function C(e, n, r) {
		var i = r.ref;
		return {
			$$typeof: t,
			type: e,
			key: n,
			ref: i === void 0 ? null : i,
			props: r
		};
	}
	function ie(e, t) {
		return C(e.type, t, e.props);
	}
	function ae(e) {
		return typeof e == "object" && !!e && e.$$typeof === t;
	}
	function oe(e) {
		var t = {
			"=": "=0",
			":": "=2"
		};
		return "$" + e.replace(/[=:]/g, function(e) {
			return t[e];
		});
	}
	var se = /\/+/g;
	function ce(e, t) {
		return typeof e == "object" && e && e.key != null ? oe("" + e.key) : t.toString(36);
	}
	function le(e) {
		switch (e.status) {
			case "fulfilled": return e.value;
			case "rejected": throw e.reason;
			default: switch (typeof e.status == "string" ? e.then(ne, ne) : (e.status = "pending", e.then(function(t) {
				e.status === "pending" && (e.status = "fulfilled", e.value = t);
			}, function(t) {
				e.status === "pending" && (e.status = "rejected", e.reason = t);
			})), e.status) {
				case "fulfilled": return e.value;
				case "rejected": throw e.reason;
			}
		}
		throw e;
	}
	function ue(e, r, i, a, o) {
		var s = typeof e;
		(s === "undefined" || s === "boolean") && (e = null);
		var c = !1;
		if (e === null) c = !0;
		else switch (s) {
			case "bigint":
			case "string":
			case "number":
				c = !0;
				break;
			case "object": switch (e.$$typeof) {
				case t:
				case n:
					c = !0;
					break;
				case d: return c = e._init, ue(c(e._payload), r, i, a, o);
			}
		}
		if (c) return o = o(e), c = a === "" ? "." + ce(e, 0) : a, x(o) ? (i = "", c != null && (i = c.replace(se, "$&/") + "/"), ue(o, r, i, "", function(e) {
			return e;
		})) : o != null && (ae(o) && (o = ie(o, i + (o.key == null || e && e.key === o.key ? "" : ("" + o.key).replace(se, "$&/") + "/") + c)), r.push(o)), 1;
		c = 0;
		var l = a === "" ? "." : a + ":";
		if (x(e)) for (var u = 0; u < e.length; u++) a = e[u], s = l + ce(a, u), c += ue(a, r, i, s, o);
		else if (u = h(e), typeof u == "function") for (e = u.call(e), u = 0; !(a = e.next()).done;) a = a.value, s = l + ce(a, u++), c += ue(a, r, i, s, o);
		else if (s === "object") {
			if (typeof e.then == "function") return ue(le(e), r, i, a, o);
			throw r = String(e), Error("Objects are not valid as a React child (found: " + (r === "[object Object]" ? "object with keys {" + Object.keys(e).join(", ") + "}" : r) + "). If you meant to render a collection of children, use an array instead.");
		}
		return c;
	}
	function de(e, t, n) {
		if (e == null) return e;
		var r = [], i = 0;
		return ue(e, r, "", "", function(e) {
			return t.call(n, e, i++);
		}), r;
	}
	function fe(e) {
		if (e._status === -1) {
			var t = (0, e._result)();
			t.then(function(n) {
				(e._status === 0 || e._status === -1) && (e._status = 1, e._result = n, t.status === void 0 && (t.status = "fulfilled", t.value = n));
			}, function(n) {
				(e._status === 0 || e._status === -1) && (e._status = 2, e._result = n, t.status === void 0 && (t.status = "rejected", t.reason = n));
			}), e._status === -1 && (e._status = 0, e._result = t);
		}
		if (e._status === 1) return e._result.default;
		throw e._result;
	}
	var pe = typeof reportError == "function" ? reportError : function(e) {
		if (typeof window == "object" && typeof window.ErrorEvent == "function") {
			var t = new window.ErrorEvent("error", {
				bubbles: !0,
				cancelable: !0,
				message: typeof e == "object" && e && typeof e.message == "string" ? String(e.message) : String(e),
				error: e
			});
			if (!window.dispatchEvent(t)) return;
		} else if (typeof process == "object" && typeof process.emit == "function") {
			process.emit("uncaughtException", e);
			return;
		}
		console.error(e);
	};
	function me(e) {
		var t = S.T, n = {};
		n.types = t === null ? null : t.types, S.T = n;
		try {
			var r = e(), i = S.S;
			i !== null && i(n, r), typeof r == "object" && r && typeof r.then == "function" && r.then(ne, pe);
		} catch (e) {
			pe(e);
		} finally {
			t !== null && n.types !== null && (t.types = n.types), S.T = t;
		}
	}
	function he(e) {
		var t = S.T;
		if (t !== null) {
			var n = t.types;
			n === null ? t.types = [e] : n.indexOf(e) === -1 && n.push(e);
		} else me(he.bind(null, e));
	}
	var ge = {
		map: de,
		forEach: function(e, t, n) {
			de(e, function() {
				t.apply(this, arguments);
			}, n);
		},
		count: function(e) {
			var t = 0;
			return de(e, function() {
				t++;
			}), t;
		},
		toArray: function(e) {
			return de(e, function(e) {
				return e;
			}) || [];
		},
		only: function(e) {
			if (!ae(e)) throw Error("React.Children.only expected to receive a single React element child.");
			return e;
		}
	};
	e.Activity = f, e.Children = ge, e.Component = y, e.Fragment = r, e.Profiler = a, e.PureComponent = ee, e.StrictMode = i, e.Suspense = l, e.ViewTransition = p, e.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE = S, e.__COMPILER_RUNTIME = {
		__proto__: null,
		c: function(e) {
			return S.H.useMemoCache(e);
		}
	}, e.addTransitionType = he, e.cache = function(e) {
		return function() {
			return e.apply(null, arguments);
		};
	}, e.cacheSignal = function() {
		return null;
	}, e.cloneElement = function(e, t, n) {
		if (e == null) throw Error("The argument must be a React element, but you passed " + e + ".");
		var r = _({}, e.props), i = e.key;
		if (t != null) for (a in t.key !== void 0 && (i = "" + t.key), t) !re.call(t, a) || a === "key" || a === "__self" || a === "__source" || a === "ref" && t.ref === void 0 || (r[a] = t[a]);
		var a = arguments.length - 2;
		if (a === 1) r.children = n;
		else if (1 < a) {
			for (var o = Array(a), s = 0; s < a; s++) o[s] = arguments[s + 2];
			r.children = o;
		}
		return C(e.type, i, r);
	}, e.createContext = function(e) {
		return e = {
			$$typeof: s,
			_currentValue: e,
			_currentValue2: e,
			_threadCount: 0,
			Provider: null,
			Consumer: null
		}, e.Provider = e, e.Consumer = {
			$$typeof: o,
			_context: e
		}, e;
	}, e.createElement = function(e, t, n) {
		var r, i = {}, a = null;
		if (t != null) for (r in t.key !== void 0 && (a = "" + t.key), t) re.call(t, r) && r !== "key" && r !== "__self" && r !== "__source" && (i[r] = t[r]);
		var o = arguments.length - 2;
		if (o === 1) i.children = n;
		else if (1 < o) {
			for (var s = Array(o), c = 0; c < o; c++) s[c] = arguments[c + 2];
			i.children = s;
		}
		if (e && e.defaultProps) for (r in o = e.defaultProps, o) i[r] === void 0 && (i[r] = o[r]);
		return C(e, a, i);
	}, e.createRef = function() {
		return { current: null };
	}, e.forwardRef = function(e) {
		return {
			$$typeof: c,
			render: e
		};
	}, e.isValidElement = ae, e.lazy = function(e) {
		return {
			$$typeof: d,
			_payload: {
				_status: -1,
				_result: e
			},
			_init: fe
		};
	}, e.memo = function(e, t) {
		return {
			$$typeof: u,
			type: e,
			compare: t === void 0 ? null : t
		};
	}, e.startTransition = me, e.unstable_useCacheRefresh = function() {
		return S.H.useCacheRefresh();
	}, e.use = function(e) {
		return S.H.use(e);
	}, e.useActionState = function(e, t, n) {
		return S.H.useActionState(e, t, n);
	}, e.useCallback = function(e, t) {
		return S.H.useCallback(e, t);
	}, e.useContext = function(e) {
		return S.H.useContext(e);
	}, e.useDebugValue = function() {}, e.useDeferredValue = function(e, t) {
		return S.H.useDeferredValue(e, t);
	}, e.useEffect = function(e, t) {
		return S.H.useEffect(e, t);
	}, e.useEffectEvent = function(e) {
		return S.H.useEffectEvent(e);
	}, e.useId = function() {
		return S.H.useId();
	}, e.useImperativeHandle = function(e, t, n) {
		return S.H.useImperativeHandle(e, t, n);
	}, e.useInsertionEffect = function(e, t) {
		return S.H.useInsertionEffect(e, t);
	}, e.useLayoutEffect = function(e, t) {
		return S.H.useLayoutEffect(e, t);
	}, e.useMemo = function(e, t) {
		return S.H.useMemo(e, t);
	}, e.useOptimistic = function(e, t) {
		return S.H.useOptimistic(e, t);
	}, e.useReducer = function(e, t, n) {
		return S.H.useReducer(e, t, n);
	}, e.useRef = function(e) {
		return S.H.useRef(e);
	}, e.useState = function(e) {
		return S.H.useState(e);
	}, e.useSyncExternalStore = function(e, t, n) {
		return S.H.useSyncExternalStore(e, t, n);
	}, e.useTransition = function() {
		return S.H.useTransition();
	}, e.version = "19.3.1";
})), u = /* @__PURE__ */ o(((e, t) => {
	t.exports = l();
})), d = /* @__PURE__ */ o(((e) => {
	function t(e, t) {
		var n = e.length;
		for (e.push(t); 0 < n;) {
			var r = n - 1 >>> 1, a = e[r];
			if (0 < i(a, t)) e[r] = t, e[n] = a, n = r;
			else break;
		}
	}
	function n(e) {
		return e.length === 0 ? null : e[0];
	}
	function r(e) {
		if (e.length === 0) return null;
		var t = e[0], n = e.pop();
		if (n !== t) {
			e[0] = n;
			for (var r = 0, a = e.length, o = a >>> 1; r < o;) {
				var s = 2 * (r + 1) - 1, c = e[s], l = s + 1, u = e[l];
				if (0 > i(c, n)) l < a && 0 > i(u, c) ? (e[r] = u, e[l] = n, r = l) : (e[r] = c, e[s] = n, r = s);
				else if (l < a && 0 > i(u, n)) e[r] = u, e[l] = n, r = l;
				else break;
			}
		}
		return t;
	}
	function i(e, t) {
		var n = e.sortIndex - t.sortIndex;
		return n === 0 ? e.id - t.id : n;
	}
	if (e.unstable_now = void 0, typeof performance == "object" && typeof performance.now == "function") {
		var a = performance;
		e.unstable_now = function() {
			return a.now();
		};
	} else {
		var o = Date, s = o.now();
		e.unstable_now = function() {
			return o.now() - s;
		};
	}
	var c = [], l = [], u = 1, d = null, f = 3, p = !1, m = !1, h = !1, g = !1, _ = typeof setTimeout == "function" ? setTimeout : null, v = typeof clearTimeout == "function" ? clearTimeout : null, y = typeof setImmediate < "u" ? setImmediate : null;
	function b(e) {
		for (var i = n(l); i !== null;) {
			if (i.callback === null) r(l);
			else if (i.startTime <= e) r(l), i.sortIndex = i.expirationTime, t(c, i);
			else break;
			i = n(l);
		}
	}
	function ee(e) {
		if (h = !1, b(e), !m) {
			if (n(c) !== null) m = !0, te || (te = !0, ie());
			else {
				var t = n(l);
				t !== null && se(ee, t.startTime - e);
			}
		}
	}
	var te = !1, x = -1, ne = 5, S = -1;
	function re() {
		return g ? !0 : !(e.unstable_now() - S < ne);
	}
	function C() {
		if (g = !1, te) {
			var t = e.unstable_now();
			S = t;
			var i = !0;
			try {
				e: {
					m = !1, h && (h = !1, v(x), x = -1), p = !0;
					var a = f;
					try {
						t: {
							for (b(t), d = n(c); d !== null && !(d.expirationTime > t && re());) {
								var o = d.callback;
								if (typeof o == "function") {
									d.callback = null, f = d.priorityLevel;
									var s = o(d.expirationTime <= t);
									if (t = e.unstable_now(), typeof s == "function") {
										d.callback = s, b(t), i = !0;
										break t;
									}
									d === n(c) && r(c), b(t);
								} else r(c);
								d = n(c);
							}
							if (d !== null) i = !0;
							else {
								var u = n(l);
								u !== null && se(ee, u.startTime - t), i = !1;
							}
						}
						break e;
					} finally {
						d = null, f = a, p = !1;
					}
					i = void 0;
				}
			} finally {
				i ? ie() : te = !1;
			}
		}
	}
	var ie;
	if (typeof y == "function") ie = function() {
		y(C);
	};
	else if (typeof MessageChannel < "u") {
		var ae = new MessageChannel(), oe = ae.port2;
		ae.port1.onmessage = C, ie = function() {
			oe.postMessage(null);
		};
	} else ie = function() {
		_(C, 0);
	};
	function se(t, n) {
		x = _(function() {
			t(e.unstable_now());
		}, n);
	}
	e.unstable_IdlePriority = 5, e.unstable_ImmediatePriority = 1, e.unstable_LowPriority = 4, e.unstable_NormalPriority = 3, e.unstable_Profiling = null, e.unstable_UserBlockingPriority = 2, e.unstable_cancelCallback = function(e) {
		e.callback = null;
	}, e.unstable_forceFrameRate = function(e) {
		0 > e || 125 < e ? console.error("forceFrameRate takes a positive int between 0 and 125, forcing frame rates higher than 125 fps is not supported") : ne = 0 < e ? Math.floor(1e3 / e) : 5;
	}, e.unstable_getCurrentPriorityLevel = function() {
		return f;
	}, e.unstable_next = function(e) {
		switch (f) {
			case 1:
			case 2:
			case 3:
				var t = 3;
				break;
			default: t = f;
		}
		var n = f;
		f = t;
		try {
			return e();
		} finally {
			f = n;
		}
	}, e.unstable_requestPaint = function() {
		g = !0;
	}, e.unstable_runWithPriority = function(e, t) {
		switch (e) {
			case 1:
			case 2:
			case 3:
			case 4:
			case 5: break;
			default: e = 3;
		}
		var n = f;
		f = e;
		try {
			return t();
		} finally {
			f = n;
		}
	}, e.unstable_scheduleCallback = function(r, i, a) {
		var o = e.unstable_now();
		switch (typeof a == "object" && a ? (a = a.delay, a = typeof a == "number" && 0 < a ? o + a : o) : a = o, r) {
			case 1:
				var s = -1;
				break;
			case 2:
				s = 250;
				break;
			case 5:
				s = 0x3fffffff;
				break;
			case 4:
				s = 1e4;
				break;
			default: s = 5e3;
		}
		return s = a + s, r = {
			id: u++,
			callback: i,
			priorityLevel: r,
			startTime: a,
			expirationTime: s,
			sortIndex: -1
		}, a > o ? (r.sortIndex = a, t(l, r), n(c) === null && r === n(l) && (h ? (v(x), x = -1) : h = !0, se(ee, a - o))) : (r.sortIndex = s, t(c, r), m || p || (m = !0, te || (te = !0, ie()))), r;
	}, e.unstable_shouldYield = re, e.unstable_wrapCallback = function(e) {
		var t = f;
		return function() {
			var n = f;
			f = t;
			try {
				return e.apply(this, arguments);
			} finally {
				f = n;
			}
		};
	};
})), f = /* @__PURE__ */ o(((e, t) => {
	t.exports = d();
})), p = /* @__PURE__ */ o(((e) => {
	var t = u();
	function n(e) {
		var t = "https://react.dev/errors/" + e;
		if (1 < arguments.length) {
			t += "?args[]=" + encodeURIComponent(arguments[1]);
			for (var n = 2; n < arguments.length; n++) t += "&args[]=" + encodeURIComponent(arguments[n]);
		}
		return "Minified React error #" + e + "; visit " + t + " for the full message or use the non-minified dev environment for full errors and additional helpful warnings.";
	}
	function r() {}
	var i = {
		d: {
			f: r,
			r: function() {
				throw Error(n(522));
			},
			D: r,
			C: r,
			L: r,
			m: r,
			X: r,
			S: r,
			M: r
		},
		p: 0,
		findDOMNode: null
	}, a = Symbol.for("react.portal"), o = Symbol.for("react.recoverable"), s = Symbol.for("react.optimistic_key");
	function c(e, t, n) {
		var r = 3 < arguments.length && arguments[3] !== void 0 ? arguments[3] : null;
		return {
			$$typeof: a,
			key: r == null ? null : r === s ? s : "" + r,
			children: e,
			containerInfo: t,
			implementation: n
		};
	}
	var l = t.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE;
	function d(e, t) {
		if (e === "font") return "";
		if (typeof t == "string") return t === "use-credentials" ? t : "";
	}
	e.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE = i, e.browser = function(e) {
		return {
			$$typeof: o,
			_reason: e
		};
	}, e.createPortal = function(e, t) {
		var r = 2 < arguments.length && arguments[2] !== void 0 ? arguments[2] : null;
		if (!t || t.nodeType !== 1 && t.nodeType !== 9 && t.nodeType !== 11) throw Error(n(299));
		return c(e, t, null, r);
	}, e.flushSync = function(e) {
		var t = l.T, n = i.p;
		try {
			if (l.T = null, i.p = 2, e) return e();
		} finally {
			l.T = t, i.p = n, i.d.f();
		}
	}, e.preconnect = function(e, t) {
		typeof e == "string" && (t ? (t = t.crossOrigin, t = typeof t == "string" ? t === "use-credentials" ? t : "" : void 0) : t = null, i.d.C(e, t));
	}, e.prefetchDNS = function(e) {
		typeof e == "string" && i.d.D(e);
	}, e.preinit = function(e, t) {
		if (typeof e == "string" && t && typeof t.as == "string") {
			var n = t.as, r = d(n, t.crossOrigin), a = typeof t.integrity == "string" ? t.integrity : void 0, o = typeof t.fetchPriority == "string" ? t.fetchPriority : void 0;
			n === "style" ? i.d.S(e, typeof t.precedence == "string" ? t.precedence : void 0, {
				crossOrigin: r,
				integrity: a,
				fetchPriority: o
			}) : n === "script" && i.d.X(e, {
				crossOrigin: r,
				integrity: a,
				fetchPriority: o,
				nonce: typeof t.nonce == "string" ? t.nonce : void 0
			});
		}
	}, e.preinitModule = function(e, t) {
		if (typeof e == "string") {
			if (typeof t == "object" && t) {
				if (t.as == null || t.as === "script") {
					var n = d(t.as, t.crossOrigin);
					i.d.M(e, {
						crossOrigin: n,
						integrity: typeof t.integrity == "string" ? t.integrity : void 0,
						nonce: typeof t.nonce == "string" ? t.nonce : void 0,
						fetchPriority: typeof t.fetchPriority == "string" ? t.fetchPriority : void 0
					});
				}
			} else t ?? i.d.M(e);
		}
	}, e.preload = function(e, t) {
		if (typeof e == "string" && typeof t == "object" && t && typeof t.as == "string") {
			var n = t.as, r = d(n, t.crossOrigin);
			i.d.L(e, n, {
				crossOrigin: r,
				integrity: typeof t.integrity == "string" ? t.integrity : void 0,
				nonce: typeof t.nonce == "string" ? t.nonce : void 0,
				type: typeof t.type == "string" ? t.type : void 0,
				fetchPriority: typeof t.fetchPriority == "string" ? t.fetchPriority : void 0,
				referrerPolicy: typeof t.referrerPolicy == "string" ? t.referrerPolicy : void 0,
				imageSrcSet: typeof t.imageSrcSet == "string" ? t.imageSrcSet : void 0,
				imageSizes: typeof t.imageSizes == "string" ? t.imageSizes : void 0,
				media: typeof t.media == "string" ? t.media : void 0
			});
		}
	}, e.preloadModule = function(e, t) {
		if (typeof e == "string") {
			if (t) {
				var n = d(t.as, t.crossOrigin);
				i.d.m(e, {
					as: typeof t.as == "string" && t.as !== "script" ? t.as : void 0,
					crossOrigin: n,
					integrity: typeof t.integrity == "string" ? t.integrity : void 0,
					nonce: typeof t.nonce == "string" ? t.nonce : void 0,
					fetchPriority: typeof t.fetchPriority == "string" ? t.fetchPriority : void 0
				});
			} else i.d.m(e);
		}
	}, e.requestFormReset = function(e) {
		i.d.r(e);
	}, e.unstable_batchedUpdates = function(e, t) {
		return e(t);
	}, e.useFormState = function(e, t, n) {
		return l.H.useFormState(e, t, n);
	}, e.useFormStatus = function() {
		return l.H.useHostTransitionStatus();
	}, e.version = "19.3.1";
})), m = /* @__PURE__ */ o(((e, t) => {
	function n() {
		if (typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ < "u" && typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE == "function") try {
			__REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(n);
		} catch (e) {
			console.error(e);
		}
	}
	n(), t.exports = p();
})), h = /* @__PURE__ */ o(((e) => {
	var t = f(), n = u(), r = m();
	function i(e) {
		var t = "https://react.dev/errors/" + e;
		if (1 < arguments.length) {
			t += "?args[]=" + encodeURIComponent(arguments[1]);
			for (var n = 2; n < arguments.length; n++) t += "&args[]=" + encodeURIComponent(arguments[n]);
		}
		return "Minified React error #" + e + "; visit " + t + " for the full message or use the non-minified dev environment for full errors and additional helpful warnings.";
	}
	function a(e) {
		return !(!e || e.nodeType !== 1 && e.nodeType !== 9 && e.nodeType !== 11);
	}
	function o(e) {
		for (var t = e, n = t; n && !n.alternate;) t = n, t.flags & 4098 && (e = t.return), n = t.return;
		for (; t.return;) t = t.return;
		return t.tag === 3 ? e : null;
	}
	function s(e) {
		if (e.tag === 13) {
			var t = e.memoizedState;
			if (t === null && (e = e.alternate, e !== null && (t = e.memoizedState)), t !== null) return t.dehydrated;
		}
		return null;
	}
	function c(e) {
		if (e.tag === 31) {
			var t = e.memoizedState;
			if (t === null && (e = e.alternate, e !== null && (t = e.memoizedState)), t !== null) return t.dehydrated;
		}
		return null;
	}
	function l(e) {
		if (o(e) !== e) throw Error(i(188));
	}
	function d(e) {
		var t = e.alternate;
		if (!t) {
			if (t = o(e), t === null) throw Error(i(188));
			return t === e ? e : null;
		}
		for (var n = e, r = t;;) {
			var a = n.return;
			if (a === null) break;
			var s = a.alternate;
			if (s === null) {
				if (r = a.return, r !== null) {
					n = r;
					continue;
				}
				break;
			}
			if (a.child === s.child) {
				for (s = a.child; s;) {
					if (s === n) return l(a), e;
					if (s === r) return l(a), t;
					s = s.sibling;
				}
				throw Error(i(188));
			}
			if (n.return !== r.return) n = a, r = s;
			else {
				for (var c = !1, u = a.child; u;) {
					if (u === n) {
						c = !0, n = a, r = s;
						break;
					}
					if (u === r) {
						c = !0, r = a, n = s;
						break;
					}
					u = u.sibling;
				}
				if (!c) {
					for (u = s.child; u;) {
						if (u === n) {
							c = !0, n = s, r = a;
							break;
						}
						if (u === r) {
							c = !0, r = s, n = a;
							break;
						}
						u = u.sibling;
					}
					if (!c) throw Error(i(189));
				}
			}
			if (n.alternate !== r) throw Error(i(190));
		}
		if (n.tag !== 3) throw Error(i(188));
		return n.stateNode.current === n ? e : t;
	}
	function p(e) {
		var t = e.tag;
		if (t === 5 || t === 26 || t === 27 || t === 6) return e;
		for (e = e.child; e !== null;) {
			if (t = p(e), t !== null) return t;
			e = e.sibling;
		}
		return null;
	}
	function h(e, t, n, r, i, a) {
		for (; e !== null;) {
			if ((e.tag === 5 || e.tag === 27 || e.tag === 6) && n(e, r, i, a) || (e.tag !== 22 || e.memoizedState === null) && (t || e.tag !== 5 && e.tag !== 27) && h(e.child, t, n, r, i, a)) return !0;
			e = e.sibling;
		}
		return !1;
	}
	function g(e) {
		for (e = e.return; e !== null;) {
			if (e.tag === 3 || e.tag === 5 || e.tag === 27) return e;
			e = e.return;
		}
		return null;
	}
	function _(e) {
		var t = !1;
		for (e = e.return; e !== null && (e.tag === 4 && (t = !0), e.tag !== 3 && e.tag !== 5 && e.tag !== 27);) e = e.return;
		return t;
	}
	function v(e) {
		var t = [null, null], n = g(e);
		return n === null || y(t, e, n.child, { foundSelf: !1 }), t;
	}
	function y(e, t, n, r) {
		for (; n !== null;) {
			if (n === t) r.foundSelf = !0;
			else if (n.tag === 5 || n.tag === 27 || n.tag === 6) {
				if (r.foundSelf) return e[1] = n, !0;
				e[0] = n;
			} else if ((n.tag !== 22 || n.memoizedState === null) && y(e, t, n.child, r)) return !0;
			n = n.sibling;
		}
		return !1;
	}
	function b(e) {
		switch (e.tag) {
			case 5:
			case 27:
			case 6: return e.stateNode;
			case 3: return e.stateNode.containerInfo;
			default: throw Error(i(559));
		}
	}
	var ee = null, te = null;
	function x(e, t, n) {
		return e === n || e === t && (ee = e, !0);
	}
	function ne(e, t, n) {
		return e === n ? (te = e, !1) : e === t && (te !== null && (ee = e), !0);
	}
	function S(e) {
		if (e === null) return null;
		do
			e = e === null ? null : e.return;
		while (e && e.tag !== 5 && e.tag !== 27 && e.tag !== 3);
		return e || null;
	}
	function re(e, t, n) {
		for (var r = 0, i = e; i; i = n(i)) r++;
		i = 0;
		for (var a = t; a; a = n(a)) i++;
		for (; 0 < r - i;) e = n(e), r--;
		for (; 0 < i - r;) t = n(t), i--;
		for (; r--;) {
			if (e === t || t !== null && e === t.alternate) return e;
			e = n(e), t = n(t);
		}
		return null;
	}
	var C = Object.assign, ie = Symbol.for("react.element"), ae = Symbol.for("react.transitional.element"), oe = Symbol.for("react.portal"), se = Symbol.for("react.fragment"), ce = Symbol.for("react.strict_mode"), le = Symbol.for("react.profiler"), ue = Symbol.for("react.consumer"), de = Symbol.for("react.context"), fe = Symbol.for("react.forward_ref"), pe = Symbol.for("react.suspense"), me = Symbol.for("react.suspense_list"), he = Symbol.for("react.memo"), ge = Symbol.for("react.lazy"), _e = Symbol.for("react.activity"), ve = Symbol.for("react.legacy_hidden"), ye = Symbol.for("react.memo_cache_sentinel"), be = Symbol.for("react.view_transition"), xe = Symbol.for("react.recoverable"), Se = Symbol.iterator;
	function Ce(e) {
		return typeof e != "object" || !e ? null : (e = Se && e[Se] || e["@@iterator"], typeof e == "function" ? e : null);
	}
	var we = Symbol.for("react.client.reference");
	function Te(e) {
		if (e == null) return null;
		if (typeof e == "function") return e.$$typeof === we ? null : e.displayName || e.name || null;
		if (typeof e == "string") return e;
		switch (e) {
			case se: return "Fragment";
			case le: return "Profiler";
			case ce: return "StrictMode";
			case pe: return "Suspense";
			case me: return "SuspenseList";
			case _e: return "Activity";
			case be: return "ViewTransition";
		}
		if (typeof e == "object") switch (e.$$typeof) {
			case oe: return "Portal";
			case de: return e.displayName || "Context";
			case ue: return (e._context.displayName || "Context") + ".Consumer";
			case fe:
				var t = e.render;
				return e = e.displayName, e ||= (e = t.displayName || t.name || "", e === "" ? "ForwardRef" : "ForwardRef(" + e + ")");
			case he: return t = e.displayName || null, t === null ? Te(e.type) || "Memo" : t;
			case ge:
				t = e._payload, e = e._init;
				try {
					return Te(e(t));
				} catch {}
		}
		return null;
	}
	var Ee = Array.isArray, w = n.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE, T = r.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE, De = {
		pending: !1,
		data: null,
		method: null,
		action: null
	}, Oe = [], ke = -1;
	function Ae(e) {
		return { current: e };
	}
	function je(e) {
		0 > ke || (e.current = Oe[ke], Oe[ke] = null, ke--);
	}
	function E(e, t) {
		ke++, Oe[ke] = e.current, e.current = t;
	}
	var Me = Ae(null), Ne = Ae(null), Pe = Ae(null), Fe = Ae(null);
	function Ie(e, t) {
		switch (E(Pe, t), E(Ne, e), E(Me, null), t.nodeType) {
			case 9:
			case 11:
				e = (e = t.documentElement) && (e = e.namespaceURI) ? up(e) : 0;
				break;
			default: if (e = t.tagName, t = t.namespaceURI) t = up(t), e = dp(t, e);
			else switch (e) {
				case "svg":
					e = 1;
					break;
				case "math":
					e = 2;
					break;
				default: e = 0;
			}
		}
		je(Me), E(Me, e);
	}
	function Le() {
		je(Me), je(Ne), je(Pe);
	}
	function Re(e) {
		var t = e.memoizedState;
		t !== null && (sh._currentValue = t.memoizedState, E(Fe, e)), t = Me.current;
		var n = dp(t, e.type);
		t !== n && (E(Ne, e), E(Me, n));
	}
	function ze(e) {
		Ne.current === e && (je(Me), je(Ne)), Fe.current === e && (je(Fe), sh._currentValue = De);
	}
	var D, O;
	function k(e) {
		if (D === void 0) try {
			throw Error();
		} catch (e) {
			var t = e.stack.trim().match(/\n( *(at )?)/);
			D = t && t[1] || "", O = -1 < e.stack.indexOf("\n    at") ? " (<anonymous>)" : -1 < e.stack.indexOf("@") ? "@unknown:0:0" : "";
		}
		return "\n" + D + e + O;
	}
	var Be = !1;
	function Ve(e, t) {
		if (!e || Be) return "";
		Be = !0;
		var n = Error.prepareStackTrace;
		Error.prepareStackTrace = void 0;
		try {
			var r = { DetermineComponentFrameRoot: function() {
				try {
					if (t) {
						var n = function() {
							throw Error();
						};
						if (Object.defineProperty(n.prototype, "props", { set: function() {
							throw Error();
						} }), typeof Reflect == "object" && Reflect.construct) {
							try {
								Reflect.construct(n, []);
							} catch (e) {
								var r = e;
							}
							Reflect.construct(e, [], n);
						} else {
							try {
								n.call();
							} catch (e) {
								r = e;
							}
							n = !1;
							try {
								var i = Object.getOwnPropertyDescriptor(e.prototype, "props");
								Object.defineProperty(e.prototype, "props", {
									configurable: !0,
									set: function() {
										throw Error();
									}
								}), n = !0, new e();
							} finally {
								n && (i === void 0 ? delete e.prototype.props : Object.defineProperty(e.prototype, "props", i));
							}
						}
					} else {
						try {
							throw Error();
						} catch (e) {
							r = e;
						}
						(n = e()) && typeof n.catch == "function" && n.catch(function() {});
					}
				} catch (e) {
					if (e && r && typeof e.stack == "string") return [e.stack, r.stack];
				}
				return [null, null];
			} };
			r.DetermineComponentFrameRoot.displayName = "DetermineComponentFrameRoot";
			var i = Object.getOwnPropertyDescriptor(r.DetermineComponentFrameRoot, "name");
			i && i.configurable && Object.defineProperty(r.DetermineComponentFrameRoot, "name", { value: "DetermineComponentFrameRoot" });
			var a = r.DetermineComponentFrameRoot(), o = a[0], s = a[1];
			if (o && s) {
				var c = o.split("\n"), l = s.split("\n");
				for (i = r = 0; r < c.length && !c[r].includes("DetermineComponentFrameRoot");) r++;
				for (; i < l.length && !l[i].includes("DetermineComponentFrameRoot");) i++;
				if (r === c.length || i === l.length) for (r = c.length - 1, i = l.length - 1; 1 <= r && 0 <= i && c[r] !== l[i];) i--;
				for (; 1 <= r && 0 <= i; r--, i--) if (c[r] !== l[i]) {
					if (r !== 1 || i !== 1) do
						if (r--, i--, 0 > i || c[r] !== l[i]) {
							var u = "\n" + c[r].replace(" at new ", " at ");
							return e.displayName && u.includes("<anonymous>") && (u = u.replace("<anonymous>", e.displayName)), u;
						}
					while (1 <= r && 0 <= i);
					break;
				}
			}
		} finally {
			Be = !1, Error.prepareStackTrace = n;
		}
		return (n = e ? e.displayName || e.name : "") ? k(n) : "";
	}
	function He(e, t) {
		switch (e.tag) {
			case 26:
			case 27:
			case 5: return k(e.type);
			case 16: return k("Lazy");
			case 13: return e.child !== t && t !== null ? k("Suspense Fallback") : k("Suspense");
			case 19: return k("SuspenseList");
			case 0:
			case 15: return Ve(e.type, !1);
			case 11: return Ve(e.type.render, !1);
			case 1: return Ve(e.type, !0);
			case 31: return k("Activity");
			case 30: return k("ViewTransition");
			default: return "";
		}
	}
	function Ue(e) {
		try {
			var t = "", n = null;
			do
				t += He(e, n), n = e, e = e.return;
			while (e);
			return t;
		} catch (e) {
			return "\nError generating stack: " + e.message + "\n" + e.stack;
		}
	}
	var A = Object.prototype.hasOwnProperty, We = t.unstable_scheduleCallback, Ge = t.unstable_cancelCallback, Ke = t.unstable_shouldYield, qe = t.unstable_requestPaint, j = t.unstable_now, M = t.unstable_getCurrentPriorityLevel, Je = t.unstable_ImmediatePriority, Ye = t.unstable_UserBlockingPriority, Xe = t.unstable_NormalPriority, Ze = t.unstable_LowPriority, Qe = t.unstable_IdlePriority, $e = t.log, et = t.unstable_setDisableYieldValue, tt = null, N = null;
	function nt(e) {
		if (typeof $e == "function" && et(e), N && typeof N.setStrictMode == "function") try {
			N.setStrictMode(tt, e);
		} catch {}
	}
	var rt = Math.clz32 ? Math.clz32 : ot, it = Math.log, at = Math.LN2;
	function ot(e) {
		return e >>>= 0, e === 0 ? 32 : 31 - (it(e) / at | 0) | 0;
	}
	var st = 256, ct = 262144, lt = 4194304;
	function ut(e) {
		var t = e & 42;
		if (t !== 0) return t;
		switch (e & -e) {
			case 1: return 1;
			case 2: return 2;
			case 4: return 4;
			case 8: return 8;
			case 16: return 16;
			case 32: return 32;
			case 64: return 64;
			case 128: return 128;
			case 256:
			case 512:
			case 1024:
			case 2048:
			case 4096:
			case 8192:
			case 16384:
			case 32768:
			case 65536:
			case 131072: return e & -e;
			case 262144:
			case 524288:
			case 1048576:
			case 2097152: return e & 3932160;
			case 4194304:
			case 8388608:
			case 16777216:
			case 33554432: return e & 62914560;
			case 67108864: return 67108864;
			case 0x8000000: return 0x8000000;
			case 268435456: return 268435456;
			case 536870912: return 536870912;
			case 0x40000000: return 0;
			default: return e;
		}
	}
	function dt(e, t, n) {
		var r = e.pendingLanes;
		if (r === 0) return 0;
		var i = 0, a = e.suspendedLanes, o = e.pingedLanes;
		e = e.warmLanes;
		var s = r & 0x7ffffff;
		return s === 0 ? (s = r & ~a, s === 0 ? o === 0 ? n || (n = r & ~e, n !== 0 && (i = ut(n))) : i = ut(o) : i = ut(s)) : (r = s & ~a, r === 0 ? (o &= s, o === 0 ? n || (n = s & ~e, n !== 0 && (i = ut(n))) : i = ut(o)) : i = ut(r)), i === 0 ? 0 : t !== 0 && t !== i && (t & a) === 0 && (a = i & -i, n = t & -t, a >= n || a === 32 && n & 4194048) ? t : i;
	}
	function ft(e, t) {
		return (e.pendingLanes & ~(e.suspendedLanes & ~e.pingedLanes) & t) === 0;
	}
	function pt(e, t) {
		t & 8 && (t |= t & 32);
		var n = e.entangledLanes;
		if (n !== 0) for (e = e.entanglements, n &= t; 0 < n;) {
			var r = 31 - rt(n), i = 1 << r;
			t |= e[r], n &= ~i;
		}
		return t;
	}
	function mt(e, t) {
		switch (e) {
			case 1:
			case 2:
			case 4:
			case 8:
			case 64: return t + 250;
			case 16:
			case 32:
			case 128:
			case 256:
			case 512:
			case 1024:
			case 2048:
			case 4096:
			case 8192:
			case 16384:
			case 32768:
			case 65536:
			case 131072:
			case 262144:
			case 524288:
			case 1048576:
			case 2097152: return t + 5e3;
			default: return -1;
		}
	}
	function ht() {
		var e = lt;
		return lt <<= 1, !(lt & 62914560) && (lt = 4194304), e;
	}
	function gt(e) {
		for (var t = [], n = 0; 31 > n; n++) t.push(e);
		return t;
	}
	function _t(e, t) {
		e.pendingLanes |= t, t !== 268435456 && (e.suspendedLanes = 0, e.pingedLanes = 0, e.warmLanes = 0);
	}
	function vt(e, t, n, r, i, a) {
		var o = e.pendingLanes;
		e.pendingLanes = n, e.suspendedLanes = 0, e.pingedLanes = 0, e.warmLanes = 0, e.expiredLanes &= n, e.entangledLanes &= n, e.errorRecoveryDisabledLanes &= n, e.shellSuspendCounter = 0;
		var s = e.entanglements, c = e.expirationTimes, l = e.hiddenUpdates;
		for (n = o & ~n; 0 < n;) {
			var u = 31 - rt(n), d = 1 << u;
			s[u] = 0, c[u] = -1;
			var f = l[u];
			if (f !== null) for (l[u] = null, u = 0; u < f.length; u++) {
				var p = f[u];
				p !== null && (p.lane &= -536870913);
			}
			n &= ~d;
		}
		r !== 0 && yt(e, r, 0), a !== 0 && i === 0 && e.tag !== 0 && (e.suspendedLanes |= a & ~(o & ~t));
	}
	function yt(e, t, n) {
		e.pendingLanes |= t, e.suspendedLanes &= ~t;
		var r = 31 - rt(t);
		e.entangledLanes |= t, e.entanglements[r] = e.entanglements[r] | 0x40000000 | n & 261930;
	}
	function bt(e, t) {
		var n = e.entangledLanes |= t;
		for (e = e.entanglements; n;) {
			var r = 31 - rt(n), i = 1 << r;
			i & t | e[r] & t && (e[r] |= t), n &= ~i;
		}
	}
	function xt(e, t) {
		var n = t & -t;
		return n = n & 42 ? 1 : St(n), (n & (e.suspendedLanes | t)) === 0 ? n : 0;
	}
	function St(e) {
		switch (e) {
			case 2:
				e = 1;
				break;
			case 8:
				e = 4;
				break;
			case 32:
				e = 16;
				break;
			case 256:
			case 512:
			case 1024:
			case 2048:
			case 4096:
			case 8192:
			case 16384:
			case 32768:
			case 65536:
			case 131072:
			case 262144:
			case 524288:
			case 1048576:
			case 2097152:
			case 4194304:
			case 8388608:
			case 16777216:
			case 33554432:
				e = 128;
				break;
			case 268435456:
				e = 0x8000000;
				break;
			default: e = 0;
		}
		return e;
	}
	function Ct(e) {
		return e &= -e, 2 < e ? 8 < e ? e & 0x7ffffff ? 32 : 268435456 : 8 : 2;
	}
	function wt() {
		var e = T.p;
		return e === 0 ? (e = window.event, e === void 0 ? 32 : Ch(e.type)) : e;
	}
	function Tt(e, t) {
		var n = T.p;
		try {
			return T.p = e, t();
		} finally {
			T.p = n;
		}
	}
	var Et = Math.random().toString(36).slice(2), P = "__reactFiber$" + Et, Dt = "__reactProps$" + Et, Ot = "__reactContainer$" + Et, kt = "__reactEvents$" + Et, At = "__reactListeners$" + Et, jt = "__reactHandles$" + Et, Mt = "__reactResources$" + Et, Nt = "__reactMarker$" + Et, Pt = "__reactLoad$" + Et;
	function Ft(e) {
		delete e[P], delete e[Dt], delete e[At], delete e[jt];
	}
	function It(e) {
		var t;
		if (t = e[P]) return t;
		for (var n = e.parentNode; n;) {
			if (t = n[Ot] || n[P]) {
				if (n = t.alternate, t.child !== null || n !== null && n.child !== null) for (e = fm(e); e !== null;) {
					if (n = e[P]) return n;
					e = fm(e);
				}
				return t;
			}
			e = n, n = e.parentNode;
		}
		return null;
	}
	function Lt(e) {
		if (e = e[P] || e[Ot]) {
			var t = e.tag;
			if (t === 5 || t === 6 || t === 13 || t === 31 || t === 26 || t === 27 || t === 3) return e;
		}
		return null;
	}
	function Rt(e) {
		var t = e.tag;
		if (t === 5 || t === 26 || t === 27 || t === 6) return e.stateNode;
		throw Error(i(33));
	}
	function zt(e) {
		var t = e[Mt];
		return t ||= e[Mt] = {
			hoistableStyles: /* @__PURE__ */ new Map(),
			hoistableScripts: /* @__PURE__ */ new Map()
		};
	}
	function Bt(e) {
		e[Nt] = !0;
	}
	function Vt(e) {
		e[Pt] = void 0;
	}
	var Ht = /* @__PURE__ */ new Set(), Ut = {};
	function F(e, t) {
		Wt(e, t), Wt(e + "Capture", t);
	}
	function Wt(e, t) {
		for (Ut[e] = t, e = 0; e < t.length; e++) Ht.add(t[e]);
	}
	var Gt = RegExp("^[:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD][:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD\\-.0-9\\u00B7\\u0300-\\u036F\\u203F-\\u2040]*$"), Kt = {}, qt = {};
	function Jt(e) {
		return A.call(qt, e) ? !0 : A.call(Kt, e) ? !1 : Gt.test(e) ? qt[e] = !0 : (Kt[e] = !0, !1);
	}
	var I = !1;
	function Yt() {
		var e = I;
		return I = !1, e;
	}
	function Xt(e, t, n) {
		if (Jt(t)) {
			if (n === null) e.removeAttribute(t);
			else {
				switch (typeof n) {
					case "undefined":
					case "function":
					case "symbol":
						e.removeAttribute(t);
						return;
					case "boolean":
						var r = t.toLowerCase().slice(0, 5);
						if (r !== "data-" && r !== "aria-") {
							e.removeAttribute(t);
							return;
						}
				}
				e.setAttribute(t, n);
			}
		}
	}
	function Zt(e, t, n) {
		if (n === null) e.removeAttribute(t);
		else {
			switch (typeof n) {
				case "undefined":
				case "function":
				case "symbol":
				case "boolean":
					e.removeAttribute(t);
					return;
			}
			e.setAttribute(t, n);
		}
	}
	function Qt(e, t, n, r) {
		if (r === null) e.removeAttribute(n);
		else {
			switch (typeof r) {
				case "undefined":
				case "function":
				case "symbol":
				case "boolean":
					e.removeAttribute(n);
					return;
			}
			e.setAttributeNS(t, n, r);
		}
	}
	function $t(e) {
		switch (typeof e) {
			case "bigint":
			case "boolean":
			case "number":
			case "string":
			case "undefined":
			case "object": return e;
			default: return "";
		}
	}
	function en(e) {
		var t = e.type;
		return (e = e.nodeName) && e.toLowerCase() === "input" && (t === "checkbox" || t === "radio");
	}
	function tn(e, t, n) {
		var r = Object.getOwnPropertyDescriptor(e.constructor.prototype, t);
		if (!e.hasOwnProperty(t) && r !== void 0 && typeof r.get == "function" && typeof r.set == "function") {
			var i = r.get, a = r.set;
			return Object.defineProperty(e, t, {
				configurable: !0,
				get: function() {
					return i.call(this);
				},
				set: function(e) {
					n = "" + e, a.call(this, e);
				}
			}), Object.defineProperty(e, t, { enumerable: r.enumerable }), {
				getValue: function() {
					return n;
				},
				setValue: function(e) {
					n = "" + e;
				},
				stopTracking: function() {
					e._valueTracker = null, delete e[t];
				}
			};
		}
	}
	function nn(e) {
		if (!e._valueTracker) {
			var t = en(e) ? "checked" : "value";
			e._valueTracker = tn(e, t, "" + e[t]);
		}
	}
	function rn(e) {
		if (!e) return !1;
		var t = e._valueTracker;
		if (!t) return !0;
		var n = t.getValue(), r = "";
		return e && (r = en(e) ? e.checked ? "true" : "false" : e.value), e = r, e !== n && (t.setValue(e), !0);
	}
	var an = /[\n"\\]/g;
	function on(e) {
		return e.replace(an, function(e) {
			return "\\" + e.charCodeAt(0).toString(16) + " ";
		});
	}
	function sn(e, t, n, r, i, a, o, s) {
		e.name = "", o != null && typeof o != "function" && typeof o != "symbol" && typeof o != "boolean" ? e.type = o : e.removeAttribute("type"), t == null ? o !== "submit" && o !== "reset" || e.removeAttribute("value") : o === "number" ? (t === 0 && e.value === "" || e.value != t) && (e.value = "" + $t(t)) : e.value !== "" + $t(t) && (e.value = "" + $t(t)), t == null ? n == null ? r != null && e.removeAttribute("value") : ln(e, $t(n)) : o === "number" && e.value == t ? ln(e, $t(e.value)) : ln(e, $t(t)), i == null && a != null && (e.defaultChecked = !!a), i != null && (e.checked = i && typeof i != "function" && typeof i != "symbol"), s != null && typeof s != "function" && typeof s != "symbol" && typeof s != "boolean" ? e.name = "" + $t(s) : e.removeAttribute("name");
	}
	function cn(e, t, n, r, i, a, o, s) {
		if (a != null && typeof a != "function" && typeof a != "symbol" && typeof a != "boolean" && (e.type = a), t != null || n != null) {
			if (!(a !== "submit" && a !== "reset" || t != null)) {
				nn(e);
				return;
			}
			n = n == null ? "" : "" + $t(n), t = t == null ? n : "" + $t(t), s || t === e.value || (e.value = t), e.defaultValue = t;
		}
		r ??= i, r = typeof r != "function" && typeof r != "symbol" && !!r, e.checked = s ? e.checked : !!r, e.defaultChecked = !!r, o != null && typeof o != "function" && typeof o != "symbol" && typeof o != "boolean" && (e.name = o), nn(e);
	}
	function ln(e, t) {
		e.defaultValue !== "" + t && (e.defaultValue = "" + t);
	}
	function un(e, t, n, r) {
		if (e = e.options, t) {
			t = {};
			for (var i = 0; i < n.length; i++) t["$" + n[i]] = !0;
			for (n = 0; n < e.length; n++) i = t.hasOwnProperty("$" + e[n].value), e[n].selected !== i && (e[n].selected = i), i && r && (e[n].defaultSelected = !0);
		} else {
			for (n = "" + $t(n), t = null, i = 0; i < e.length; i++) {
				if (e[i].value === n) {
					e[i].selected = !0, r && (e[i].defaultSelected = !0);
					return;
				}
				t !== null || e[i].disabled || (t = e[i]);
			}
			t !== null && (t.selected = !0);
		}
	}
	function dn(e, t, n) {
		t != null && (t = "" + $t(t), t !== e.value && (e.value = t), n == null) ? e.defaultValue !== t && (e.defaultValue = t) : e.defaultValue = n == null ? "" : "" + $t(n);
	}
	function fn(e, t, n, r) {
		if (t == null) {
			if (r != null) {
				if (n != null) throw Error(i(92));
				if (Ee(r)) {
					if (1 < r.length) throw Error(i(93));
					r = r[0];
				}
				n = r;
			}
			n ??= "", t = n;
		}
		n = $t(t), e.defaultValue = n, r = e.textContent, r === n && r !== "" && r !== null && (e.value = r), nn(e);
	}
	function pn(e, t) {
		if (t) {
			var n = e.firstChild;
			if (n && n === e.lastChild && n.nodeType === 3) {
				n.nodeValue = t;
				return;
			}
		}
		e.textContent = t;
	}
	var L = new Set("animationIterationCount aspectRatio borderImageOutset borderImageSlice borderImageWidth boxFlex boxFlexGroup boxOrdinalGroup columnCount columns flex flexGrow flexPositive flexShrink flexNegative flexOrder gridArea gridRow gridRowEnd gridRowSpan gridRowStart gridColumn gridColumnEnd gridColumnSpan gridColumnStart fontWeight lineClamp lineHeight opacity order orphans scale tabSize widows zIndex zoom fillOpacity floodOpacity stopOpacity strokeDasharray strokeDashoffset strokeMiterlimit strokeOpacity strokeWidth MozAnimationIterationCount MozBoxFlex MozBoxFlexGroup MozLineClamp msAnimationIterationCount msFlex msZoom msFlexGrow msFlexNegative msFlexOrder msFlexPositive msFlexShrink msGridColumn msGridColumnSpan msGridRow msGridRowSpan WebkitAnimationIterationCount WebkitBoxFlex WebKitBoxFlexGroup WebkitBoxOrdinalGroup WebkitColumnCount WebkitColumns WebkitFlex WebkitFlexGrow WebkitFlexPositive WebkitFlexShrink WebkitLineClamp".split(" "));
	function mn(e, t, n) {
		var r = t.indexOf("--") === 0;
		n == null || typeof n == "boolean" || n === "" ? r ? e.setProperty(t, "") : t === "float" ? e.cssFloat = "" : e[t] = "" : r ? e.setProperty(t, n) : typeof n != "number" || n === 0 || L.has(t) ? t === "float" ? e.cssFloat = n : e[t] = ("" + n).trim() : e[t] = n + "px";
	}
	function hn(e, t, n) {
		if (t != null && typeof t != "object") throw Error(i(62));
		if (e = e.style, n != null) {
			for (var r in n) !n.hasOwnProperty(r) || t != null && t.hasOwnProperty(r) || (r.indexOf("--") === 0 ? e.setProperty(r, "") : r === "float" ? e.cssFloat = "" : e[r] = "", I = !0);
			for (var a in t) r = t[a], t.hasOwnProperty(a) && n[a] !== r && (mn(e, a, r), I = !0);
		} else for (var o in t) t.hasOwnProperty(o) && mn(e, o, t[o]);
	}
	function gn(e) {
		if (e.indexOf("-") === -1) return !1;
		switch (e) {
			case "annotation-xml":
			case "color-profile":
			case "font-face":
			case "font-face-src":
			case "font-face-uri":
			case "font-face-format":
			case "font-face-name":
			case "missing-glyph": return !1;
			default: return !0;
		}
	}
	var _n = /* @__PURE__ */ new Map([
		["acceptCharset", "accept-charset"],
		["htmlFor", "for"],
		["httpEquiv", "http-equiv"],
		["crossOrigin", "crossorigin"],
		["accentHeight", "accent-height"],
		["alignmentBaseline", "alignment-baseline"],
		["arabicForm", "arabic-form"],
		["baselineShift", "baseline-shift"],
		["capHeight", "cap-height"],
		["clipPath", "clip-path"],
		["clipRule", "clip-rule"],
		["colorInterpolation", "color-interpolation"],
		["colorInterpolationFilters", "color-interpolation-filters"],
		["colorProfile", "color-profile"],
		["colorRendering", "color-rendering"],
		["dominantBaseline", "dominant-baseline"],
		["enableBackground", "enable-background"],
		["fillOpacity", "fill-opacity"],
		["fillRule", "fill-rule"],
		["floodColor", "flood-color"],
		["floodOpacity", "flood-opacity"],
		["fontFamily", "font-family"],
		["fontSize", "font-size"],
		["fontSizeAdjust", "font-size-adjust"],
		["fontStretch", "font-stretch"],
		["fontStyle", "font-style"],
		["fontVariant", "font-variant"],
		["fontWeight", "font-weight"],
		["glyphName", "glyph-name"],
		["glyphOrientationHorizontal", "glyph-orientation-horizontal"],
		["glyphOrientationVertical", "glyph-orientation-vertical"],
		["horizAdvX", "horiz-adv-x"],
		["horizOriginX", "horiz-origin-x"],
		["imageRendering", "image-rendering"],
		["letterSpacing", "letter-spacing"],
		["lightingColor", "lighting-color"],
		["markerEnd", "marker-end"],
		["markerMid", "marker-mid"],
		["markerStart", "marker-start"],
		["maskType", "mask-type"],
		["overlinePosition", "overline-position"],
		["overlineThickness", "overline-thickness"],
		["paintOrder", "paint-order"],
		["panose-1", "panose-1"],
		["pointerEvents", "pointer-events"],
		["renderingIntent", "rendering-intent"],
		["shapeRendering", "shape-rendering"],
		["stopColor", "stop-color"],
		["stopOpacity", "stop-opacity"],
		["strikethroughPosition", "strikethrough-position"],
		["strikethroughThickness", "strikethrough-thickness"],
		["strokeDasharray", "stroke-dasharray"],
		["strokeDashoffset", "stroke-dashoffset"],
		["strokeLinecap", "stroke-linecap"],
		["strokeLinejoin", "stroke-linejoin"],
		["strokeMiterlimit", "stroke-miterlimit"],
		["strokeOpacity", "stroke-opacity"],
		["strokeWidth", "stroke-width"],
		["textAnchor", "text-anchor"],
		["textDecoration", "text-decoration"],
		["textRendering", "text-rendering"],
		["transformOrigin", "transform-origin"],
		["underlinePosition", "underline-position"],
		["underlineThickness", "underline-thickness"],
		["unicodeBidi", "unicode-bidi"],
		["unicodeRange", "unicode-range"],
		["unitsPerEm", "units-per-em"],
		["vAlphabetic", "v-alphabetic"],
		["vHanging", "v-hanging"],
		["vIdeographic", "v-ideographic"],
		["vMathematical", "v-mathematical"],
		["vectorEffect", "vector-effect"],
		["vertAdvY", "vert-adv-y"],
		["vertOriginX", "vert-origin-x"],
		["vertOriginY", "vert-origin-y"],
		["wordSpacing", "word-spacing"],
		["writingMode", "writing-mode"],
		["xmlnsXlink", "xmlns:xlink"],
		["xHeight", "x-height"]
	]), vn = /^[\u0000-\u001F ]*j[\r\n\t]*a[\r\n\t]*v[\r\n\t]*a[\r\n\t]*s[\r\n\t]*c[\r\n\t]*r[\r\n\t]*i[\r\n\t]*p[\r\n\t]*t[\r\n\t]*:/i;
	function yn(e) {
		return vn.test("" + e) ? "javascript:throw new Error('React has blocked a javascript: URL as a security precaution.')" : e;
	}
	function bn() {}
	var R = null;
	function xn(e) {
		return e = e.target || e.srcElement || window, e.correspondingUseElement && (e = e.correspondingUseElement), e.nodeType === 3 ? e.parentNode : e;
	}
	var Sn = null, Cn = null;
	function wn(e) {
		var t = Lt(e);
		if (t && (e = t.stateNode)) {
			var n = e[Dt] || null;
			switch (e = t.stateNode, t.type) {
				case "input":
					if (sn(e, n.value, n.defaultValue, n.defaultValue, n.checked, n.defaultChecked, n.type, n.name), t = n.name, n.type === "radio" && t != null) {
						for (n = e; n.parentNode;) n = n.parentNode;
						for (n = n.querySelectorAll("input[name=\"" + on("" + t) + "\"][type=\"radio\"]"), t = 0; t < n.length; t++) {
							var r = n[t];
							if (r !== e && r.form === e.form) {
								var a = r[Dt] || null;
								if (!a) throw Error(i(90));
								sn(r, a.value, a.defaultValue, a.defaultValue, a.checked, a.defaultChecked, a.type, a.name);
							}
						}
						for (t = 0; t < n.length; t++) r = n[t], r.form === e.form && rn(r);
					}
					break;
				case "textarea":
					dn(e, n.value, n.defaultValue);
					break;
				case "select": t = n.value, t != null && un(e, !!n.multiple, t, !1);
			}
		}
	}
	var Tn = !1;
	function En(e, t, n) {
		if (Tn) return e(t, n);
		Tn = !0;
		try {
			return e(t);
		} finally {
			if (Tn = !1, (Sn !== null || Cn !== null) && (zd(), Sn && (t = Sn, e = Cn, Cn = Sn = null, wn(t), e))) for (t = 0; t < e.length; t++) wn(e[t]);
		}
	}
	function Dn(e, t) {
		var n = e.stateNode;
		if (n === null) return null;
		var r = n[Dt] || null;
		if (r === null) return null;
		switch (n = r[t], t) {
			case "onClick":
			case "onClickCapture":
			case "onDoubleClick":
			case "onDoubleClickCapture":
			case "onMouseDown":
			case "onMouseDownCapture":
			case "onMouseMove":
			case "onMouseMoveCapture":
			case "onMouseUp":
			case "onMouseUpCapture":
			case "onMouseEnter":
				(r = !r.disabled) || (e = e.type, r = e !== "button" && e !== "input" && e !== "select" && e !== "textarea"), e = !r;
				break;
			default: e = !1;
		}
		if (e) return null;
		if (n && typeof n != "function") throw Error(i(231, t, typeof n));
		return n;
	}
	var On = typeof window < "u" && window.document !== void 0 && window.document.createElement !== void 0, kn = !1;
	if (On) try {
		var An = {};
		Object.defineProperty(An, "passive", { get: function() {
			kn = !0;
		} }), window.addEventListener("test", An, An), window.removeEventListener("test", An, An);
	} catch {
		kn = !1;
	}
	var jn = null, Mn = null, Nn = null;
	function Pn() {
		if (Nn) return Nn;
		var e, t = Mn, n = t.length, r, i = "value" in jn ? jn.value : jn.textContent, a = i.length;
		for (e = 0; e < n && t[e] === i[e]; e++);
		var o = n - e;
		for (r = 1; r <= o && t[n - r] === i[a - r]; r++);
		return Nn = i.slice(e, 1 < r ? 1 - r : void 0);
	}
	function Fn(e) {
		var t = e.keyCode;
		return "charCode" in e ? (e = e.charCode, e === 0 && t === 13 && (e = 13)) : e = t, e === 10 && (e = 13), 32 <= e || e === 13 ? e : 0;
	}
	function In() {
		return !0;
	}
	function Ln() {
		return !1;
	}
	function Rn(e) {
		function t(t, n, r, i, a) {
			for (var o in this._reactName = t, this._targetInst = r, this.type = n, this.nativeEvent = i, this.target = a, this.currentTarget = null, e) e.hasOwnProperty(o) && (t = e[o], this[o] = t ? t(i) : i[o]);
			return this.isDefaultPrevented = (i.defaultPrevented == null ? !1 === i.returnValue : i.defaultPrevented) ? In : Ln, this.isPropagationStopped = Ln, this;
		}
		return C(t.prototype, {
			preventDefault: function() {
				this.defaultPrevented = !0;
				var e = this.nativeEvent;
				e && (e.preventDefault ? e.preventDefault() : typeof e.returnValue != "unknown" && (e.returnValue = !1), this.isDefaultPrevented = In);
			},
			stopPropagation: function() {
				var e = this.nativeEvent;
				e && (e.stopPropagation ? e.stopPropagation() : typeof e.cancelBubble != "unknown" && (e.cancelBubble = !0), this.isPropagationStopped = In);
			},
			persist: function() {},
			isPersistent: In
		}), t;
	}
	var zn = {
		eventPhase: 0,
		bubbles: 0,
		cancelable: 0,
		timeStamp: function(e) {
			return e.timeStamp || Date.now();
		},
		defaultPrevented: 0,
		isTrusted: 0
	}, Bn = Rn(zn), Vn = C({}, zn, {
		view: 0,
		detail: 0
	}), Hn = Rn(Vn), Un, Wn, Gn, Kn = C({}, Vn, {
		screenX: 0,
		screenY: 0,
		clientX: 0,
		clientY: 0,
		pageX: 0,
		pageY: 0,
		ctrlKey: 0,
		shiftKey: 0,
		altKey: 0,
		metaKey: 0,
		getModifierState: rr,
		button: 0,
		buttons: 0,
		relatedTarget: function(e) {
			return e.relatedTarget === void 0 ? e.fromElement === e.srcElement ? e.toElement : e.fromElement : e.relatedTarget;
		},
		movementX: function(e) {
			return "movementX" in e ? e.movementX : (e !== Gn && (Gn && e.type === "mousemove" ? (Un = e.screenX - Gn.screenX, Wn = e.screenY - Gn.screenY) : Wn = Un = 0, Gn = e), Un);
		},
		movementY: function(e) {
			return "movementY" in e ? e.movementY : Wn;
		}
	}), qn = Rn(Kn), Jn = Rn(C({}, Kn, { dataTransfer: 0 })), Yn = Rn(C({}, Vn, { relatedTarget: 0 })), Xn = Rn(C({}, zn, {
		animationName: 0,
		elapsedTime: 0,
		pseudoElement: 0
	})), Zn = Rn(C({}, zn, { clipboardData: function(e) {
		return "clipboardData" in e ? e.clipboardData : window.clipboardData;
	} })), Qn = Rn(C({}, zn, { data: 0 })), $n = {
		Esc: "Escape",
		Spacebar: " ",
		Left: "ArrowLeft",
		Up: "ArrowUp",
		Right: "ArrowRight",
		Down: "ArrowDown",
		Del: "Delete",
		Win: "OS",
		Menu: "ContextMenu",
		Apps: "ContextMenu",
		Scroll: "ScrollLock",
		MozPrintableKey: "Unidentified"
	}, er = {
		8: "Backspace",
		9: "Tab",
		12: "Clear",
		13: "Enter",
		16: "Shift",
		17: "Control",
		18: "Alt",
		19: "Pause",
		20: "CapsLock",
		27: "Escape",
		32: " ",
		33: "PageUp",
		34: "PageDown",
		35: "End",
		36: "Home",
		37: "ArrowLeft",
		38: "ArrowUp",
		39: "ArrowRight",
		40: "ArrowDown",
		45: "Insert",
		46: "Delete",
		112: "F1",
		113: "F2",
		114: "F3",
		115: "F4",
		116: "F5",
		117: "F6",
		118: "F7",
		119: "F8",
		120: "F9",
		121: "F10",
		122: "F11",
		123: "F12",
		144: "NumLock",
		145: "ScrollLock",
		224: "Meta"
	}, tr = {
		Alt: "altKey",
		Control: "ctrlKey",
		Meta: "metaKey",
		Shift: "shiftKey"
	};
	function nr(e) {
		var t = this.nativeEvent;
		return t.getModifierState ? t.getModifierState(e) : (e = tr[e]) ? !!t[e] : !1;
	}
	function rr() {
		return nr;
	}
	var ir = Rn(C({}, Vn, {
		key: function(e) {
			if (e.key) {
				var t = $n[e.key] || e.key;
				if (t !== "Unidentified") return t;
			}
			return e.type === "keypress" ? (e = Fn(e), e === 13 ? "Enter" : String.fromCharCode(e)) : e.type === "keydown" || e.type === "keyup" ? er[e.keyCode] || "Unidentified" : "";
		},
		code: 0,
		location: 0,
		ctrlKey: 0,
		shiftKey: 0,
		altKey: 0,
		metaKey: 0,
		repeat: 0,
		locale: 0,
		getModifierState: rr,
		charCode: function(e) {
			return e.type === "keypress" ? Fn(e) : 0;
		},
		keyCode: function(e) {
			return e.type === "keydown" || e.type === "keyup" ? e.keyCode : 0;
		},
		which: function(e) {
			return e.type === "keypress" ? Fn(e) : e.type === "keydown" || e.type === "keyup" ? e.keyCode : 0;
		}
	})), ar = Rn(C({}, Kn, {
		pointerId: 0,
		width: 0,
		height: 0,
		pressure: 0,
		tangentialPressure: 0,
		tiltX: 0,
		tiltY: 0,
		twist: 0,
		pointerType: 0,
		isPrimary: 0
	})), or = Rn(C({}, zn, { submitter: 0 })), sr = Rn(C({}, Vn, {
		touches: 0,
		targetTouches: 0,
		changedTouches: 0,
		altKey: 0,
		metaKey: 0,
		ctrlKey: 0,
		shiftKey: 0,
		getModifierState: rr
	})), cr = Rn(C({}, zn, {
		propertyName: 0,
		elapsedTime: 0,
		pseudoElement: 0
	})), lr = Rn(C({}, Kn, {
		deltaX: function(e) {
			return "deltaX" in e ? e.deltaX : "wheelDeltaX" in e ? -e.wheelDeltaX : 0;
		},
		deltaY: function(e) {
			return "deltaY" in e ? e.deltaY : "wheelDeltaY" in e ? -e.wheelDeltaY : "wheelDelta" in e ? -e.wheelDelta : 0;
		},
		deltaZ: 0,
		deltaMode: 0
	})), ur = Rn(C({}, zn, {
		newState: 0,
		oldState: 0,
		source: 0
	})), dr = [
		9,
		13,
		27,
		32
	], fr = On && "CompositionEvent" in window, pr = null;
	On && "documentMode" in document && (pr = document.documentMode);
	var mr = On && "TextEvent" in window && !pr, hr = On && (!fr || pr && 8 < pr && 11 >= pr), gr = " ", _r = !1;
	function vr(e, t) {
		switch (e) {
			case "keyup": return dr.indexOf(t.keyCode) !== -1;
			case "keydown": return t.keyCode !== 229;
			case "keypress":
			case "mousedown":
			case "focusout": return !0;
			default: return !1;
		}
	}
	function yr(e) {
		return e = e.detail, typeof e == "object" && "data" in e ? e.data : null;
	}
	var br = !1;
	function xr(e, t) {
		switch (e) {
			case "compositionend": return yr(t);
			case "keypress": return t.which === 32 ? (_r = !0, gr) : null;
			case "textInput": return e = t.data, e === gr && _r ? null : e;
			default: return null;
		}
	}
	function Sr(e, t) {
		if (br) return e === "compositionend" || !fr && vr(e, t) ? (e = Pn(), Nn = Mn = jn = null, br = !1, e) : null;
		switch (e) {
			case "paste": return null;
			case "keypress":
				if (!(t.ctrlKey || t.altKey || t.metaKey) || t.ctrlKey && t.altKey) {
					if (t.char && 1 < t.char.length) return t.char;
					if (t.which) return String.fromCharCode(t.which);
				}
				return null;
			case "compositionend": return hr && t.locale !== "ko" ? null : t.data;
			default: return null;
		}
	}
	var Cr = {
		color: !0,
		date: !0,
		datetime: !0,
		"datetime-local": !0,
		email: !0,
		month: !0,
		number: !0,
		password: !0,
		range: !0,
		search: !0,
		tel: !0,
		text: !0,
		time: !0,
		url: !0,
		week: !0
	};
	function wr(e) {
		var t = e && e.nodeName && e.nodeName.toLowerCase();
		return t === "input" ? !!Cr[e.type] : t === "textarea";
	}
	function Tr(e, t, n, r) {
		Sn ? Cn ? Cn.push(r) : Cn = [r] : Sn = r, t = Jf(t, "onChange"), 0 < t.length && (n = new Bn("onChange", "change", null, n, r), e.push({
			event: n,
			listeners: t
		}));
	}
	var Er = null, Dr = null;
	function Or(e) {
		Vf(e, 0);
	}
	function kr(e) {
		if (rn(Rt(e))) return e;
	}
	function Ar(e, t) {
		if (e === "change") return t;
	}
	var jr = !1;
	if (On) {
		var Mr;
		if (On) {
			var Nr = "oninput" in document;
			if (!Nr) {
				var Pr = document.createElement("div");
				Pr.setAttribute("oninput", "return;"), Nr = typeof Pr.oninput == "function";
			}
			Mr = Nr;
		} else Mr = !1;
		jr = Mr && (!document.documentMode || 9 < document.documentMode);
	}
	function Fr() {
		Er && (Er.detachEvent("onpropertychange", Ir), Dr = Er = null);
	}
	function Ir(e) {
		if (e.propertyName === "value" && kr(Dr)) {
			var t = [];
			Tr(t, Dr, e, xn(e)), En(Or, t);
		}
	}
	function Lr(e, t, n) {
		e === "focusin" ? (Fr(), Er = t, Dr = n, Er.attachEvent("onpropertychange", Ir)) : e === "focusout" && Fr();
	}
	function Rr(e) {
		if (e === "selectionchange" || e === "keyup" || e === "keydown") return kr(Dr);
	}
	function zr(e, t) {
		if (e === "click") return kr(t);
	}
	function Br(e, t) {
		if (e === "input" || e === "change") return kr(t);
	}
	function Vr(e, t) {
		return e === t && (e !== 0 || 1 / e == 1 / t) || e !== e && t !== t;
	}
	var Hr = typeof Object.is == "function" ? Object.is : Vr;
	function Ur(e, t) {
		if (Hr(e, t)) return !0;
		if (typeof e != "object" || !e || typeof t != "object" || !t) return !1;
		var n = Object.keys(e), r = Object.keys(t);
		if (n.length !== r.length) return !1;
		for (r = 0; r < n.length; r++) {
			var i = n[r];
			if (!A.call(t, i) || !Hr(e[i], t[i])) return !1;
		}
		return !0;
	}
	function Wr(e) {
		if (e ||= typeof document < "u" ? document : void 0, e === void 0) return null;
		try {
			return e.activeElement || e.body;
		} catch {
			return e.body;
		}
	}
	function Gr(e) {
		for (; e && e.firstChild;) e = e.firstChild;
		return e;
	}
	function Kr(e, t) {
		var n = Gr(e);
		e = 0;
		for (var r; n;) {
			if (n.nodeType === 3) {
				if (r = e + n.textContent.length, e <= t && r >= t) return {
					node: n,
					offset: t - e
				};
				e = r;
			}
			e: {
				for (; n;) {
					if (n.nextSibling) {
						n = n.nextSibling;
						break e;
					}
					n = n.parentNode;
				}
				n = void 0;
			}
			n = Gr(n);
		}
	}
	function qr(e, t) {
		return e && t ? e === t ? !0 : e && e.nodeType === 3 ? !1 : t && t.nodeType === 3 ? qr(e, t.parentNode) : "contains" in e ? e.contains(t) : e.compareDocumentPosition ? !!(e.compareDocumentPosition(t) & 16) : !1 : !1;
	}
	function Jr(e) {
		e = e != null && e.ownerDocument != null && e.ownerDocument.defaultView != null ? e.ownerDocument.defaultView : window;
		for (var t = Wr(e.document); t instanceof e.HTMLIFrameElement;) {
			try {
				var n = typeof t.contentWindow.location.href == "string";
			} catch {
				n = !1;
			}
			if (n) e = t.contentWindow;
			else break;
			t = Wr(e.document);
		}
		return t;
	}
	function Yr(e) {
		var t = e && e.nodeName && e.nodeName.toLowerCase();
		return t && (t === "input" && (e.type === "text" || e.type === "search" || e.type === "tel" || e.type === "url" || e.type === "password") || t === "textarea" || e.contentEditable === "true");
	}
	var Xr = On && "documentMode" in document && 11 >= document.documentMode, Zr = null, Qr = null, $r = null, ei = !1;
	function ti(e, t, n) {
		var r = n.window === n ? n.document : n.nodeType === 9 ? n : n.ownerDocument;
		ei || Zr == null || Zr !== Wr(r) || (r = Zr, "selectionStart" in r && Yr(r) ? r = {
			start: r.selectionStart,
			end: r.selectionEnd
		} : (r = (r.ownerDocument && r.ownerDocument.defaultView || window).getSelection(), r = {
			anchorNode: r.anchorNode,
			anchorOffset: r.anchorOffset,
			focusNode: r.focusNode,
			focusOffset: r.focusOffset
		}), $r && Ur($r, r) || ($r = r, r = Jf(Qr, "onSelect"), 0 < r.length && (t = new Bn("onSelect", "select", null, t, n), e.push({
			event: t,
			listeners: r
		}), t.target = Zr)));
	}
	function ni(e, t) {
		var n = {};
		return n[e.toLowerCase()] = t.toLowerCase(), n["Webkit" + e] = "webkit" + t, n["Moz" + e] = "moz" + t, n;
	}
	var ri = {
		animationend: ni("Animation", "AnimationEnd"),
		animationiteration: ni("Animation", "AnimationIteration"),
		animationstart: ni("Animation", "AnimationStart"),
		transitionrun: ni("Transition", "TransitionRun"),
		transitionstart: ni("Transition", "TransitionStart"),
		transitioncancel: ni("Transition", "TransitionCancel"),
		transitionend: ni("Transition", "TransitionEnd")
	}, ii = {}, ai = {};
	On && (ai = document.createElement("div").style, "AnimationEvent" in window || (delete ri.animationend.animation, delete ri.animationiteration.animation, delete ri.animationstart.animation), "TransitionEvent" in window || delete ri.transitionend.transition);
	function oi(e) {
		if (ii[e]) return ii[e];
		if (!ri[e]) return e;
		var t = ri[e], n;
		for (n in t) if (t.hasOwnProperty(n) && n in ai) return ii[e] = t[n];
		return e;
	}
	var si = oi("animationend"), ci = oi("animationiteration"), li = oi("animationstart"), ui = oi("transitionrun"), di = oi("transitionstart"), fi = oi("transitioncancel"), pi = oi("transitionend"), mi = /* @__PURE__ */ new Map(), hi = "abort auxClick beforeToggle cancel canPlay canPlayThrough click close contextMenu copy cut drag dragEnd dragEnter dragExit dragLeave dragOver dragStart drop durationChange emptied encrypted ended error fullscreenChange fullscreenError gotPointerCapture input invalid keyDown keyPress keyUp load loadedData loadedMetadata loadStart lostPointerCapture mouseDown mouseMove mouseOut mouseOver mouseUp paste pause play playing pointerCancel pointerDown pointerMove pointerOut pointerOver pointerUp progress rateChange reset resize seeked seeking stalled submit suspend timeUpdate touchCancel touchEnd touchStart volumeChange scroll toggle touchMove waiting wheel".split(" ");
	hi.push("scrollEnd");
	function gi(e, t) {
		mi.set(e, t), F(t, [e]);
	}
	var _i = 0;
	function vi(e, t) {
		if (e.name != null && e.name !== "auto") return e.name;
		if (t.autoName !== null) return t.autoName;
		e = bd.identifierPrefix;
		var n = _i++;
		return e = "_" + e + "t_" + n.toString(32) + "_", t.autoName = e;
	}
	function yi(e) {
		if (e == null || typeof e == "string") return e;
		var t = null, n = Od;
		if (n !== null) for (var r = 0; r < n.length; r++) {
			var i = e[n[r]];
			if (i != null) {
				if (i === "none") return "none";
				t = t == null ? i : t + (" " + i);
			}
		}
		return t ?? e.default;
	}
	function bi(e, t) {
		return e = yi(e), t = yi(t), t == null ? e === "auto" ? null : e : t === "auto" ? null : t;
	}
	var xi = typeof reportError == "function" ? reportError : function(e) {
		if (typeof window == "object" && typeof window.ErrorEvent == "function") {
			var t = new window.ErrorEvent("error", {
				bubbles: !0,
				cancelable: !0,
				message: typeof e == "object" && e && typeof e.message == "string" ? String(e.message) : String(e),
				error: e
			});
			if (!window.dispatchEvent(t)) return;
		} else if (typeof process == "object" && typeof process.emit == "function") {
			process.emit("uncaughtException", e);
			return;
		}
		console.error(e);
	}, Si = [], Ci = 0, wi = 0;
	function Ti() {
		for (var e = Ci, t = wi = Ci = 0; t < e;) {
			var n = Si[t];
			Si[t++] = null;
			var r = Si[t];
			Si[t++] = null;
			var i = Si[t];
			Si[t++] = null;
			var a = Si[t];
			if (Si[t++] = null, r !== null && i !== null) {
				var o = r.pending;
				o === null ? i.next = i : (i.next = o.next, o.next = i), r.pending = i;
			}
			a !== 0 && ki(n, i, a);
		}
	}
	function Ei(e, t, n, r) {
		Si[Ci++] = e, Si[Ci++] = t, Si[Ci++] = n, Si[Ci++] = r, wi |= r, e.lanes |= r, e = e.alternate, e !== null && (e.lanes |= r);
	}
	function Di(e, t, n, r) {
		return Ei(e, t, n, r), Ai(e);
	}
	function Oi(e, t) {
		return Ei(e, null, null, t), Ai(e);
	}
	function ki(e, t, n) {
		e.lanes |= n;
		var r = e.alternate;
		r !== null && (r.lanes |= n);
		for (var i = !1, a = e.return; a !== null;) a.childLanes |= n, r = a.alternate, r !== null && (r.childLanes |= n), a.tag === 22 && (e = a.stateNode, e === null || e._visibility & 1 || (i = !0)), e = a, a = a.return;
		return e.tag === 3 ? (a = e.stateNode, i && t !== null && (i = 31 - rt(n), e = a.hiddenUpdates, r = e[i], r === null ? e[i] = [t] : r.push(t), t.lane = n | 536870912), a) : null;
	}
	function Ai(e) {
		if (50 < kd) throw kd = 0, Ad = null, Error(i(185));
		for (var t = e.return; t !== null;) e = t, t = e.return;
		return e.tag === 3 ? e.stateNode : null;
	}
	var ji = {};
	function Mi(e, t, n, r) {
		this.tag = e, this.key = n, this.sibling = this.child = this.return = this.stateNode = this.type = this.elementType = null, this.index = 0, this.refCleanup = this.ref = null, this.pendingProps = t, this.dependencies = this.memoizedState = this.updateQueue = this.memoizedProps = null, this.mode = r, this.subtreeFlags = this.flags = 0, this.deletions = null, this.childLanes = this.lanes = 0, this.alternate = null;
	}
	function Ni(e, t, n, r) {
		return new Mi(e, t, n, r);
	}
	function Pi(e) {
		return e = e.prototype, !(!e || !e.isReactComponent);
	}
	function Fi(e, t) {
		var n = e.alternate;
		return n === null ? (n = Ni(e.tag, t, e.key, e.mode), n.elementType = e.elementType, n.type = e.type, n.stateNode = e.stateNode, n.alternate = e, e.alternate = n) : (n.pendingProps = t, n.type = e.type, n.flags = 0, n.subtreeFlags = 0, n.deletions = null), n.flags = e.flags & 0x47f00000, n.childLanes = e.childLanes, n.lanes = e.lanes, n.child = e.child, n.memoizedProps = e.memoizedProps, n.memoizedState = e.memoizedState, n.updateQueue = e.updateQueue, t = e.dependencies, n.dependencies = t === null ? null : {
			lanes: t.lanes,
			firstContext: t.firstContext
		}, n.sibling = e.sibling, n.index = e.index, n.ref = e.ref, n.refCleanup = e.refCleanup, n;
	}
	function Ii(e, t) {
		e.flags &= 0x47f00002;
		var n = e.alternate;
		return n === null ? (e.childLanes = 0, e.lanes = t, e.child = null, e.subtreeFlags = 0, e.memoizedProps = null, e.memoizedState = null, e.updateQueue = null, e.dependencies = null, e.stateNode = null) : (e.childLanes = n.childLanes, e.lanes = n.lanes, e.child = n.child, e.subtreeFlags = 0, e.deletions = null, e.memoizedProps = n.memoizedProps, e.memoizedState = n.memoizedState, e.updateQueue = n.updateQueue, e.type = n.type, t = n.dependencies, e.dependencies = t === null ? null : {
			lanes: t.lanes,
			firstContext: t.firstContext
		}), e;
	}
	function Li(e, t, n, r, a, o) {
		var s = 0;
		if (r = e, typeof r == "function") Pi(r) && (s = 1);
		else if (typeof r == "string") s = qm(e, n, Me.current) ? 26 : e === "html" || e === "head" || e === "body" ? 27 : 5;
		else e: switch (r) {
			case _e: return e = Ni(31, n, t, a), e.elementType = _e, e.lanes = o, e;
			case se: return Ri(n.children, a, o, t);
			case ce:
				s = 8, a |= 24;
				break;
			case le: return e = Ni(12, n, t, a | 2), e.elementType = le, e.lanes = o, e;
			case pe: return e = Ni(13, n, t, a), e.elementType = pe, e.lanes = o, e;
			case me: return e = Ni(19, n, t, a), e.elementType = me, e.lanes = o, e;
			case ve:
			case be: return e = a | 32, e = Ni(30, n, t, e), e.elementType = be, e.lanes = o, e.stateNode = {
				autoName: null,
				paired: null,
				clones: null,
				ref: null
			}, e;
			default:
				if (typeof r == "object" && r) switch (r.$$typeof) {
					case de:
						s = 10;
						break e;
					case ue:
						s = 9;
						break e;
					case fe:
						s = 11;
						break e;
					case he:
						s = 14;
						break e;
					case ge:
						s = 16, r = null;
						break e;
				}
				s = 29, n = Error(i(130, e === null ? "null" : typeof e, "")), r = null;
		}
		return t = Ni(s, n, t, a), t.elementType = e, t.type = r, t.lanes = o, t;
	}
	function Ri(e, t, n, r) {
		return e = Ni(7, e, r, t), e.lanes = n, e;
	}
	function zi(e, t, n) {
		return e = Ni(6, e, null, t), e.lanes = n, e;
	}
	function Bi(e) {
		var t = Ni(18, null, null, 0);
		return t.stateNode = e, t;
	}
	function Vi(e, t, n) {
		return t = Ni(4, e.children === null ? [] : e.children, e.key, t), t.lanes = n, t.stateNode = {
			containerInfo: e.containerInfo,
			pendingChildren: null,
			implementation: e.implementation
		}, t;
	}
	var Hi = /* @__PURE__ */ new WeakMap();
	function Ui(e, t) {
		if (typeof e == "object" && e) {
			var n = Hi.get(e);
			return n === void 0 ? (t = {
				value: e,
				source: t,
				stack: Ue(t)
			}, Hi.set(e, t), t) : n;
		}
		return {
			value: e,
			source: t,
			stack: Ue(t)
		};
	}
	var Wi = [], Gi = 0, Ki = null, qi = 0, Ji = [], Yi = 0, Xi = null, Zi = 1, Qi = "";
	function $i(e, t) {
		Wi[Gi++] = qi, Wi[Gi++] = Ki, Ki = e, qi = t;
	}
	function ea(e, t, n) {
		Ji[Yi++] = Zi, Ji[Yi++] = Qi, Ji[Yi++] = Xi, Xi = e;
		var r = Zi;
		e = Qi;
		var i = 32 - rt(r) - 1;
		r &= ~(1 << i), n += 1;
		var a = 32 - rt(t) + i;
		if (30 < a) {
			var o = i - i % 5;
			a = (r & (1 << o) - 1).toString(32), r >>= o, i -= o, Zi = 1 << 32 - rt(t) + i | n << i | r, Qi = a + e;
		} else Zi = 1 << a | n << i | r, Qi = e;
	}
	function ta(e) {
		e.return !== null && ($i(e, 1), ea(e, 1, 0));
	}
	function na(e) {
		for (; e === Ki;) Ki = Wi[--Gi], Wi[Gi] = null, qi = Wi[--Gi], Wi[Gi] = null;
		for (; e === Xi;) Xi = Ji[--Yi], Ji[Yi] = null, Qi = Ji[--Yi], Ji[Yi] = null, Zi = Ji[--Yi], Ji[Yi] = null;
	}
	function ra(e, t) {
		Ji[Yi++] = Zi, Ji[Yi++] = Qi, Ji[Yi++] = Xi, Zi = t.id, Qi = t.overflow, Xi = e;
	}
	var ia = null, z = null, B = !1, aa = null, oa = !1, sa = Error(i(519));
	function ca(e) {
		throw ma(Ui(Error(i(418, 1 < arguments.length && arguments[1] !== void 0 && arguments[1] ? "text" : "HTML", "")), e)), sa;
	}
	function la(e) {
		var t = e.stateNode, n = e.type, r = e.memoizedProps;
		switch (t[P] = e, t[Dt] = r, n) {
			case "dialog":
				Q("cancel", t), Q("close", t);
				break;
			case "iframe":
			case "object":
			case "embed":
				Q("load", t);
				break;
			case "video":
			case "audio":
				for (n = 0; n < zf.length; n++) Q(zf[n], t);
				break;
			case "source":
				Q("error", t);
				break;
			case "img":
			case "image":
			case "link":
				Q("error", t), Q("load", t);
				break;
			case "details":
				Q("toggle", t);
				break;
			case "input":
				Q("invalid", t), cn(t, r.value, r.defaultValue, r.checked, r.defaultChecked, r.type, r.name, !0);
				break;
			case "select":
				Q("invalid", t);
				break;
			case "textarea": Q("invalid", t), fn(t, r.value, r.defaultValue, r.children);
		}
		n = r.children, typeof n != "string" && typeof n != "number" && typeof n != "bigint" || t.textContent === "" + n || !0 === r.suppressHydrationWarning || ep(t.textContent, n) ? (r.popover != null && (Q("beforetoggle", t), Q("toggle", t)), r.onScroll != null && Q("scroll", t), r.onScrollEnd != null && Q("scrollend", t), r.onClick != null && (t.onclick = bn), t = !0) : t = !1, t || ca(e, !0);
	}
	function ua(e) {
		for (ia = e.return; ia;) switch (ia.tag) {
			case 5:
			case 31:
			case 13:
				oa = !1;
				return;
			case 27:
			case 3:
				oa = !0;
				return;
			default: ia = ia.return;
		}
	}
	function da(e) {
		if (e !== ia) return !1;
		if (!B) return ua(e), B = !0, !1;
		var t = e.tag, n;
		if ((n = t !== 3 && t !== 27) && ((n = t === 5) && (n = e.type, n = n === "form" || n === "button" || pp(e.type, e.memoizedProps)), n = !n), n && z && ca(e), ua(e), t === 13) {
			if (e = e.memoizedState, e = e === null ? null : e.dehydrated, !e) throw Error(i(317));
			z = dm(e);
		} else if (t === 31) {
			if (e = e.memoizedState, e = e === null ? null : e.dehydrated, !e) throw Error(i(317));
			z = dm(e);
		} else t === 27 ? (t = z, Sp(e.type) ? (e = um, um = null, z = e) : z = t) : z = ia ? lm(e.stateNode.nextSibling) : null;
		return !0;
	}
	function fa() {
		z = ia = null, B = !1;
	}
	function pa() {
		var e = aa;
		return e !== null && (fd === null ? fd = e : fd.push.apply(fd, e), aa = null), e;
	}
	function ma(e) {
		aa === null ? aa = [e] : aa.push(e);
	}
	var ha = Ae(null), ga = null, _a = null;
	function va(e, t, n) {
		E(ha, t._currentValue), t._currentValue = n;
	}
	function ya(e) {
		e._currentValue = ha.current, je(ha);
	}
	function ba(e, t, n) {
		for (; e !== null;) {
			var r = e.alternate;
			if ((e.childLanes & t) === t ? r !== null && (r.childLanes & t) !== t && (r.childLanes |= t) : (e.childLanes |= t, r !== null && (r.childLanes |= t)), e === n) break;
			e = e.return;
		}
	}
	function xa(e, t, n, r) {
		var a = e.child;
		for (a !== null && (a.return = e); a !== null;) {
			var o = a.dependencies;
			if (o !== null) {
				var s = a.child;
				o = o.firstContext;
				e: for (; o !== null;) {
					var c = o;
					o = a;
					for (var l = 0; l < t.length; l++) if (c.context === t[l]) {
						o.lanes |= n, c = o.alternate, c !== null && (c.lanes |= n), ba(o.return, n, e), r || (s = null);
						break e;
					}
					o = c.next;
				}
			} else if (a.tag === 18) {
				if (s = a.return, s === null) throw Error(i(341));
				s.lanes |= n, o = s.alternate, o !== null && (o.lanes |= n), ba(s, n, e), s = null;
			} else a.tag === 13 && a.memoizedState !== null && a.memoizedState.dehydrated === null ? (a.lanes |= n, s = a.alternate, s !== null && (s.lanes |= n), ba(a.return, n, e), s = a.child, s = s === null ? null : s.sibling) : s = a.child;
			if (s !== null) s.return = a;
			else for (s = a; s !== null;) {
				if (s === e) {
					s = null;
					break;
				}
				if (a = s.sibling, a !== null) {
					a.return = s.return, s = a;
					break;
				}
				s = s.return;
			}
			a = s;
		}
	}
	function Sa(e, t, n, r) {
		e = null;
		for (var a = t, o = !1; a !== null;) {
			if (!o) {
				if (a.flags & 524288) o = !0;
				else if (a.flags & 262144) break;
			}
			if (a.tag === 10) {
				var s = a.alternate;
				if (s === null) throw Error(i(387));
				if (s = s.memoizedProps, s !== null) {
					var c = a.type;
					Hr(a.pendingProps.value, s.value) || (e === null ? e = [c] : e.push(c));
				}
			} else if (a === Fe.current) {
				if (s = a.alternate, s === null) throw Error(i(387));
				s.memoizedState.memoizedState !== a.memoizedState.memoizedState && (e === null ? e = [sh] : e.push(sh));
			}
			a = a.return;
		}
		return e !== null && xa(t, e, n, r), t.flags |= 262144, e !== null;
	}
	function Ca(e) {
		for (e = e.firstContext; e !== null;) {
			if (!Hr(e.context._currentValue, e.memoizedValue)) return !0;
			e = e.next;
		}
		return !1;
	}
	function wa(e) {
		ga = e, _a = null, e = e.dependencies, e !== null && (e.firstContext = null);
	}
	function Ta(e) {
		return Da(ga, e);
	}
	function Ea(e, t) {
		return ga === null && wa(e), Da(e, t);
	}
	function Da(e, t) {
		var n = t._currentValue;
		if (t = {
			context: t,
			memoizedValue: n,
			next: null
		}, _a === null) {
			if (e === null) throw Error(i(308));
			_a = t, e.dependencies = {
				lanes: 0,
				firstContext: t
			}, e.flags |= 524288;
		} else _a = _a.next = t;
		return n;
	}
	var Oa = typeof AbortController < "u" ? AbortController : function() {
		var e = [], t = this.signal = {
			aborted: !1,
			addEventListener: function(t, n) {
				e.push(n);
			}
		};
		this.abort = function() {
			t.aborted = !0, e.forEach(function(e) {
				return e();
			});
		};
	}, ka = t.unstable_scheduleCallback, Aa = t.unstable_NormalPriority, ja = {
		$$typeof: de,
		Consumer: null,
		Provider: null,
		_currentValue: null,
		_currentValue2: null,
		_threadCount: 0
	};
	function Ma() {
		return {
			controller: new Oa(),
			data: /* @__PURE__ */ new Map(),
			refCount: 0
		};
	}
	function Na(e) {
		e.refCount--, e.refCount === 0 && ka(Aa, function() {
			e.controller.abort();
		});
	}
	function Pa(e, t) {
		if (e.pendingLanes & 4194048) {
			var n = e.transitionTypes;
			for (n === null && (n = e.transitionTypes = []), e = 0; e < t.length; e++) {
				var r = t[e];
				n.indexOf(r) === -1 && n.push(r);
			}
		}
	}
	var Fa = null;
	function Ia(e) {
		var t = e.transitionTypes;
		return e.transitionTypes = null, t;
	}
	var La = null, Ra = 0, za = 0, Ba = null;
	function Va(e, t) {
		if (La === null) {
			var n = La = [];
			Ra = 0, za = Pf(), Ba = {
				status: "pending",
				value: void 0,
				then: function(e) {
					n.push(e);
				}
			};
		}
		return Ra++, t.then(Ha, Ha), t;
	}
	function Ha() {
		if (--Ra === 0 && (Fa = null, La !== null)) {
			Ba !== null && (Ba.status = "fulfilled");
			var e = La;
			La = null, za = 0, Ba = null;
			for (var t = 0; t < e.length; t++) (0, e[t])();
		}
	}
	function Ua(e, t) {
		var n = [], r = {
			status: "pending",
			value: null,
			reason: null,
			then: function(e) {
				n.push(e);
			}
		};
		return e.then(function() {
			r.status = "fulfilled", r.value = t;
			for (var e = 0; e < n.length; e++) (0, n[e])(t);
		}, function(e) {
			for (r.status = "rejected", r.reason = e, e = 0; e < n.length; e++) (0, n[e])(void 0);
		}), r;
	}
	var Wa = w.S;
	w.S = function(e, t) {
		if (hd = j(), typeof t == "object" && t && typeof t.then == "function" && Va(e, t), Fa !== null) for (var n = bf; n !== null;) Pa(n, Fa), n = n.next;
		if (n = e.types, n !== null) {
			for (var r = bf; r !== null;) Pa(r, n), r = r.next;
			if (za !== 0) {
				r = Fa, r === null && (r = Fa = []);
				for (var i = 0; i < n.length; i++) {
					var a = n[i];
					r.indexOf(a) === -1 && r.push(a);
				}
			}
		}
		Wa !== null && Wa(e, t);
	};
	var Ga = Ae(null);
	function Ka() {
		var e = Ga.current;
		return e === null ? q.pooledCache : e;
	}
	function qa(e, t) {
		t === null ? E(Ga, Ga.current) : E(Ga, t.pool);
	}
	function Ja() {
		var e = Ka();
		return e === null ? null : {
			parent: ja._currentValue,
			pool: e
		};
	}
	var Ya = Error(i(460)), Xa = Error(i(474)), Za = Error(i(542)), Qa = { then: function() {} };
	function $a(e) {
		return e = e.status, e === "fulfilled" || e === "rejected";
	}
	function eo(e, t, n) {
		switch (n = e[n], n === void 0 ? e.push(t) : n !== t && (t.then(bn, bn), t = n), t.status) {
			case "fulfilled": return t.value;
			case "rejected": throw e = t.reason, io(e), e === void 0 && !("reason" in t) ? Error(i(600)) : e;
			default:
				if (typeof t.status == "string") t.then(bn, bn);
				else {
					if (e = q, e !== null && 100 < e.shellSuspendCounter) throw Error(i(482));
					e = t, e.status = "pending", e.then(function(e) {
						if (t.status === "pending") {
							var n = t;
							n.status = "fulfilled", n.value = e;
						}
					}, function(e) {
						if (t.status === "pending") {
							var n = t;
							n.status = "rejected", n.reason = e;
						}
					});
				}
				switch (t.status) {
					case "fulfilled": return t.value;
					case "rejected": throw e = t.reason, io(e), e;
				}
				throw no = t, Ya;
		}
	}
	function to(e) {
		try {
			return (0, e._init)(e._payload);
		} catch (e) {
			throw typeof e == "object" && e && typeof e.then == "function" ? (no = e, Ya) : e;
		}
	}
	var no = null;
	function ro() {
		if (no === null) throw Error(i(459));
		var e = no;
		return no = null, e;
	}
	function io(e) {
		if (e === Ya || e === Za) throw Error(i(483));
	}
	var ao = null, oo = 0;
	function so(e) {
		var t = oo;
		return oo += 1, ao === null && (ao = []), eo(ao, e, t);
	}
	function co(e, t) {
		t = t.props.ref, e.ref = t === void 0 ? null : t;
	}
	function lo(e, t) {
		throw t.$$typeof === ie ? Error(i(525)) : (e = Object.prototype.toString.call(t), Error(i(31, e === "[object Object]" ? "object with keys {" + Object.keys(t).join(", ") + "}" : e)));
	}
	function uo(e) {
		function t(t, n) {
			if (e) {
				var r = t.deletions;
				r === null ? (t.deletions = [n], t.flags |= 16) : r.push(n);
			}
		}
		function n(n, r) {
			if (!e) return null;
			for (; r !== null;) t(n, r), r = r.sibling;
			return null;
		}
		function r(e) {
			for (var t = /* @__PURE__ */ new Map(); e !== null;) e.key === null ? t.set(e.index, e) : t.set(e.key, e), e = e.sibling;
			return t;
		}
		function a(e, t) {
			return e = Fi(e, t), e.index = 0, e.sibling = null, e;
		}
		function o(t, n, r) {
			return t.index = r, e ? (r = t.alternate, r === null ? (t.flags |= 0x8000002, n) : (r = r.index, r < n ? (t.flags |= 2, n) : r)) : (t.flags |= 1048576, n);
		}
		function s(t) {
			return e && t.alternate === null && (t.flags |= 0x8000002), t;
		}
		function c(e, t, n, r) {
			return t === null || t.tag !== 6 ? (t = zi(n, e.mode, r), t.return = e, t) : (t = a(t, n), t.return = e, t);
		}
		function l(e, t, n, r) {
			var i = n.type;
			return i === se ? (e = d(e, t, n.props.children, r, n.key), co(e, n), e) : t !== null && (t.elementType === i || typeof i == "object" && i && i.$$typeof === ge && to(i) === t.type) ? (t = a(t, n.props), co(t, n), t.return = e, t) : (t = Li(n.type, n.key, n.props, null, e.mode, r), co(t, n), t.return = e, t);
		}
		function u(e, t, n, r) {
			return t === null || t.tag !== 4 || t.stateNode.containerInfo !== n.containerInfo || t.stateNode.implementation !== n.implementation ? (t = Vi(n, e.mode, r), t.return = e, t) : (t = a(t, n.children || []), t.return = e, t);
		}
		function d(e, t, n, r, i) {
			return t === null || t.tag !== 7 ? (t = Ri(n, e.mode, r, i), t.return = e, t) : (t = a(t, n), t.return = e, t);
		}
		function f(e, t, n) {
			if (typeof t == "string" && t !== "" || typeof t == "number" || typeof t == "bigint") return t = zi("" + t, e.mode, n), t.return = e, t;
			if (typeof t == "object" && t) {
				switch (t.$$typeof) {
					case ae: return n = Li(t.type, t.key, t.props, null, e.mode, n), co(n, t), n.return = e, n;
					case oe: return t = Vi(t, e.mode, n), t.return = e, t;
					case ge: return t = to(t), f(e, t, n);
				}
				if (Ee(t) || Ce(t)) return t = Ri(t, e.mode, n, null), t.return = e, t;
				if (typeof t.then == "function") return f(e, so(t), n);
				if (t.$$typeof === de) return f(e, Ea(e, t), n);
				lo(e, t);
			}
			return null;
		}
		function p(e, t, n, r) {
			var i = t === null ? null : t.key;
			if (typeof n == "string" && n !== "" || typeof n == "number" || typeof n == "bigint") return i === null ? c(e, t, "" + n, r) : null;
			if (typeof n == "object" && n) {
				switch (n.$$typeof) {
					case ae: return n.key === i ? l(e, t, n, r) : null;
					case oe: return n.key === i ? u(e, t, n, r) : null;
					case ge: return n = to(n), p(e, t, n, r);
				}
				if (Ee(n) || Ce(n)) return i === null ? d(e, t, n, r, null) : null;
				if (typeof n.then == "function") return p(e, t, so(n), r);
				if (n.$$typeof === de) return p(e, t, Ea(e, n), r);
				lo(e, n);
			}
			return null;
		}
		function m(e, t, n, r, i) {
			if (typeof r == "string" && r !== "" || typeof r == "number" || typeof r == "bigint") return e = e.get(n) || null, c(t, e, "" + r, i);
			if (typeof r == "object" && r) {
				switch (r.$$typeof) {
					case ae: return e = e.get(r.key === null ? n : r.key) || null, l(t, e, r, i);
					case oe: return e = e.get(r.key === null ? n : r.key) || null, u(t, e, r, i);
					case ge: return r = to(r), m(e, t, n, r, i);
				}
				if (Ee(r) || Ce(r)) return e = e.get(n) || null, d(t, e, r, i, null);
				if (typeof r.then == "function") return m(e, t, n, so(r), i);
				if (r.$$typeof === de) return m(e, t, n, Ea(t, r), i);
				lo(t, r);
			}
			return null;
		}
		function h(i, a, s, c) {
			for (var l = null, u = null, d = a, h = a = 0, g = null; d !== null && h < s.length; h++) {
				d.index > h ? (g = d, d = null) : g = d.sibling;
				var _ = p(i, d, s[h], c);
				if (_ === null) {
					d === null && (d = g);
					break;
				}
				e && d && _.alternate === null && t(i, d), a = o(_, a, h), u === null ? l = _ : u.sibling = _, u = _, d = g;
			}
			if (h === s.length) return n(i, d), B && $i(i, h), l;
			if (d === null) {
				for (; h < s.length; h++) d = f(i, s[h], c), d !== null && (a = o(d, a, h), u === null ? l = d : u.sibling = d, u = d);
				return B && $i(i, h), l;
			}
			for (d = r(d); h < s.length; h++) g = m(d, i, h, s[h], c), g !== null && (e && (_ = g.alternate, _ !== null && d.delete(_.key === null ? h : _.key)), a = o(g, a, h), u === null ? l = g : u.sibling = g, u = g);
			return e && d.forEach(function(e) {
				return t(i, e);
			}), B && $i(i, h), l;
		}
		function g(a, s, c, l) {
			if (c == null) throw Error(i(151));
			for (var u = null, d = null, h = s, g = s = 0, _ = null, v = c.next(); h !== null && !v.done; g++, v = c.next()) {
				h.index > g ? (_ = h, h = null) : _ = h.sibling;
				var y = p(a, h, v.value, l);
				if (y === null) {
					h === null && (h = _);
					break;
				}
				e && h && y.alternate === null && t(a, h), s = o(y, s, g), d === null ? u = y : d.sibling = y, d = y, h = _;
			}
			if (v.done) return n(a, h), B && $i(a, g), u;
			if (h === null) {
				for (; !v.done; g++, v = c.next()) v = f(a, v.value, l), v !== null && (s = o(v, s, g), d === null ? u = v : d.sibling = v, d = v);
				return B && $i(a, g), u;
			}
			for (h = r(h); !v.done; g++, v = c.next()) v = m(h, a, g, v.value, l), v !== null && (e && (_ = v.alternate, _ !== null && h.delete(_.key === null ? g : _.key)), s = o(v, s, g), d === null ? u = v : d.sibling = v, d = v);
			return e && h.forEach(function(e) {
				return t(a, e);
			}), B && $i(a, g), u;
		}
		function _(e, r, o, c) {
			if (typeof o == "object" && o && o.type === se && o.key === null && o.props.ref === void 0 && (o = o.props.children), typeof o == "object" && o) {
				switch (o.$$typeof) {
					case ae:
						e: {
							for (var l = o.key; r !== null;) {
								if (r.key === l) {
									if (l = o.type, l === se) {
										if (r.tag === 7) {
											n(e, r.sibling), c = a(r, o.props.children), co(c, o), c.return = e, e = c;
											break e;
										}
									} else if (r.elementType === l || typeof l == "object" && l && l.$$typeof === ge && to(l) === r.type) {
										n(e, r.sibling), c = a(r, o.props), co(c, o), c.return = e, e = c;
										break e;
									}
									n(e, r);
									break;
								}
								t(e, r), r = r.sibling;
							}
							o.type === se ? (c = Ri(o.props.children, e.mode, c, o.key), co(c, o), c.return = e, e = c) : (c = Li(o.type, o.key, o.props, null, e.mode, c), co(c, o), c.return = e, e = c);
						}
						return s(e);
					case oe:
						e: {
							for (l = o.key; r !== null;) {
								if (r.key === l) {
									if (r.tag === 4 && r.stateNode.containerInfo === o.containerInfo && r.stateNode.implementation === o.implementation) {
										n(e, r.sibling), c = a(r, o.children || []), c.return = e, e = c;
										break e;
									}
									n(e, r);
									break;
								}
								t(e, r), r = r.sibling;
							}
							c = Vi(o, e.mode, c), c.return = e, e = c;
						}
						return s(e);
					case ge: return o = to(o), _(e, r, o, c);
				}
				if (Ee(o)) return h(e, r, o, c);
				if (Ce(o)) {
					if (l = Ce(o), typeof l != "function") throw Error(i(150));
					return o = l.call(o), g(e, r, o, c);
				}
				if (typeof o.then == "function") return _(e, r, so(o), c);
				if (o.$$typeof === de) return _(e, r, Ea(e, o), c);
				lo(e, o);
			}
			return typeof o == "string" && o !== "" || typeof o == "number" || typeof o == "bigint" ? (o = "" + o, r !== null && r.tag === 6 ? (n(e, r.sibling), c = a(r, o), c.return = e, e = c) : (n(e, r), c = zi(o, e.mode, c), c.return = e, e = c), s(e)) : n(e, r);
		}
		return function(e, t, n, r) {
			try {
				oo = 0;
				var i = _(e, t, n, r);
				return ao = null, i;
			} catch (t) {
				if (t === Ya || t === Za) throw t;
				var a = Ni(29, t, null, e.mode);
				return a.lanes = r, a.return = e, a;
			}
		};
	}
	var fo = uo(!0), po = uo(!1), mo = !1;
	function ho(e) {
		e.updateQueue = {
			baseState: e.memoizedState,
			firstBaseUpdate: null,
			lastBaseUpdate: null,
			shared: {
				pending: null,
				lanes: 0,
				hiddenCallbacks: null
			},
			callbacks: null
		};
	}
	function go(e, t) {
		e = e.updateQueue, t.updateQueue === e && (t.updateQueue = {
			baseState: e.baseState,
			firstBaseUpdate: e.firstBaseUpdate,
			lastBaseUpdate: e.lastBaseUpdate,
			shared: e.shared,
			callbacks: null
		});
	}
	function _o(e) {
		return {
			lane: e,
			tag: 0,
			payload: null,
			callback: null,
			next: null
		};
	}
	function vo(e, t, n) {
		var r = e.updateQueue;
		if (r === null) return null;
		if (r = r.shared, K & 2) {
			var i = r.pending;
			return i === null ? t.next = t : (t.next = i.next, i.next = t), r.pending = t, t = Ai(e), ki(e, null, n), t;
		}
		return Ei(e, r, t, n), Ai(e);
	}
	function yo(e, t, n) {
		if (t = t.updateQueue, t !== null && (t = t.shared, n & 4194048)) {
			var r = t.lanes;
			r &= e.pendingLanes, n |= r, t.lanes = n, bt(e, n);
		}
	}
	function bo(e, t) {
		var n = e.updateQueue, r = e.alternate;
		if (r !== null && (r = r.updateQueue, n === r)) {
			var i = null, a = null;
			if (n = n.firstBaseUpdate, n !== null) {
				do {
					var o = {
						lane: n.lane,
						tag: n.tag,
						payload: n.payload,
						callback: null,
						next: null
					};
					a === null ? i = a = o : a = a.next = o, n = n.next;
				} while (n !== null);
				a === null ? i = a = t : a = a.next = t;
			} else i = a = t;
			n = {
				baseState: r.baseState,
				firstBaseUpdate: i,
				lastBaseUpdate: a,
				shared: r.shared,
				callbacks: r.callbacks
			}, e.updateQueue = n;
		} else e = n.lastBaseUpdate, e === null ? n.firstBaseUpdate = t : e.next = t, n.lastBaseUpdate = t;
	}
	var xo = !1;
	function So() {
		if (xo) {
			var e = Ba;
			if (e !== null) throw e;
		}
	}
	function Co(e, t, n, r) {
		xo = !1;
		var i = e.updateQueue;
		mo = !1;
		var a = i.firstBaseUpdate, o = i.lastBaseUpdate, s = i.shared.pending;
		if (s !== null) {
			i.shared.pending = null;
			var c = s, l = c.next;
			c.next = null, o === null ? a = l : o.next = l, o = c;
			var u = e.alternate;
			u !== null && (u = u.updateQueue, s = u.lastBaseUpdate, s !== o && (s === null ? u.firstBaseUpdate = l : s.next = l, u.lastBaseUpdate = c));
		}
		if (a !== null) {
			var d = i.baseState;
			o = 0, u = l = c = null, s = a;
			do {
				var f = s.lane & -536870913, p = f !== s.lane;
				if (p ? (Y & f) === f : (r & f) === f) {
					f !== 0 && f === za && (xo = !0), u !== null && (u = u.next = {
						lane: 0,
						tag: s.tag,
						payload: s.payload,
						callback: null,
						next: null
					});
					e: {
						var m = e, h = s;
						f = t;
						var g = n;
						switch (h.tag) {
							case 1:
								if (m = h.payload, typeof m == "function") {
									d = m.call(g, d, f);
									break e;
								}
								d = m;
								break e;
							case 3: m.flags = m.flags & -65537 | 128;
							case 0:
								if (m = h.payload, f = typeof m == "function" ? m.call(g, d, f) : m, f == null) break e;
								d = C({}, d, f);
								break e;
							case 2: mo = !0;
						}
					}
					f = s.callback, f !== null && (e.flags |= 64, p && (e.flags |= 8192), p = i.callbacks, p === null ? i.callbacks = [f] : p.push(f));
				} else p = {
					lane: f,
					tag: s.tag,
					payload: s.payload,
					callback: s.callback,
					next: null
				}, u === null ? (l = u = p, c = d) : u = u.next = p, o |= f;
				if (s = s.next, s === null) {
					if (s = i.shared.pending, s === null) break;
					p = s, s = p.next, p.next = null, i.lastBaseUpdate = p, i.shared.pending = null;
				}
			} while (1);
			u === null && (c = d), i.baseState = c, i.firstBaseUpdate = l, i.lastBaseUpdate = u, a === null && (i.shared.lanes = 0), od |= o, e.lanes = o, e.memoizedState = d;
		}
	}
	function wo(e, t) {
		if (typeof e != "function") throw Error(i(191, e));
		e.call(t);
	}
	function To(e, t) {
		var n = e.callbacks;
		if (n !== null) for (e.callbacks = null, e = 0; e < n.length; e++) wo(n[e], t);
	}
	var Eo = Ae(null), Do = Ae(0);
	function Oo(e, t) {
		e = id, E(Do, e), E(Eo, t), id = e | t.baseLanes;
	}
	function ko() {
		E(Do, id), E(Eo, Eo.current);
	}
	function Ao() {
		id = Do.current, je(Eo), je(Do);
	}
	var jo = Ae(null), Mo = null;
	function No(e) {
		var t = e.alternate;
		E(Ro, Ro.current & 1), E(jo, e), Mo === null && (t === null || Eo.current !== null || t.memoizedState !== null) && (Mo = e);
	}
	function Po(e) {
		E(Ro, Ro.current), E(jo, e), Mo === null && (Mo = e);
	}
	function Fo(e) {
		e.tag === 22 ? (E(Ro, Ro.current), E(jo, e), Mo === null && (Mo = e)) : Io();
	}
	function Io() {
		E(Ro, Ro.current), E(jo, jo.current);
	}
	function Lo(e) {
		je(jo), Mo === e && (Mo = null), je(Ro);
	}
	var Ro = Ae(0);
	function zo(e, t) {
		E(jo, jo.current), E(Ro, t);
	}
	function Bo(e) {
		je(Ro), je(jo), Mo === e && (Mo = null);
	}
	function Vo(e) {
		for (var t = e; t !== null;) {
			if (t.tag === 13) {
				var n = t.memoizedState;
				if (n !== null && (n = n.dehydrated, n === null || om(n) || sm(n))) return t;
			} else if (t.tag === 19 && t.memoizedProps.revealOrder !== "independent") {
				if (t.flags & 128) return t;
			} else if (t.child !== null) {
				t.child.return = t, t = t.child;
				continue;
			}
			if (t === e) break;
			for (; t.sibling === null;) {
				if (t.return === null || t.return === e) return null;
				t = t.return;
			}
			t.sibling.return = t.return, t = t.sibling;
		}
		return null;
	}
	var Ho = 0, V = null, H = null, Uo = null, Wo = !1, Go = !1, Ko = !1, qo = 0, Jo = 0, Yo = null, Xo = 0;
	function Zo() {
		throw Error(i(321));
	}
	function Qo(e, t) {
		if (t === null) return !1;
		for (var n = 0; n < t.length && n < e.length; n++) if (!Hr(e[n], t[n])) return !1;
		return !0;
	}
	function $o(e, t, n, r, i, a) {
		return Ho = a, V = t, t.memoizedState = null, t.updateQueue = null, t.lanes = 0, w.H = e === null || e.memoizedState === null ? gc : _c, Ko = !1, a = n(r, i), Ko = !1, Go && (a = ts(t, n, r, i)), es(e), a;
	}
	function es(e) {
		w.H = hc;
		var t = H !== null && H.next !== null;
		if (Ho = 0, Uo = H = V = null, Wo = !1, Jo = 0, Yo = null, t) throw Error(i(300));
		e === null || Pc || (e = e.dependencies, e !== null && Ca(e) && (Pc = !0));
	}
	function ts(e, t, n, r) {
		V = e;
		var a = 0;
		do {
			if (Go && (Yo = null), Jo = 0, Go = !1, 25 <= a) throw Error(i(301));
			if (a += 1, Uo = H = null, e.updateQueue != null) {
				var o = e.updateQueue;
				o.lastEffect = null, o.events = null, o.stores = null, o.memoCache != null && (o.memoCache.index = 0);
			}
			w.H = vc, o = t(n, r);
		} while (Go);
		return o;
	}
	function ns() {
		var e = w.H, t = e.useState()[0];
		return t = typeof t.then == "function" ? ls(t) : t, e = e.useState()[0], (H === null ? null : H.memoizedState) !== e && (V.flags |= 1024), t;
	}
	function rs() {
		var e = qo !== 0;
		return qo = 0, e;
	}
	function is(e, t, n) {
		t.updateQueue = e.updateQueue, t.flags &= -2053, e.lanes &= ~n;
	}
	function as(e) {
		if (Wo) {
			for (e = e.memoizedState; e !== null;) {
				var t = e.queue;
				t !== null && (t.pending = null), e = e.next;
			}
			Wo = !1;
		}
		Ho = 0, Uo = H = V = null, Go = !1, Jo = qo = 0, Yo = null;
	}
	function os() {
		var e = {
			memoizedState: null,
			baseState: null,
			baseQueue: null,
			queue: null,
			next: null
		};
		return Uo === null ? V.memoizedState = Uo = e : Uo = Uo.next = e, Uo;
	}
	function ss() {
		if (H === null) {
			var e = V.alternate;
			e = e === null ? null : e.memoizedState;
		} else e = H.next;
		var t = Uo === null ? V.memoizedState : Uo.next;
		if (t !== null) Uo = t, H = e;
		else {
			if (e === null) throw V.alternate === null ? Error(i(467)) : Error(i(310));
			H = e, e = {
				memoizedState: H.memoizedState,
				baseState: H.baseState,
				baseQueue: H.baseQueue,
				queue: H.queue,
				next: null
			}, Uo === null ? V.memoizedState = Uo = e : Uo = Uo.next = e;
		}
		return Uo;
	}
	function cs() {
		return {
			lastEffect: null,
			events: null,
			stores: null,
			memoCache: null
		};
	}
	function ls(e) {
		var t = Jo;
		return Jo += 1, Yo === null && (Yo = []), e = eo(Yo, e, t), t = V, (Uo === null ? t.memoizedState : Uo.next) === null && (t = t.alternate, w.H = t === null || t.memoizedState === null ? gc : _c), e;
	}
	function us(e) {
		if (typeof e == "object" && e) {
			if (typeof e.then == "function") return ls(e);
			if (e.$$typeof === xe) return;
			if (e.$$typeof === de) return Ta(e);
		}
		throw Error(i(438, String(e)));
	}
	function ds(e) {
		var t = null, n = V.updateQueue;
		if (n !== null && (t = n.memoCache), t == null) {
			var r = V.alternate;
			r !== null && (r = r.updateQueue, r !== null && (r = r.memoCache, r != null && (t = {
				data: r.data.map(function(e) {
					return e.slice();
				}),
				index: 0
			})));
		}
		if (t ??= {
			data: [],
			index: 0
		}, n === null && (n = cs(), V.updateQueue = n), n.memoCache = t, n = t.data[t.index], n === void 0) for (n = t.data[t.index] = Array(e), r = 0; r < e; r++) n[r] = ye;
		return t.index++, n;
	}
	function fs(e, t) {
		return typeof t == "function" ? t(e) : t;
	}
	function ps(e) {
		return ms(ss(), H, e);
	}
	function ms(e, t, n) {
		var r = e.queue;
		if (r === null) throw Error(i(311));
		r.lastRenderedReducer = n;
		var a = e.baseQueue, o = r.pending;
		if (o !== null) {
			if (a !== null) {
				var s = a.next;
				a.next = o.next, o.next = s;
			}
			t.baseQueue = a = o, r.pending = null;
		}
		if (o = e.baseState, a === null) e.memoizedState = o;
		else {
			t = a.next;
			var c = s = null, l = null, u = t, d = !1;
			do {
				var f = u.lane & -536870913;
				if (f === u.lane ? (Ho & f) === f : (Y & f) === f) {
					var p = u.revertLane;
					if (p === 0) l !== null && (l = l.next = {
						lane: 0,
						revertLane: 0,
						gesture: null,
						action: u.action,
						hasEagerState: u.hasEagerState,
						eagerState: u.eagerState,
						next: null
					}), f === za && (d = !0);
					else if ((Ho & p) === p) {
						u = u.next, p === za && (d = !0);
						continue;
					} else f = {
						lane: 0,
						revertLane: u.revertLane,
						gesture: null,
						action: u.action,
						hasEagerState: u.hasEagerState,
						eagerState: u.eagerState,
						next: null
					}, l === null ? (c = l = f, s = o) : l = l.next = f, V.lanes |= p, od |= p;
					f = u.action, Ko && n(o, f), o = u.hasEagerState ? u.eagerState : n(o, f);
				} else p = {
					lane: f,
					revertLane: u.revertLane,
					gesture: u.gesture,
					action: u.action,
					hasEagerState: u.hasEagerState,
					eagerState: u.eagerState,
					next: null
				}, l === null ? (c = l = p, s = o) : l = l.next = p, V.lanes |= f, od |= f;
				u = u.next;
			} while (u !== null && u !== t);
			if (l === null ? s = o : l.next = c, !Hr(o, e.memoizedState) && (Pc = !0, d && (n = Ba, n !== null))) throw n;
			e.memoizedState = o, e.baseState = s, e.baseQueue = l, r.lastRenderedState = o;
		}
		return a === null && (r.lanes = 0), [e.memoizedState, r.dispatch];
	}
	function hs(e) {
		var t = ss(), n = t.queue;
		if (n === null) throw Error(i(311));
		n.lastRenderedReducer = e;
		var r = n.dispatch, a = n.pending, o = t.memoizedState;
		if (a !== null) {
			n.pending = null;
			var s = a = a.next;
			do
				o = e(o, s.action), s = s.next;
			while (s !== a);
			Hr(o, t.memoizedState) || (Pc = !0), t.memoizedState = o, t.baseQueue === null && (t.baseState = o), n.lastRenderedState = o;
		}
		return [o, r];
	}
	function gs(e, t, n) {
		var r = V, a = ss(), o = B;
		if (o) {
			if (n === void 0) throw Error(i(407));
			n = n();
		} else n = t();
		var s = !Hr((H || a).memoizedState, n);
		if (s && (a.memoizedState = n, Pc = !0), a = a.queue, Vs(ys.bind(null, r, a, e), [e]), e = a.getSnapshot !== t || s || Uo !== null && !!(Uo.memoizedState.tag & 1), Is(e ? 9 : 8, { destroy: void 0 }, vs.bind(null, r, a, n, t), null), e) {
			if (r.flags |= 2048, q === null) throw Error(i(349));
			o || Ho & 127 || _s(r, t, n);
		}
		return n;
	}
	function _s(e, t, n) {
		e.flags |= 16384, e = {
			getSnapshot: t,
			value: n
		}, t = V.updateQueue, t === null ? (t = cs(), V.updateQueue = t, t.stores = [e]) : (n = t.stores, n === null ? t.stores = [e] : n.push(e));
	}
	function vs(e, t, n, r) {
		t.value = n, t.getSnapshot = r, bs(t) && xs(e);
	}
	function ys(e, t, n) {
		return n(function() {
			bs(t) && xs(e);
		});
	}
	function bs(e) {
		var t = e.getSnapshot;
		e = e.value;
		try {
			var n = t();
			return !Hr(e, n);
		} catch {
			return !0;
		}
	}
	function xs(e) {
		var t = Oi(e, 2);
		t !== null && Pd(t, e, 2);
	}
	function Ss(e) {
		var t = os();
		if (typeof e == "function") {
			var n = e;
			if (e = n(), Ko) {
				nt(!0);
				try {
					n();
				} finally {
					nt(!1);
				}
			}
		}
		return t.memoizedState = t.baseState = e, t.queue = {
			pending: null,
			lanes: 0,
			dispatch: null,
			lastRenderedReducer: fs,
			lastRenderedState: e
		}, t;
	}
	function Cs(e, t, n, r) {
		return e.baseState = n, ms(e, H, typeof r == "function" ? r : fs);
	}
	function ws(e, t, n, r, a) {
		if (fc(e)) throw Error(i(485));
		if (e = t.action, e !== null) {
			var o = {
				payload: a,
				action: e,
				next: null,
				isTransition: !0,
				status: "pending",
				value: null,
				reason: null,
				listeners: [],
				then: function(e) {
					o.listeners.push(e);
				}
			};
			w.T === null ? o.isTransition = !1 : n(!0), r(o), n = t.pending, n === null ? (o.next = t.pending = o, Ts(t, o)) : (o.next = n.next, t.pending = n.next = o);
		}
	}
	function Ts(e, t) {
		var n = t.action, r = t.payload, i = e.state;
		if (t.isTransition) {
			var a = w.T, o = {};
			o.types = a === null ? null : a.types, w.T = o;
			try {
				var s = n(i, r), c = w.S;
				c !== null && c(o, s), Es(e, t, s);
			} catch (n) {
				Os(e, t, n);
			} finally {
				a !== null && o.types !== null && (a.types = o.types), w.T = a;
			}
		} else try {
			a = n(i, r), Es(e, t, a);
		} catch (n) {
			Os(e, t, n);
		}
	}
	function Es(e, t, n) {
		typeof n == "object" && n && typeof n.then == "function" ? n.then(function(n) {
			Ds(e, t, n);
		}, function(n) {
			return Os(e, t, n);
		}) : Ds(e, t, n);
	}
	function Ds(e, t, n) {
		t.status = "fulfilled", t.value = n, ks(t), e.state = n, t = e.pending, t !== null && (n = t.next, n === t ? e.pending = null : (n = n.next, t.next = n, Ts(e, n)));
	}
	function Os(e, t, n) {
		var r = e.pending;
		if (e.pending = null, r !== null) {
			r = r.next;
			do
				t.status = "rejected", t.reason = n, ks(t), t = t.next;
			while (t !== r);
		}
		e.action = null;
	}
	function ks(e) {
		e = e.listeners;
		for (var t = 0; t < e.length; t++) (0, e[t])();
	}
	function As(e, t) {
		return t;
	}
	function js(e, t) {
		if (B) {
			var n = q.formState;
			if (n !== null) {
				e: {
					var r = V;
					if (B) {
						if (z) {
							t: {
								for (var i = z, a = oa; i.nodeType !== 8;) if (!a || (i = lm(i.nextSibling), i === null)) {
									i = null;
									break t;
								}
								a = i.data, i = a === "F!" || a === "F" ? i : null;
							}
							if (i) {
								z = lm(i.nextSibling), r = i.data === "F!";
								break e;
							}
						}
						ca(r);
					}
					r = !1;
				}
				r && (t = n[0]);
			}
		}
		return n = os(), n.memoizedState = n.baseState = t, r = {
			pending: null,
			lanes: 0,
			dispatch: null,
			lastRenderedReducer: As,
			lastRenderedState: t
		}, n.queue = r, n = lc.bind(null, V, r), r.dispatch = n, r = Ss(!1), a = dc.bind(null, V, !1, r.queue), r = os(), i = {
			state: t,
			dispatch: null,
			action: e,
			pending: null
		}, r.queue = i, n = ws.bind(null, V, i, a, n), i.dispatch = n, r.memoizedState = e, [
			t,
			n,
			!1
		];
	}
	function Ms(e) {
		return Ns(ss(), H, e);
	}
	function Ns(e, t, n) {
		if (t = ms(e, t, As)[0], e = ps(fs)[0], typeof t == "object" && t && typeof t.then == "function") try {
			var r = ls(t);
		} catch (e) {
			throw e === Ya ? Za : e;
		}
		else r = t;
		t = ss();
		var i = t.queue, a = i.dispatch;
		return n !== t.memoizedState && (V.flags |= 2048, Is(9, { destroy: void 0 }, Ps.bind(null, i, n), null)), [
			r,
			a,
			e
		];
	}
	function Ps(e, t) {
		e.action = t;
	}
	function Fs(e) {
		var t = ss(), n = H;
		if (n !== null) return Ns(t, n, e);
		ss(), t = t.memoizedState, n = ss();
		var r = n.queue.dispatch;
		return n.memoizedState = e, [
			t,
			r,
			!1
		];
	}
	function Is(e, t, n, r) {
		return e = {
			tag: e,
			create: n,
			deps: r,
			inst: t,
			next: null
		}, t = V.updateQueue, t === null && (t = cs(), V.updateQueue = t), n = t.lastEffect, n === null ? t.lastEffect = e.next = e : (r = n.next, n.next = e, e.next = r, t.lastEffect = e), e;
	}
	function Ls() {
		return ss().memoizedState;
	}
	function Rs(e, t, n, r) {
		var i = os();
		V.flags |= e, i.memoizedState = Is(1 | t, { destroy: void 0 }, n, r === void 0 ? null : r);
	}
	function zs(e, t, n, r) {
		var i = ss();
		r = r === void 0 ? null : r;
		var a = i.memoizedState.inst;
		H !== null && r !== null && Qo(r, H.memoizedState.deps) ? i.memoizedState = Is(t, a, n, r) : (V.flags |= e, i.memoizedState = Is(1 | t, a, n, r));
	}
	function Bs(e, t) {
		Rs(8390656, 8, e, t);
	}
	function Vs(e, t) {
		zs(2048, 8, e, t);
	}
	function Hs(e) {
		V.flags |= 4;
		var t = V.updateQueue;
		if (t === null) t = cs(), V.updateQueue = t, t.events = [e];
		else {
			var n = t.events;
			n === null ? t.events = [e] : n.push(e);
		}
	}
	function Us(e) {
		var t = ss().memoizedState;
		return Hs({
			ref: t,
			nextImpl: e
		}), function() {
			if (K & 2) throw Error(i(440));
			return t.impl.apply(void 0, arguments);
		};
	}
	function Ws(e, t) {
		return zs(4, 2, e, t);
	}
	function Gs(e, t) {
		return zs(4, 4, e, t);
	}
	function Ks(e, t) {
		if (typeof t == "function") {
			e = e();
			var n = t(e);
			return function() {
				typeof n == "function" ? n() : t(null);
			};
		}
		if (t != null) return e = e(), t.current = e, function() {
			t.current = null;
		};
	}
	function qs(e, t, n) {
		n = n == null ? null : n.concat([e]), zs(4, 4, Ks.bind(null, t, e), n);
	}
	function Js() {}
	function Ys(e, t) {
		var n = ss();
		t = t === void 0 ? null : t;
		var r = n.memoizedState;
		return t !== null && Qo(t, r[1]) ? r[0] : (n.memoizedState = [e, t], e);
	}
	function Xs(e, t) {
		var n = ss();
		t = t === void 0 ? null : t;
		var r = n.memoizedState;
		if (t !== null && Qo(t, r[1])) return r[0];
		if (r = e(), Ko) {
			nt(!0);
			try {
				e();
			} finally {
				nt(!1);
			}
		}
		return n.memoizedState = [r, t], r;
	}
	function Zs(e, t, n) {
		return n === void 0 || Ho & 0x40000000 && !(Y & 261930) ? e.memoizedState = t : (e.memoizedState = n, e = Md(), V.lanes |= e, od |= e, n);
	}
	function Qs(e, t, n, r) {
		return Hr(n, t) ? n : Eo.current === null ? !(Ho & 106) || Ho & 0x40000000 && !(Y & 261930) ? (Pc = !0, e.memoizedState = n) : (e = Md(), V.lanes |= e, od |= e, t) : (e = Zs(e, n, r), Hr(e, t) || (Pc = !0), e);
	}
	function $s(e, t, n, r, i) {
		var a = T.p;
		T.p = a !== 0 && 8 > a ? a : 8;
		var o = w.T, s = {};
		s.types = o === null ? null : o.types, w.T = s, dc(e, !1, t, n);
		try {
			var c = i(), l = w.S;
			l !== null && l(s, c), typeof c == "object" && c && typeof c.then == "function" ? uc(e, t, Ua(c, r), jd(e)) : uc(e, t, r, jd(e));
		} catch (n) {
			uc(e, t, {
				then: function() {},
				status: "rejected",
				reason: n
			}, jd());
		} finally {
			T.p = a, o !== null && s.types !== null && (o.types = s.types), w.T = o;
		}
	}
	function ec() {}
	function tc(e, t, n, r) {
		if (e.tag !== 5) throw Error(i(476));
		$s(e, nc(e).queue, t, De, n === null ? ec : function() {
			return rc(e), n(r);
		});
	}
	function nc(e) {
		var t = e.memoizedState;
		if (t !== null) return t;
		t = {
			memoizedState: De,
			baseState: De,
			baseQueue: null,
			queue: {
				pending: null,
				lanes: 0,
				dispatch: null,
				lastRenderedReducer: fs,
				lastRenderedState: De
			},
			next: null
		};
		var n = {};
		return t.next = {
			memoizedState: n,
			baseState: n,
			baseQueue: null,
			queue: {
				pending: null,
				lanes: 0,
				dispatch: null,
				lastRenderedReducer: fs,
				lastRenderedState: n
			},
			next: null
		}, e.memoizedState = t, e = e.alternate, e !== null && (e.memoizedState = t), t;
	}
	function rc(e) {
		var t = nc(e);
		t.next === null && (t = e.alternate.memoizedState), uc(e, t.next.queue, {}, jd());
	}
	function ic() {
		return Ta(sh);
	}
	function ac() {
		return ss().memoizedState;
	}
	function oc() {
		return ss().memoizedState;
	}
	function sc(e) {
		for (var t = e.return; t !== null;) {
			switch (t.tag) {
				case 24:
				case 3:
					var n = jd();
					e = _o(n);
					var r = vo(t, e, n);
					r !== null && (Pd(r, t, n), yo(r, t, n)), t = { cache: Ma() }, e.payload = t;
					return;
			}
			t = t.return;
		}
	}
	function cc(e, t, n) {
		var r = jd();
		n = {
			lane: r,
			revertLane: 0,
			gesture: null,
			action: n,
			hasEagerState: !1,
			eagerState: null,
			next: null
		}, fc(e) ? pc(t, n) : (n = Di(e, t, n, r), n !== null && (Pd(n, e, r), mc(n, t, r)));
	}
	function lc(e, t, n) {
		uc(e, t, n, jd());
	}
	function uc(e, t, n, r) {
		var i = {
			lane: r,
			revertLane: 0,
			gesture: null,
			action: n,
			hasEagerState: !1,
			eagerState: null,
			next: null
		};
		if (fc(e)) pc(t, i);
		else {
			var a = e.alternate;
			if (e.lanes === 0 && (a === null || a.lanes === 0) && (a = t.lastRenderedReducer, a !== null)) try {
				var o = t.lastRenderedState, s = a(o, n);
				if (i.hasEagerState = !0, i.eagerState = s, Hr(s, o)) return Ei(e, t, i, 0), q === null && Ti(), !1;
			} catch {}
			if (n = Di(e, t, i, r), n !== null) return Pd(n, e, r), mc(n, t, r), !0;
		}
		return !1;
	}
	function dc(e, t, n, r) {
		if (r = {
			lane: 2,
			revertLane: Pf(),
			gesture: null,
			action: r,
			hasEagerState: !1,
			eagerState: null,
			next: null
		}, fc(e)) {
			if (t) throw Error(i(479));
		} else t = Di(e, n, r, 2), t !== null && Pd(t, e, 2);
	}
	function fc(e) {
		var t = e.alternate;
		return e === V || t !== null && t === V;
	}
	function pc(e, t) {
		Go = Wo = !0;
		var n = e.pending;
		n === null ? t.next = t : (t.next = n.next, n.next = t), e.pending = t;
	}
	function mc(e, t, n) {
		if (n & 4194048) {
			var r = t.lanes;
			r &= e.pendingLanes, n |= r, t.lanes = n, bt(e, n);
		}
	}
	var hc = {
		readContext: Ta,
		use: us,
		useCallback: Zo,
		useContext: Zo,
		useEffect: Zo,
		useImperativeHandle: Zo,
		useLayoutEffect: Zo,
		useInsertionEffect: Zo,
		useMemo: Zo,
		useReducer: Zo,
		useRef: Zo,
		useState: Zo,
		useDebugValue: Zo,
		useDeferredValue: Zo,
		useTransition: Zo,
		useSyncExternalStore: Zo,
		useId: Zo,
		useHostTransitionStatus: Zo,
		useFormState: Zo,
		useActionState: Zo,
		useOptimistic: Zo,
		useMemoCache: Zo,
		useCacheRefresh: Zo,
		useEffectEvent: Zo
	}, gc = {
		readContext: Ta,
		use: us,
		useCallback: function(e, t) {
			return os().memoizedState = [e, t === void 0 ? null : t], e;
		},
		useContext: Ta,
		useEffect: Bs,
		useImperativeHandle: function(e, t, n) {
			n = n == null ? null : n.concat([e]), Rs(4194308, 4, Ks.bind(null, t, e), n);
		},
		useLayoutEffect: function(e, t) {
			return Rs(4194308, 4, e, t);
		},
		useInsertionEffect: function(e, t) {
			Rs(4, 2, e, t);
		},
		useMemo: function(e, t) {
			var n = os();
			t = t === void 0 ? null : t;
			var r = e();
			if (Ko) {
				nt(!0);
				try {
					e();
				} finally {
					nt(!1);
				}
			}
			return n.memoizedState = [r, t], r;
		},
		useReducer: function(e, t, n) {
			var r = os();
			if (n !== void 0) {
				var i = n(t);
				if (Ko) {
					nt(!0);
					try {
						n(t);
					} finally {
						nt(!1);
					}
				}
			} else i = t;
			return r.memoizedState = r.baseState = i, e = {
				pending: null,
				lanes: 0,
				dispatch: null,
				lastRenderedReducer: e,
				lastRenderedState: i
			}, r.queue = e, e = e.dispatch = cc.bind(null, V, e), [r.memoizedState, e];
		},
		useRef: function(e) {
			var t = os();
			return e = { current: e }, t.memoizedState = e;
		},
		useState: function(e) {
			e = Ss(e);
			var t = e.queue, n = lc.bind(null, V, t);
			return t.dispatch = n, [e.memoizedState, n];
		},
		useDebugValue: Js,
		useDeferredValue: function(e, t) {
			return Zs(os(), e, t);
		},
		useTransition: function() {
			var e = Ss(!1);
			return e = $s.bind(null, V, e.queue, !0, !1), os().memoizedState = e, [!1, e];
		},
		useSyncExternalStore: function(e, t, n) {
			var r = V, a = os();
			if (B) {
				if (n === void 0) throw Error(i(407));
				n = n();
			} else {
				if (n = t(), q === null) throw Error(i(349));
				Y & 127 || _s(r, t, n);
			}
			a.memoizedState = n;
			var o = {
				value: n,
				getSnapshot: t
			};
			return a.queue = o, Bs(ys.bind(null, r, o, e), [e]), r.flags |= 2048, Is(9, { destroy: void 0 }, vs.bind(null, r, o, n, t), null), n;
		},
		useId: function() {
			var e = os(), t = q.identifierPrefix;
			if (B) {
				var n = Qi, r = Zi;
				n = (r & ~(1 << 32 - rt(r) - 1)).toString(32) + n, t = "_" + t + "R_" + n, n = qo++, 0 < n && (t += "H" + n.toString(32)), t += "_";
			} else n = Xo++, t = "_" + t + "r_" + n.toString(32) + "_";
			return e.memoizedState = t;
		},
		useHostTransitionStatus: ic,
		useFormState: js,
		useActionState: js,
		useOptimistic: function(e) {
			var t = os();
			t.memoizedState = t.baseState = e;
			var n = {
				pending: null,
				lanes: 0,
				dispatch: null,
				lastRenderedReducer: null,
				lastRenderedState: null
			};
			return t.queue = n, t = dc.bind(null, V, !0, n), n.dispatch = t, [e, t];
		},
		useMemoCache: ds,
		useCacheRefresh: function() {
			return os().memoizedState = sc.bind(null, V);
		},
		useEffectEvent: function(e) {
			var t = os(), n = { impl: e };
			return t.memoizedState = n, function() {
				if (K & 2) throw Error(i(440));
				return n.impl.apply(void 0, arguments);
			};
		}
	}, _c = {
		readContext: Ta,
		use: us,
		useCallback: Ys,
		useContext: Ta,
		useEffect: Vs,
		useImperativeHandle: qs,
		useInsertionEffect: Ws,
		useLayoutEffect: Gs,
		useMemo: Xs,
		useReducer: ps,
		useRef: Ls,
		useState: function() {
			return ps(fs);
		},
		useDebugValue: Js,
		useDeferredValue: function(e, t) {
			return Qs(ss(), H.memoizedState, e, t);
		},
		useTransition: function() {
			var e = ps(fs)[0], t = ss().memoizedState;
			return [typeof e == "boolean" ? e : ls(e), t];
		},
		useSyncExternalStore: gs,
		useId: ac,
		useHostTransitionStatus: ic,
		useFormState: Ms,
		useActionState: Ms,
		useOptimistic: function(e, t) {
			return Cs(ss(), H, e, t);
		},
		useMemoCache: ds,
		useCacheRefresh: oc,
		useEffectEvent: Us
	}, vc = {
		readContext: Ta,
		use: us,
		useCallback: Ys,
		useContext: Ta,
		useEffect: Vs,
		useImperativeHandle: qs,
		useInsertionEffect: Ws,
		useLayoutEffect: Gs,
		useMemo: Xs,
		useReducer: hs,
		useRef: Ls,
		useState: function() {
			return hs(fs);
		},
		useDebugValue: Js,
		useDeferredValue: function(e, t) {
			var n = ss();
			return H === null ? Zs(n, e, t) : Qs(n, H.memoizedState, e, t);
		},
		useTransition: function() {
			var e = hs(fs)[0], t = ss().memoizedState;
			return [typeof e == "boolean" ? e : ls(e), t];
		},
		useSyncExternalStore: gs,
		useId: ac,
		useHostTransitionStatus: ic,
		useFormState: Fs,
		useActionState: Fs,
		useOptimistic: function(e, t) {
			var n = ss();
			return H === null ? (n.baseState = e, [e, n.queue.dispatch]) : Cs(n, H, e, t);
		},
		useMemoCache: ds,
		useCacheRefresh: oc,
		useEffectEvent: Us
	};
	function yc(e, t, n, r) {
		t = e.memoizedState, n = n(r, t), n = n == null ? t : C({}, t, n), e.memoizedState = n, e.lanes === 0 && (e.updateQueue.baseState = n);
	}
	var bc = {
		enqueueSetState: function(e, t, n) {
			e = e._reactInternals;
			var r = jd(), i = _o(r);
			i.payload = t, n != null && (i.callback = n), t = vo(e, i, r), t !== null && (Pd(t, e, r), yo(t, e, r));
		},
		enqueueReplaceState: function(e, t, n) {
			e = e._reactInternals;
			var r = jd(), i = _o(r);
			i.tag = 1, i.payload = t, n != null && (i.callback = n), t = vo(e, i, r), t !== null && (Pd(t, e, r), yo(t, e, r));
		},
		enqueueForceUpdate: function(e, t) {
			e = e._reactInternals;
			var n = jd(), r = _o(n);
			r.tag = 2, t != null && (r.callback = t), t = vo(e, r, n), t !== null && (Pd(t, e, n), yo(t, e, n));
		}
	};
	function xc(e, t, n, r, i, a, o) {
		return e = e.stateNode, typeof e.shouldComponentUpdate == "function" ? e.shouldComponentUpdate(r, a, o) : t.prototype && t.prototype.isPureReactComponent ? !Ur(n, r) || !Ur(i, a) : !0;
	}
	function Sc(e, t, n, r) {
		e = t.state, typeof t.componentWillReceiveProps == "function" && t.componentWillReceiveProps(n, r), typeof t.UNSAFE_componentWillReceiveProps == "function" && t.UNSAFE_componentWillReceiveProps(n, r), t.state !== e && bc.enqueueReplaceState(t, t.state, null);
	}
	function Cc(e, t) {
		var n = t;
		if ("ref" in t) for (var r in n = {}, t) r !== "ref" && (n[r] = t[r]);
		if (e = e.defaultProps) for (var i in n === t && (n = C({}, n)), e) n[i] === void 0 && (n[i] = e[i]);
		return n;
	}
	function wc(e) {
		xi(e);
	}
	function Tc(e) {
		console.error(e);
	}
	function Ec(e) {
		xi(e);
	}
	function Dc(e, t) {
		try {
			(0, e.onUncaughtError)(t.value, { componentStack: t.stack });
		} catch (e) {
			setTimeout(function() {
				throw e;
			});
		}
	}
	function Oc(e, t, n) {
		try {
			(0, e.onCaughtError)(n.value, {
				componentStack: n.stack,
				errorBoundary: t.tag === 1 ? t.stateNode : null
			});
		} catch (e) {
			setTimeout(function() {
				throw e;
			});
		}
	}
	function kc(e, t, n) {
		return n = _o(n), n.tag = 3, n.payload = { element: null }, n.callback = function() {
			Dc(e, t);
		}, n;
	}
	function Ac(e) {
		return e = _o(e), e.tag = 3, e;
	}
	function jc(e, t, n, r) {
		var i = n.type.getDerivedStateFromError;
		if (typeof i == "function") {
			var a = r.value;
			e.payload = function() {
				return i(a);
			}, e.callback = function() {
				Oc(t, n, r);
			};
		}
		var o = n.stateNode;
		o !== null && typeof o.componentDidCatch == "function" && (e.callback = function() {
			Oc(t, n, r), typeof i != "function" && (vd === null ? vd = /* @__PURE__ */ new Set([this]) : vd.add(this));
			var e = r.stack;
			this.componentDidCatch(r.value, { componentStack: e === null ? "" : e });
		});
	}
	function Mc(e, t, n, r, a) {
		if (n.flags |= 32768, typeof r == "object" && r && typeof r.then == "function") {
			if (t = n.alternate, t !== null && Sa(t, n, a, !0), n = jo.current, n !== null) {
				switch (n.tag) {
					case 31:
					case 13:
					case 19: return Mo === null ? Kd() : n.alternate === null && ad === 0 && (ad = 3), n.flags &= -257, n.flags |= 65536, n.lanes = a, r === Qa ? n.flags |= 16384 : (t = n.updateQueue, t === null ? n.updateQueue = /* @__PURE__ */ new Set([r]) : t.add(r), mf(e, r, a)), !1;
					case 22: return n.flags |= 65536, r === Qa ? n.flags |= 16384 : (t = n.updateQueue, t === null ? (t = {
						transitions: null,
						markerInstances: null,
						retryQueue: /* @__PURE__ */ new Set([r])
					}, n.updateQueue = t) : (n = t.retryQueue, n === null ? t.retryQueue = /* @__PURE__ */ new Set([r]) : n.add(r)), mf(e, r, a)), !1;
				}
				throw Error(i(435, n.tag));
			}
			return mf(e, r, a), Kd(), !1;
		}
		if (B) return t = jo.current, t === null ? (r !== sa && (t = Error(i(423), { cause: r }), ma(Ui(t, n))), e = e.current.alternate, e.flags |= 65536, a &= -a, e.lanes |= a, r = Ui(r, n), a = kc(e.stateNode, r, a), bo(e, a), ad !== 4 && (ad = 2)) : (!(t.flags & 65536) && (t.flags |= 256), t.flags |= 65536, t.lanes = a, r !== sa && (e = Error(i(422), { cause: r }), ma(Ui(e, n)))), !1;
		var o = Error(i(520), { cause: r });
		if (o = Ui(o, n), dd === null ? dd = [o] : dd.push(o), ad !== 4 && (ad = 2), t === null) return !0;
		r = Ui(r, n), n = t;
		do {
			switch (n.tag) {
				case 3: return n.flags |= 65536, e = a & -a, n.lanes |= e, e = kc(n.stateNode, r, e), bo(n, e), !1;
				case 1:
					if (t = n.type, o = n.stateNode, !(n.flags & 128) && (typeof t.getDerivedStateFromError == "function" || o !== null && typeof o.componentDidCatch == "function" && (vd === null || !vd.has(o)))) return n.flags |= 65536, a &= -a, n.lanes |= a, a = Ac(a), jc(a, e, n, r), bo(n, a), !1;
					break;
				case 22: if (n.memoizedState !== null) return n.flags |= 65536, !1;
			}
			n = n.return;
		} while (n !== null);
		return !1;
	}
	var Nc = Error(i(461)), Pc = !1;
	function Fc(e, t, n, r) {
		t.child = e === null ? po(t, null, n, r) : fo(t, e.child, n, r);
	}
	function Ic(e, t, n, r, i) {
		n = n.render;
		var a = t.ref;
		if ("ref" in r) {
			var o = {};
			for (var s in r) s !== "ref" && (o[s] = r[s]);
		} else o = r;
		return wa(t), r = $o(e, t, n, o, a, i), s = rs(), e !== null && !Pc ? (is(e, t, i), ul(e, t, i)) : (B && s && ta(t), t.flags |= 1, Fc(e, t, r, i), t.child);
	}
	function Lc(e, t, n, r, i) {
		if (e === null) {
			var a = n.type;
			return typeof a == "function" && !Pi(a) && a.defaultProps === void 0 && n.compare === null ? (t.tag = 15, t.type = a, Rc(e, t, a, r, i)) : (e = Li(n.type, null, r, t, t.mode, i), e.ref = t.ref, e.return = t, t.child = e);
		}
		if (a = e.child, !dl(e, i)) {
			var o = a.memoizedProps;
			if (n = n.compare, n = n === null ? Ur : n, n(o, r) && e.ref === t.ref) return ul(e, t, i);
		}
		return t.flags |= 1, e = Fi(a, r), e.ref = t.ref, e.return = t, t.child = e;
	}
	function Rc(e, t, n, r, i) {
		if (e !== null) {
			var a = e.memoizedProps;
			if (Ur(a, r) && e.ref === t.ref) {
				if (Pc = !1, t.pendingProps = r = a, dl(e, i)) e.flags & 131072 && (Pc = !0);
				else return t.lanes = e.lanes, ul(e, t, i);
			}
		}
		return Kc(e, t, n, r, i);
	}
	function zc(e, t, n, r) {
		var i = r.children, a = e === null ? null : e.memoizedState;
		if (e === null && t.stateNode === null && (t.stateNode = {
			_visibility: 1,
			_pendingMarkers: null,
			_retryCache: null,
			_transitions: null
		}), r.mode === "hidden") {
			if (t.flags & 128) {
				if (a = a === null ? n : a.baseLanes | n, e !== null) {
					for (r = t.child = e.child, i = 0; r !== null;) i = i | r.lanes | r.childLanes, r = r.sibling;
					r = i & ~a;
				} else r = 0, t.child = null;
				return Vc(e, t, a, n, r);
			}
			if (n & 536870912) t.memoizedState = {
				baseLanes: 0,
				cachePool: null
			}, e !== null && qa(t, a === null ? null : a.cachePool), a === null ? ko() : Oo(t, a), Fo(t);
			else return r = t.lanes = 536870912, Vc(e, t, a === null ? n : a.baseLanes | n, n, r);
		} else a === null ? (e !== null && qa(t, null), ko(), Io()) : (qa(t, a.cachePool), Oo(t, a), Io(), t.memoizedState = null);
		return Fc(e, t, i, n), t.child;
	}
	function Bc(e, t) {
		return e !== null && e.tag === 22 || t.stateNode !== null || (t.stateNode = {
			_visibility: 1,
			_pendingMarkers: null,
			_retryCache: null,
			_transitions: null
		}), t.sibling;
	}
	function Vc(e, t, n, r, i) {
		var a = Ka();
		return a = a === null ? null : {
			parent: ja._currentValue,
			pool: a
		}, t.memoizedState = {
			baseLanes: n,
			cachePool: a
		}, e !== null && qa(t, null), ko(), Fo(t), e !== null && Sa(e, t, r, !0), t.childLanes = i, null;
	}
	function Hc(e, t) {
		return t = tl({
			mode: t.mode,
			children: t.children
		}, e.mode), t.ref = e.ref, e.child = t, t.return = e, t;
	}
	function Uc(e, t, n) {
		return fo(t, e.child, null, n), e = Hc(t, t.pendingProps), e.flags |= 2, Lo(t), t.memoizedState = null, e;
	}
	function Wc(e, t, n) {
		var r = t.pendingProps, a = !!(t.flags & 128);
		if (t.flags &= -129, e === null) {
			if (B) {
				if (r.mode === "hidden") return e = Hc(t, r), t.lanes = 536870912, e.memoizedState = {
					baseLanes: 0,
					cachePool: null
				}, Bc(null, e);
				if (Po(t), (e = z) ? (e = am(e, oa), e = e !== null && e.data === "&" ? e : null, e !== null && (t.memoizedState = {
					dehydrated: e,
					treeContext: Xi === null ? null : {
						id: Zi,
						overflow: Qi
					},
					retryLane: 536870912,
					hydrationErrors: null
				}, n = Bi(e), n.return = t, t.child = n, ia = t, z = null)) : e = null, e === null) throw ca(t);
				return t.lanes = 536870912, null;
			}
			return Hc(t, r);
		}
		var o = e.memoizedState;
		if (o !== null) {
			var s = o.dehydrated;
			if (Po(t), a) {
				if (t.flags & 256) t.flags &= -257, t = Uc(e, t, n);
				else if (t.memoizedState !== null) t.child = e.child, t.flags |= 128, t = null;
				else throw Error(i(558));
			} else if (Pc || Sa(e, t, n, !1), a = (n & e.childLanes) !== 0, Pc || a) {
				if (Eo.current === null) {
					if (r = q, r !== null && (s = xt(r, n), s !== 0 && s !== o.retryLane)) throw o.retryLane = s, Oi(e, s), Pd(r, e, s), Nc;
					Kd();
				}
				t = Uc(e, t, n);
			} else e = o.treeContext, z = lm(s.nextSibling), ia = t, B = !0, aa = null, oa = !1, e !== null && ra(t, e), t = Hc(t, r), t.flags |= 0x8001000;
			return t;
		}
		return e = Fi(e.child, {
			mode: r.mode,
			children: r.children
		}), e.ref = t.ref, t.child = e, e.return = t, e;
	}
	function Gc(e, t) {
		var n = t.ref;
		if (n === null) e !== null && e.ref !== null && (t.flags |= 4194816);
		else {
			if (typeof n != "function" && typeof n != "object") throw Error(i(284));
			(e === null || e.ref !== n) && (t.flags |= 4194816);
		}
	}
	function Kc(e, t, n, r, i) {
		return wa(t), n = $o(e, t, n, r, void 0, i), r = rs(), e !== null && !Pc ? (is(e, t, i), ul(e, t, i)) : (B && r && ta(t), t.flags |= 1, Fc(e, t, n, i), t.child);
	}
	function qc(e, t, n, r, i, a) {
		return wa(t), t.updateQueue = null, n = ts(t, r, n, i), es(e), r = rs(), e !== null && !Pc ? (is(e, t, a), ul(e, t, a)) : (B && r && ta(t), t.flags |= 1, Fc(e, t, n, a), t.child);
	}
	function Jc(e, t, n, r, i) {
		if (wa(t), t.stateNode === null) {
			var a = ji, o = n.contextType;
			typeof o == "object" && o && (a = Ta(o)), a = new n(r, a), t.memoizedState = a.state !== null && a.state !== void 0 ? a.state : null, a.updater = bc, t.stateNode = a, a._reactInternals = t, a = t.stateNode, a.props = r, a.state = t.memoizedState, a.refs = {}, ho(t), o = n.contextType, a.context = typeof o == "object" && o ? Ta(o) : ji, a.state = t.memoizedState, o = n.getDerivedStateFromProps, typeof o == "function" && (yc(t, n, o, r), a.state = t.memoizedState), typeof n.getDerivedStateFromProps == "function" || typeof a.getSnapshotBeforeUpdate == "function" || typeof a.UNSAFE_componentWillMount != "function" && typeof a.componentWillMount != "function" || (o = a.state, typeof a.componentWillMount == "function" && a.componentWillMount(), typeof a.UNSAFE_componentWillMount == "function" && a.UNSAFE_componentWillMount(), o !== a.state && bc.enqueueReplaceState(a, a.state, null), Co(t, r, a, i), So(), a.state = t.memoizedState), typeof a.componentDidMount == "function" && (t.flags |= 4194308), r = !0;
		} else if (e === null) {
			a = t.stateNode;
			var s = t.memoizedProps, c = Cc(n, s);
			a.props = c;
			var l = a.context, u = n.contextType;
			o = ji, typeof u == "object" && u && (o = Ta(u));
			var d = n.getDerivedStateFromProps;
			u = typeof d == "function" || typeof a.getSnapshotBeforeUpdate == "function", s = t.pendingProps !== s, u || typeof a.UNSAFE_componentWillReceiveProps != "function" && typeof a.componentWillReceiveProps != "function" || (s || l !== o) && Sc(t, a, r, o), mo = !1;
			var f = t.memoizedState;
			a.state = f, Co(t, r, a, i), So(), l = t.memoizedState, s || f !== l || mo ? (typeof d == "function" && (yc(t, n, d, r), l = t.memoizedState), (c = mo || xc(t, n, c, r, f, l, o)) ? (u || typeof a.UNSAFE_componentWillMount != "function" && typeof a.componentWillMount != "function" || (typeof a.componentWillMount == "function" && a.componentWillMount(), typeof a.UNSAFE_componentWillMount == "function" && a.UNSAFE_componentWillMount()), typeof a.componentDidMount == "function" && (t.flags |= 4194308)) : (typeof a.componentDidMount == "function" && (t.flags |= 4194308), t.memoizedProps = r, t.memoizedState = l), a.props = r, a.state = l, a.context = o, r = c) : (typeof a.componentDidMount == "function" && (t.flags |= 4194308), r = !1);
		} else {
			a = t.stateNode, go(e, t), o = t.memoizedProps, u = Cc(n, o), a.props = u, d = t.pendingProps, f = a.context, l = n.contextType, c = ji, typeof l == "object" && l && (c = Ta(l)), s = n.getDerivedStateFromProps, (l = typeof s == "function" || typeof a.getSnapshotBeforeUpdate == "function") || typeof a.UNSAFE_componentWillReceiveProps != "function" && typeof a.componentWillReceiveProps != "function" || (o !== d || f !== c) && Sc(t, a, r, c), mo = !1, f = t.memoizedState, a.state = f, Co(t, r, a, i), So();
			var p = t.memoizedState;
			o !== d || f !== p || mo || e !== null && e.dependencies !== null && Ca(e.dependencies) ? (typeof s == "function" && (yc(t, n, s, r), p = t.memoizedState), (u = mo || xc(t, n, u, r, f, p, c) || e !== null && e.dependencies !== null && Ca(e.dependencies)) ? (l || typeof a.UNSAFE_componentWillUpdate != "function" && typeof a.componentWillUpdate != "function" || (typeof a.componentWillUpdate == "function" && a.componentWillUpdate(r, p, c), typeof a.UNSAFE_componentWillUpdate == "function" && a.UNSAFE_componentWillUpdate(r, p, c)), typeof a.componentDidUpdate == "function" && (t.flags |= 4), typeof a.getSnapshotBeforeUpdate == "function" && (t.flags |= 1024)) : (typeof a.componentDidUpdate != "function" || o === e.memoizedProps && f === e.memoizedState || (t.flags |= 4), typeof a.getSnapshotBeforeUpdate != "function" || o === e.memoizedProps && f === e.memoizedState || (t.flags |= 1024), t.memoizedProps = r, t.memoizedState = p), a.props = r, a.state = p, a.context = c, r = u) : (typeof a.componentDidUpdate != "function" || o === e.memoizedProps && f === e.memoizedState || (t.flags |= 4), typeof a.getSnapshotBeforeUpdate != "function" || o === e.memoizedProps && f === e.memoizedState || (t.flags |= 1024), r = !1);
		}
		return a = r, Gc(e, t), r = !!(t.flags & 128), a || r ? (a = t.stateNode, n = r && typeof n.getDerivedStateFromError != "function" ? null : a.render(), t.flags |= 1, e !== null && r ? (t.child = fo(t, e.child, null, i), t.child = fo(t, null, n, i)) : Fc(e, t, n, i), t.memoizedState = a.state, e = t.child) : e = ul(e, t, i), e;
	}
	function Yc(e, t, n, r) {
		return fa(), t.flags |= 256, Fc(e, t, n, r), t.child;
	}
	var Xc = {
		dehydrated: null,
		treeContext: null,
		retryLane: 0,
		hydrationErrors: null
	};
	function Zc(e) {
		return {
			baseLanes: e,
			cachePool: Ja()
		};
	}
	function Qc(e, t, n) {
		return e = e === null ? 0 : e.childLanes & ~n, t && (e |= ld), e;
	}
	function $c(e, t, n) {
		var r = t.pendingProps, i = !1, a = !!(t.flags & 128), o;
		if ((o = a) || (o = e !== null && e.memoizedState === null ? !1 : !!(Ro.current & 2)), o && (i = !0, t.flags &= -129), o = !!(t.flags & 32), t.flags &= -33, e === null) {
			if (B) {
				if (i ? No(t) : Io(), (e = z) ? (e = am(e, oa), e = e !== null && e.data !== "&" ? e : null, e !== null && (t.memoizedState = {
					dehydrated: e,
					treeContext: Xi === null ? null : {
						id: Zi,
						overflow: Qi
					},
					retryLane: 536870912,
					hydrationErrors: null
				}, n = Bi(e), n.return = t, t.child = n, ia = t, z = null)) : e = null, e === null) throw ca(t);
				return t.lanes = sm(e) ? 32 : 536870912, null;
			}
			return a = r.children, r = r.fallback, i ? (Io(), i = t.mode, a = tl({
				mode: "hidden",
				children: a
			}, i), r = Ri(r, i, n, null), a.return = t, r.return = t, a.sibling = r, t.child = a, r = t.child, r.memoizedState = Zc(n), r.childLanes = Qc(e, o, n), t.memoizedState = Xc, Bc(null, r)) : (No(t), el(t, a));
		}
		var s = e.memoizedState;
		if (s !== null) {
			var c = s.dehydrated;
			if (c !== null) return rl(e, t, a, o, r, c, s, n);
		}
		return i ? (Io(), i = r.fallback, a = t.mode, s = e.child, c = s.sibling, r = Fi(s, {
			mode: "hidden",
			children: r.children
		}), r.subtreeFlags = s.subtreeFlags & 0x47f00000, c === null ? (i = Ri(i, a, n, null), i.flags |= 2) : i = Fi(c, i), i.return = t, r.return = t, r.sibling = i, t.child = r, Bc(null, r), r = t.child, i = e.child.memoizedState, i === null ? i = Zc(n) : (a = i.cachePool, a === null ? a = Ja() : (s = ja._currentValue, a = a.parent === s ? a : {
			parent: s,
			pool: s
		}), i = {
			baseLanes: i.baseLanes | n,
			cachePool: a
		}), r.memoizedState = i, r.childLanes = Qc(e, o, n), t.memoizedState = Xc, Bc(e.child, r)) : (No(t), n = e.child, e = n.sibling, n = Fi(n, {
			mode: "visible",
			children: r.children
		}), n.return = t, n.sibling = null, e !== null && (o = t.deletions, o === null ? (t.deletions = [e], t.flags |= 16) : o.push(e)), t.child = n, t.memoizedState = null, n);
	}
	function el(e, t) {
		return t = tl({
			mode: "visible",
			children: t
		}, e.mode), t.return = e, e.child = t;
	}
	function tl(e, t) {
		return e = Ni(22, e, null, t), e.lanes = 0, e;
	}
	function nl(e, t, n) {
		return fo(t, e.child, null, n), e = el(t, t.pendingProps.children), e.flags |= 2, t.memoizedState = null, e;
	}
	function rl(e, t, n, r, a, o, s, c) {
		if (n) return t.flags & 256 ? (No(t), t.flags &= -257, nl(e, t, c)) : t.memoizedState === null ? (Io(), o = a.fallback, s = t.mode, a = tl({
			mode: "visible",
			children: a.children
		}, s), o = Ri(o, s, c, null), o.flags |= 2, a.return = t, o.return = t, a.sibling = o, t.child = a, fo(t, e.child, null, c), a = t.child, a.memoizedState = Zc(c), a.childLanes = Qc(e, r, c), t.memoizedState = Xc, Bc(null, a)) : (Io(), t.child = e.child, t.flags |= 128, null);
		if (No(t), sm(o)) {
			if (r = o.nextSibling && o.nextSibling.dataset) var l = r.dgst;
			return r = l, r !== "" && (a = Error(i(419)), a.stack = "", a.digest = r, ma({
				value: a,
				source: null,
				stack: null
			})), nl(e, t, c);
		}
		if (Pc || Sa(e, t, c, !1), r = (c & e.childLanes) !== 0, Pc || r) {
			if (Eo.current !== null) return nl(e, t, c);
			if (r = q, r !== null && (a = xt(r, c), a !== 0 && a !== s.retryLane)) throw s.retryLane = a, Oi(e, a), Pd(r, e, a), Nc;
			return om(o) || Kd(), nl(e, t, c);
		}
		return om(o) ? (t.flags |= 192, t.child = e.child, null) : (e = s.treeContext, z = lm(o.nextSibling), ia = t, B = !0, aa = null, oa = !1, e !== null && ra(t, e), t = el(t, a.children), t.flags |= 0x8001000, t);
	}
	function il(e, t, n) {
		e.lanes |= t;
		var r = e.alternate;
		r !== null && (r.lanes |= t), ba(e.return, t, n);
	}
	function al(e) {
		for (var t = null; e !== null;) {
			var n = e.alternate;
			n !== null && Vo(n) === null && (t = e), e = e.sibling;
		}
		return t;
	}
	function ol(e, t, n, r, i, a) {
		var o = e.memoizedState;
		o === null ? e.memoizedState = {
			isBackwards: t,
			rendering: null,
			renderingStartTime: 0,
			last: r,
			tail: n,
			tailMode: i,
			treeForkCount: a
		} : (o.isBackwards = t, o.rendering = null, o.renderingStartTime = 0, o.last = r, o.tail = n, o.tailMode = i, o.treeForkCount = a);
	}
	function sl(e) {
		var t = e.child;
		for (e.child = null; t !== null;) {
			var n = t.sibling;
			t.sibling = e.child, e.child = t, t = n;
		}
	}
	function cl(e, t, n) {
		var r = t.pendingProps, i = r.revealOrder, a = r.tail;
		r = r.children;
		var o = Ro.current;
		if (t.flags & 128) return zo(t, o), null;
		var s = !!(o & 2);
		if (s ? (o = o & 1 | 2, t.flags |= 128) : o &= 1, zo(t, o), i === "backwards" && e !== null ? (sl(e), Fc(e, t, r, n), sl(e)) : Fc(e, t, r, n), r = B ? qi : 0, !s && e !== null && e.flags & 128) e: for (e = t.child; e !== null;) {
			if (e.tag === 13) e.memoizedState !== null && il(e, n, t);
			else if (e.tag === 19) il(e, n, t);
			else if (e.child !== null) {
				e.child.return = e, e = e.child;
				continue;
			}
			if (e === t) break;
			for (; e.sibling === null;) {
				if (e.return === null || e.return === t) break e;
				e = e.return;
			}
			e.sibling.return = e.return, e = e.sibling;
		}
		switch (i) {
			case "backwards":
				n = al(t.child), n === null ? (i = t.child, t.child = null) : (i = n.sibling, n.sibling = null, sl(t)), ol(t, !0, i, null, a, r);
				break;
			case "unstable_legacy-backwards":
				for (n = null, i = t.child, t.child = null; i !== null;) {
					if (e = i.alternate, e !== null && Vo(e) === null) {
						t.child = i;
						break;
					}
					e = i.sibling, i.sibling = n, n = i, i = e;
				}
				ol(t, !0, n, null, a, r);
				break;
			case "together":
				ol(t, !1, null, null, void 0, r);
				break;
			case "independent":
				t.memoizedState = null;
				break;
			default: n = al(t.child), n === null ? (i = t.child, t.child = null) : (i = n.sibling, n.sibling = null), ol(t, !1, i, n, a, r);
		}
		return t.child;
	}
	function ll(e, t, n) {
		var r = t.pendingProps;
		return va(t, t.type, r.value), Fc(e, t, r.children, n), t.child;
	}
	function ul(e, t, n) {
		if (e !== null && (t.dependencies = e.dependencies), od |= t.lanes, (n & t.childLanes) === 0) {
			if (e !== null) {
				if (Sa(e, t, n, !1), (n & t.childLanes) === 0) return null;
			} else return null;
		}
		if (e !== null && t.child !== e.child) throw Error(i(153));
		if (t.child !== null) {
			for (e = t.child, n = Fi(e, e.pendingProps), t.child = n, n.return = t; e.sibling !== null;) e = e.sibling, n = n.sibling = Fi(e, e.pendingProps), n.return = t;
			n.sibling = null;
		}
		return t.child;
	}
	function dl(e, t) {
		return (e.lanes & t) !== 0 || (e = e.dependencies, !!(e !== null && Ca(e)));
	}
	function fl(e, t, n) {
		switch (t.tag) {
			case 3:
				Ie(t, t.stateNode.containerInfo), va(t, ja, e.memoizedState.cache), fa();
				break;
			case 27:
			case 5:
				Re(t);
				break;
			case 4:
				Ie(t, t.stateNode.containerInfo);
				break;
			case 10:
				va(t, t.type, t.memoizedProps.value);
				break;
			case 31:
				if (t.memoizedState !== null) return t.flags |= 128, Po(t), null;
				break;
			case 13:
				var r = t.memoizedState;
				if (r !== null) {
					if (r.dehydrated !== null) return No(t), t.flags |= 128, null;
					r = Sa(e, t, n, !1);
					var i = t.child.childLanes;
					return r || (n & i) !== 0 ? $c(e, t, n) : (No(t), e = ul(e, t, n), e === null ? null : e.sibling);
				}
				No(t);
				break;
			case 19:
				if (t.flags & 128) return cl(e, t, n);
				if (i = !!(e.flags & 128), r = (n & t.childLanes) !== 0, r ||= (Sa(e, t, n, !1), (n & t.childLanes) !== 0), i) {
					if (r) return cl(e, t, n);
					t.flags |= 128;
				}
				if (i = t.memoizedState, i !== null && (i.rendering = null, i.tail = null, i.lastEffect = null), zo(t, Ro.current), r) break;
				return null;
			case 22: return t.lanes = 0, zc(e, t, n, t.pendingProps);
			case 24: va(t, ja, e.memoizedState.cache);
		}
		return ul(e, t, n);
	}
	function pl(e, t, n) {
		if (e !== null) {
			if (e.memoizedProps !== t.pendingProps) Pc = !0;
			else {
				if (!dl(e, n) && !(t.flags & 128)) return Pc = !1, fl(e, t, n);
				Pc = !!(e.flags & 131072);
			}
		} else Pc = !1, B && t.flags & 1048576 && ea(t, qi, t.index);
		switch (t.lanes = 0, t.tag) {
			case 16:
				e: {
					var r = t.pendingProps;
					if (e = to(t.elementType), t.type = e, typeof e == "function") Pi(e) ? (r = Cc(e, r), t.tag = 1, t = Jc(null, t, e, r, n)) : (t.tag = 0, t = Kc(null, t, e, r, n));
					else {
						if (e != null) {
							var a = e.$$typeof;
							if (a === fe) {
								t.tag = 11, t = Ic(null, t, e, r, n);
								break e;
							}
							if (a === he) {
								t.tag = 14, t = Lc(null, t, e, r, n);
								break e;
							}
							if (a === de) {
								t.tag = 10, t.type = e, t = ll(null, t, n);
								break e;
							}
						}
						throw t = Te(e) || e, Error(i(306, t, ""));
					}
				}
				return t;
			case 0: return Kc(e, t, t.type, t.pendingProps, n);
			case 1: return r = t.type, a = Cc(r, t.pendingProps), Jc(e, t, r, a, n);
			case 3:
				e: {
					if (Ie(t, t.stateNode.containerInfo), e === null) throw Error(i(387));
					r = t.pendingProps;
					var o = t.memoizedState;
					a = o.element, go(e, t), Co(t, r, null, n);
					var s = t.memoizedState;
					if (r = s.cache, va(t, ja, r), r !== o.cache && xa(t, [ja], n, !0), So(), r = s.element, o.isDehydrated) {
						if (o = {
							element: r,
							isDehydrated: !1,
							cache: s.cache
						}, t.updateQueue.baseState = o, t.memoizedState = o, t.flags & 256) {
							t = Yc(e, t, r, n);
							break e;
						}
						if (r !== a) {
							a = Ui(Error(i(424)), t), ma(a), t = Yc(e, t, r, n);
							break e;
						}
						for (e = t.stateNode.containerInfo, e = e.nodeType === 9 ? e.body : e.nodeName === "HTML" ? e.ownerDocument.body : e, z = lm(e.firstChild), ia = t, B = !0, aa = null, oa = !0, n = po(t, null, r, n), t.child = n; n;) n.flags = n.flags & -3 | 0x8001000, n = n.sibling;
					} else {
						if (fa(), r === a) {
							t = ul(e, t, n);
							break e;
						}
						Fc(e, t, r, n);
					}
					t = t.child;
				}
				return t;
			case 26: return Gc(e, t), e === null ? (n = Nm(t.type, null, t.pendingProps, null)) ? t.memoizedState = n : B || (t.stateNode = fp(t.type, t.pendingProps, Pe.current, t)) : t.memoizedState = Nm(t.type, e.memoizedProps, t.pendingProps, e.memoizedState), null;
			case 27: return Re(t), e === null && B && (r = t.stateNode = hm(t.type, t.pendingProps, Pe.current), ia = t, oa = !0, a = z, Sp(t.type) ? (um = a, z = lm(r.firstChild)) : z = a), Fc(e, t, t.pendingProps.children, n), Gc(e, t), e === null && (t.flags |= 4194304), t.child;
			case 5: return e === null && B && ((a = r = z) && (r = rm(r, t.type, t.pendingProps, oa), r === null ? a = !1 : (t.stateNode = r, ia = t, z = lm(r.firstChild), oa = !1, a = !0)), a || ca(t)), Re(t), a = t.type, o = t.pendingProps, s = e === null ? null : e.memoizedProps, r = o.children, pp(a, o) ? r = null : s !== null && pp(a, s) && (t.flags |= 32), t.memoizedState !== null && (a = $o(e, t, ns, null, null, n), sh._currentValue = a), Gc(e, t), Fc(e, t, r, n), t.child;
			case 6: return e === null && B && ((e = n = z) && (n = im(n, t.pendingProps, oa), n === null ? e = !1 : (t.stateNode = n, ia = t, z = null, e = !0)), e || ca(t)), null;
			case 13: return $c(e, t, n);
			case 4: return Ie(t, t.stateNode.containerInfo), r = t.pendingProps, e === null ? t.child = fo(t, null, r, n) : Fc(e, t, r, n), t.child;
			case 11: return Ic(e, t, t.type, t.pendingProps, n);
			case 7: return r = t.pendingProps, Gc(e, t), Fc(e, t, r, n), t.child;
			case 8:
			case 12: return Fc(e, t, t.pendingProps.children, n), t.child;
			case 10: return ll(e, t, n);
			case 9: return a = t.type._context, r = t.pendingProps.children, wa(t), a = Ta(a), r = r(a), t.flags |= 1, Fc(e, t, r, n), t.child;
			case 14: return Lc(e, t, t.type, t.pendingProps, n);
			case 15: return Rc(e, t, t.type, t.pendingProps, n);
			case 19: return cl(e, t, n);
			case 31: return Wc(e, t, n);
			case 22: return zc(e, t, n, t.pendingProps);
			case 24: return wa(t), r = Ta(ja), e === null ? (a = Ka(), a === null && (a = q, o = Ma(), a.pooledCache = o, o.refCount++, o !== null && (a.pooledCacheLanes |= n), a = o), t.memoizedState = {
				parent: r,
				cache: a
			}, ho(t), va(t, ja, a)) : ((e.lanes & n) !== 0 && (go(e, t), Co(t, null, null, n), So()), a = e.memoizedState, o = t.memoizedState, a.parent === r ? (r = o.cache, va(t, ja, r), r !== a.cache && xa(t, [ja], n, !0)) : (a = {
				parent: r,
				cache: r
			}, t.memoizedState = a, t.lanes === 0 && (t.memoizedState = t.updateQueue.baseState = a), va(t, ja, r))), Fc(e, t, t.pendingProps.children, n), t.child;
			case 30: return t.stateNode === null && (t.stateNode = {
				autoName: null,
				paired: null,
				clones: null,
				ref: null
			}), r = t.pendingProps, r.name != null && r.name !== "auto" ? t.flags |= e === null ? 18882560 : 18874368 : B && ta(t), e !== null && e.memoizedProps.name !== r.name ? t.flags |= 4194816 : Gc(e, t), Fc(e, t, r.children, n), t.child;
			case 29: throw t.pendingProps;
		}
		throw Error(i(156, t.tag));
	}
	function ml(e) {
		e.flags |= 4;
	}
	function hl(e, t, n, r, i) {
		var a;
		if ((a = !!(e.mode & 32)) && (a = n === null ? Jm(t, r) : Jm(t, r) && (r.src !== n.src || r.srcSet !== n.srcSet)), a) {
			if (e.flags |= 16777216, (i & 335544128) === i) {
				if (e.stateNode.complete) e.flags |= 8192;
				else if (Ud()) e.flags |= 8192;
				else throw no = Qa, Xa;
			}
		} else e.flags &= -16777217;
	}
	function gl(e, t) {
		if (t.type !== "stylesheet" || t.state.loading & 4) e.flags &= -16777217;
		else if (e.flags |= 16777216, !Ym(t)) {
			if (Ud()) e.flags |= 8192;
			else throw no = Qa, Xa;
		}
	}
	function _l(e, t) {
		t !== null && (e.flags |= 4), e.flags & 16384 && (t = e.tag === 22 ? 536870912 : ht(), e.lanes |= t, ud |= t);
	}
	function vl(e, t) {
		if (!B) switch (e.tailMode) {
			case "visible": break;
			case "collapsed":
				for (var n = e.tail, r = null; n !== null;) n.alternate !== null && (r = n), n = n.sibling;
				r === null ? t || e.tail === null ? e.tail = null : e.tail.sibling = null : r.sibling = null;
				break;
			default:
				for (t = e.tail, n = null; t !== null;) t.alternate !== null && (n = t), t = t.sibling;
				n === null ? e.tail = null : n.sibling = null;
		}
	}
	function U(e) {
		var t = e.alternate !== null && e.alternate.child === e.child, n = 0, r = 0;
		if (t) for (var i = e.child; i !== null;) n |= i.lanes | i.childLanes, r |= i.subtreeFlags & 0x47f00000, r |= i.flags & 0x47f00000, i.return = e, i = i.sibling;
		else for (i = e.child; i !== null;) n |= i.lanes | i.childLanes, r |= i.subtreeFlags, r |= i.flags, i.return = e, i = i.sibling;
		return e.subtreeFlags |= r, e.childLanes = n, t;
	}
	function yl(e, t, n) {
		var r = t.pendingProps;
		switch (na(t), t.tag) {
			case 16:
			case 15:
			case 0:
			case 11:
			case 7:
			case 8:
			case 12:
			case 9:
			case 14:
			case 1: return U(t), null;
			case 3: return n = t.stateNode, r = null, e !== null && (r = e.memoizedState.cache), t.memoizedState.cache !== r && (t.flags |= 2048), ya(ja), Le(), n.pendingContext && (n.context = n.pendingContext, n.pendingContext = null), (e === null || e.child === null) && (da(t) ? ml(t) : e === null || e.memoizedState.isDehydrated && !(t.flags & 256) || (t.flags |= 1024, pa())), U(t), null;
			case 26:
				var a = t.type, o = t.memoizedState;
				return e === null ? (ml(t), o === null ? (U(t), hl(t, a, null, r, n)) : (U(t), gl(t, o))) : o ? o === e.memoizedState ? (U(t), t.flags &= -16777217) : (ml(t), U(t), gl(t, o)) : (e = e.memoizedProps, e !== r && ml(t), U(t), hl(t, a, e, r, n)), null;
			case 27:
				if (ze(t), n = Pe.current, a = t.type, e !== null && t.stateNode != null) e.memoizedProps !== r && ml(t);
				else {
					if (!r) {
						if (t.stateNode === null) throw Error(i(166));
						return U(t), t.subtreeFlags &= -33554433, null;
					}
					e = Me.current, da(t) ? la(t, e) : (e = hm(a, r, n), t.stateNode = e, ml(t));
				}
				return U(t), t.subtreeFlags &= -33554433, null;
			case 5:
				if (ze(t), a = t.type, e !== null && t.stateNode != null) e.memoizedProps !== r && ml(t);
				else {
					if (!r) {
						if (t.stateNode === null) throw Error(i(166));
						return U(t), t.subtreeFlags &= -33554433, null;
					}
					if (o = Me.current, da(t)) la(t, o);
					else {
						var s = lp(Pe.current);
						switch (o) {
							case 1:
								o = s.createElementNS("http://www.w3.org/2000/svg", a);
								break;
							case 2:
								o = s.createElementNS("http://www.w3.org/1998/Math/MathML", a);
								break;
							default: switch (a) {
								case "svg":
									o = s.createElementNS("http://www.w3.org/2000/svg", a);
									break;
								case "math":
									o = s.createElementNS("http://www.w3.org/1998/Math/MathML", a);
									break;
								case "script":
									o = s.createElement("div"), o.innerHTML = "<script><\/script>", o = o.removeChild(o.firstChild);
									break;
								case "select":
									o = typeof r.is == "string" ? s.createElement("select", { is: r.is }) : s.createElement("select"), r.multiple ? o.multiple = !0 : r.size && (o.size = r.size);
									break;
								default: o = typeof r.is == "string" ? s.createElement(a, { is: r.is }) : s.createElement(a);
							}
						}
						o[P] = t, o[Dt] = r;
						e: for (s = t.child; s !== null;) {
							if (s.tag === 5 || s.tag === 6) o.appendChild(s.stateNode);
							else if (s.tag !== 4 && s.tag !== 27 && s.child !== null) {
								s.child.return = s, s = s.child;
								continue;
							}
							if (s === t) break;
							for (; s.sibling === null;) {
								if (s.return === null || s.return === t) break e;
								s = s.return;
							}
							s.sibling.return = s.return, s = s.sibling;
						}
						switch (t.stateNode = o, np(o, a, r), a) {
							case "button":
							case "input":
							case "select":
							case "textarea":
								r = !!r.autoFocus;
								break;
							case "img":
								r = !0;
								break;
							default: r = !1;
						}
						r && ml(t);
					}
				}
				return U(t), t.subtreeFlags &= -33554433, hl(t, t.type, e === null ? null : e.memoizedProps, t.pendingProps, n), null;
			case 6:
				if (e && t.stateNode != null) e.memoizedProps !== r && ml(t);
				else {
					if (typeof r != "string" && t.stateNode === null) throw Error(i(166));
					if (e = Pe.current, da(t)) {
						if (e = t.stateNode, n = t.memoizedProps, r = null, a = ia, a !== null) switch (a.tag) {
							case 27:
							case 5: r = a.memoizedProps;
						}
						e[P] = t, e = !!(e.nodeValue === n || r !== null && !0 === r.suppressHydrationWarning || ep(e.nodeValue, n)), e || ca(t, !0);
					} else e = lp(e).createTextNode(r), e[P] = t, t.stateNode = e;
				}
				return U(t), null;
			case 31:
				if (n = t.memoizedState, e === null || e.memoizedState !== null) {
					if (r = da(t), n !== null) {
						if (e === null) {
							if (!r) throw Error(i(318));
							if (e = t.memoizedState, e = e === null ? null : e.dehydrated, !e) throw Error(i(557));
							e[P] = t;
						} else fa(), !(t.flags & 128) && (t.memoizedState = null), t.flags |= 4;
						U(t), e = !1;
					} else n = pa(), e !== null && e.memoizedState !== null && (e.memoizedState.hydrationErrors = n), e = !0;
					if (!e) return t.flags & 256 ? (Lo(t), t) : (Lo(t), null);
					if (t.flags & 128) throw Error(i(558));
				}
				return U(t), null;
			case 13:
				if (r = t.memoizedState, e === null || e.memoizedState !== null && e.memoizedState.dehydrated !== null) {
					if (a = da(t), r !== null && r.dehydrated !== null) {
						if (e === null) {
							if (!a) throw Error(i(318));
							if (a = t.memoizedState, a = a === null ? null : a.dehydrated, !a) throw Error(i(317));
							a[P] = t;
						} else fa(), !(t.flags & 128) && (t.memoizedState = null), t.flags |= 4;
						U(t), a = !1;
					} else a = pa(), e !== null && e.memoizedState !== null && (e.memoizedState.hydrationErrors = a), a = !0;
					if (!a) return t.flags & 256 ? (Lo(t), t) : (Lo(t), null);
				}
				return Lo(t), t.flags & 128 ? (t.lanes = n, t) : (n = r !== null, e = e !== null && e.memoizedState !== null, n && (r = t.child, a = null, r.alternate !== null && r.alternate.memoizedState !== null && r.alternate.memoizedState.cachePool !== null && (a = r.alternate.memoizedState.cachePool.pool), o = null, r.memoizedState !== null && r.memoizedState.cachePool !== null && (o = r.memoizedState.cachePool.pool), o !== a && (r.flags |= 2048)), n !== e && n && (t.child.flags |= 8192), _l(t, t.updateQueue), U(t), null);
			case 4: return Le(), e === null && Wf(t.stateNode.containerInfo), t.flags |= 67108864, U(t), null;
			case 10: return ya(t.type), U(t), null;
			case 19:
				if (Bo(t), r = t.memoizedState, r === null) return U(t), null;
				if (a = !!(t.flags & 128), o = r.rendering, o === null) {
					if (a) vl(r, !1);
					else {
						if (ad !== 0 || e !== null && e.flags & 128) for (e = t.child; e !== null;) {
							if (o = Vo(e), o !== null) {
								for (t.flags |= 128, vl(r, !1), e = o.updateQueue, t.updateQueue = e, _l(t, e), t.subtreeFlags = 0, e = n, n = t.child; n !== null;) Ii(n, e), n = n.sibling;
								return zo(t, Ro.current & 1 | 2), B && $i(t, r.treeForkCount), t.child;
							}
							e = e.sibling;
						}
						r.tail !== null && j() > gd && (t.flags |= 128, a = !0, vl(r, !1), t.lanes = 4194304);
					}
				} else {
					if (!a) {
						if (e = Vo(o), e !== null) {
							if (t.flags |= 128, a = !0, e = e.updateQueue, t.updateQueue = e, _l(t, e), vl(r, !0), r.tail === null && r.tailMode !== "collapsed" && r.tailMode !== "visible" && !o.alternate && !B) return U(t), null;
						} else 2 * j() - r.renderingStartTime > gd && n !== 536870912 && (t.flags |= 128, a = !0, vl(r, !1), t.lanes = 4194304);
					}
					r.isBackwards ? (o.sibling = t.child, t.child = o) : (e = r.last, e === null ? t.child = o : e.sibling = o, r.last = o);
				}
				if (r.tail !== null) {
					e = r.tail;
					e: {
						for (n = e; n !== null;) {
							if (n.alternate !== null) {
								n = !1;
								break e;
							}
							n = n.sibling;
						}
						n = !0;
					}
					return r.rendering = e, r.tail = e.sibling, r.renderingStartTime = j(), e.sibling = null, o = Ro.current, o = a ? o & 1 | 2 : o & 1, r.tailMode === "visible" || r.tailMode === "collapsed" || !n || B ? zo(t, o) : (n = o, E(jo, t), E(Ro, n), Mo === null && (Mo = t)), B && $i(t, r.treeForkCount), e;
				}
				return U(t), null;
			case 22:
			case 23: return Lo(t), Ao(), r = t.memoizedState !== null, e === null ? r && (t.flags |= 8192) : e.memoizedState !== null !== r && (t.flags |= 8192), r ? n & 536870912 && !(t.flags & 128) && (U(t), t.subtreeFlags & 6 && (t.flags |= 8192)) : U(t), n = t.updateQueue, n !== null && _l(t, n.retryQueue), n = null, e !== null && e.memoizedState !== null && e.memoizedState.cachePool !== null && (n = e.memoizedState.cachePool.pool), r = null, t.memoizedState !== null && t.memoizedState.cachePool !== null && (r = t.memoizedState.cachePool.pool), r !== n && (t.flags |= 2048), e !== null && je(Ga), null;
			case 24: return n = null, e !== null && (n = e.memoizedState.cache), t.memoizedState.cache !== n && (t.flags |= 2048), ya(ja), U(t), null;
			case 25: return null;
			case 30: return t.flags |= 33554432, U(t), null;
		}
		throw Error(i(156, t.tag));
	}
	function bl(e, t) {
		switch (na(t), t.tag) {
			case 1: return e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, t) : null;
			case 3: return ya(ja), Le(), e = t.flags, e & 65536 && !(e & 128) ? (t.flags = e & -65537 | 128, t) : null;
			case 26:
			case 27:
			case 5: return ze(t), null;
			case 31:
				if (t.memoizedState !== null) {
					if (Lo(t), t.alternate === null) throw Error(i(340));
					fa();
				}
				return e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, t) : null;
			case 13:
				if (Lo(t), e = t.memoizedState, e !== null && e.dehydrated !== null) {
					if (t.alternate === null) throw Error(i(340));
					fa();
				}
				return e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, t) : null;
			case 19: return Bo(t), e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, e = t.memoizedState, e !== null && (e.rendering = null, e.tail = null), t.flags |= 4, t) : null;
			case 4: return Le(), null;
			case 10: return ya(t.type), null;
			case 22:
			case 23: return Lo(t), Ao(), e !== null && je(Ga), e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, t) : null;
			case 24: return ya(ja), null;
			default: return null;
		}
	}
	function xl(e, t) {
		switch (na(t), t.tag) {
			case 3:
				ya(ja), Le();
				break;
			case 26:
			case 27:
			case 5:
				ze(t);
				break;
			case 4:
				Le();
				break;
			case 31:
				t.memoizedState !== null && Lo(t);
				break;
			case 13:
				Lo(t);
				break;
			case 19:
				Bo(t);
				break;
			case 10:
				ya(t.type);
				break;
			case 22:
			case 23:
				Lo(t), Ao(), e !== null && je(Ga);
				break;
			case 24: ya(ja);
		}
	}
	function Sl(e, t) {
		try {
			var n = t.updateQueue, r = n === null ? null : n.lastEffect;
			if (r !== null) {
				var i = r.next;
				n = i;
				do {
					if ((n.tag & e) === e) {
						r = void 0;
						var a = n.create, o = n.inst;
						r = a(), o.destroy = r;
					}
					n = n.next;
				} while (n !== i);
			}
		} catch (e) {
			Z(t, t.return, e);
		}
	}
	function Cl(e, t, n) {
		try {
			var r = t.updateQueue, i = r === null ? null : r.lastEffect;
			if (i !== null) {
				var a = i.next;
				r = a;
				do {
					if ((r.tag & e) === e) {
						var o = r.inst, s = o.destroy;
						if (s !== void 0) {
							o.destroy = void 0, i = t;
							var c = n, l = s;
							try {
								l();
							} catch (e) {
								Z(i, c, e);
							}
						}
					}
					r = r.next;
				} while (r !== a);
			}
		} catch (e) {
			Z(t, t.return, e);
		}
	}
	function wl(e) {
		var t = e.updateQueue;
		if (t !== null) {
			var n = e.stateNode;
			try {
				To(t, n);
			} catch (t) {
				Z(e, e.return, t);
			}
		}
	}
	function Tl(e, t, n) {
		n.props = Cc(e.type, e.memoizedProps), n.state = e.memoizedState;
		try {
			n.componentWillUnmount();
		} catch (n) {
			Z(e, t, n);
		}
	}
	function El(e, t) {
		try {
			var n = e.ref;
			if (n !== null) {
				switch (e.tag) {
					case 26:
					case 27:
					case 5:
						var r = e.stateNode;
						break;
					case 30:
						var i = e.stateNode, a = vi(e.memoizedProps, i);
						(i.ref === null || i.ref.name !== a) && (i.ref = Pp(a)), r = i.ref;
						break;
					case 7:
						if (e.stateNode === null) {
							var o = new Fp(e);
							h(e.child, !1, Qp, o, void 0, void 0), e.stateNode = o;
						}
						r = e.stateNode;
						break;
					default: r = e.stateNode;
				}
				typeof n == "function" ? e.refCleanup = n(r) : n.current = r;
			}
		} catch (n) {
			Z(e, t, n);
		}
	}
	function Dl(e, t) {
		var n = e.ref, r = e.refCleanup;
		if (n !== null) {
			if (typeof r == "function") try {
				r();
			} catch (n) {
				Z(e, t, n);
			} finally {
				e.refCleanup = null, e = e.alternate, e != null && (e.refCleanup = null);
			}
			else if (typeof n == "function") try {
				n(null);
			} catch (n) {
				Z(e, t, n);
			}
			else n.current = null;
		}
	}
	function Ol(e, t) {
		if ((e.tag === 5 || e.tag === 27 || e.tag === 6) && e.alternate === null && t !== null) for (var n = 0; n < t.length; n++) em(e.stateNode, t[n]);
	}
	function kl(e) {
		for (var t = e.return; t !== null && (Ml(t) && em(e.stateNode, t.stateNode), !jl(t));) t = t.return;
	}
	function Al(e) {
		for (var t = e.return; t !== null && (Ml(t) && tm(e.stateNode, t.stateNode), !jl(t));) t = t.return;
	}
	function jl(e) {
		return e.tag === 5 || e.tag === 3 || e.tag === 27;
	}
	function Ml(e) {
		return e && e.tag === 7 && e.stateNode !== null;
	}
	function Nl(e) {
		var t = e.type, n = e.memoizedProps, r = e.stateNode;
		try {
			switch (t) {
				case "button":
				case "input":
				case "select":
				case "textarea":
					n.autoFocus && r.focus();
					break;
				case "img": n.src ? r.src = n.src : n.srcSet && (r.srcset = n.srcSet);
			}
		} catch (t) {
			Z(e, e.return, t);
		}
	}
	function Pl(e, t, n) {
		try {
			var r = e.stateNode;
			ip(r, e.type, n, t), r[Dt] = t;
		} catch (t) {
			Z(e, e.return, t);
		}
	}
	function Fl(e) {
		return e.tag === 5 || e.tag === 3 || e.tag === 26 || e.tag === 27 && Sp(e.type) || e.tag === 4;
	}
	function Il(e) {
		e: for (;;) {
			for (; e.sibling === null;) {
				if (e.return === null || Fl(e.return)) return null;
				e = e.return;
			}
			for (e.sibling.return = e.return, e = e.sibling; e.tag !== 5 && e.tag !== 6 && e.tag !== 18;) {
				if (e.tag === 27 && Sp(e.type) || e.flags & 2 || e.child === null || e.tag === 4) continue e;
				e.child.return = e, e = e.child;
			}
			if (!(e.flags & 2)) return e.stateNode;
		}
	}
	function Ll(e, t, n, r) {
		var i = e.tag;
		if (i === 5 || i === 6) i = e.stateNode, t ? (n.nodeType === 9 ? n.body : n.nodeName === "HTML" ? n.ownerDocument.body : n).insertBefore(i, t) : (t = n.nodeType === 9 ? n.body : n.nodeName === "HTML" ? n.ownerDocument.body : n, t.appendChild(i), n = n._reactRootContainer, n != null || t.onclick !== null || (t.onclick = bn)), Ol(e, r), I = !0;
		else if (i !== 4 && (i === 27 && (Ol(e, r), r = null, Sp(e.type) && (n = e.stateNode, t = null)), e = e.child, e !== null)) for (Ll(e, t, n, r), e = e.sibling; e !== null;) Ll(e, t, n, r), e = e.sibling;
	}
	function Rl(e, t, n, r) {
		var i = e.tag;
		if (i === 5 || i === 6) i = e.stateNode, t ? n.insertBefore(i, t) : n.appendChild(i), Ol(e, r), I = !0;
		else if (i !== 4 && (i === 27 && (Ol(e, r), r = null, Sp(e.type) && (n = e.stateNode)), e = e.child, e !== null)) for (Rl(e, t, n, r), e = e.sibling; e !== null;) Rl(e, t, n, r), e = e.sibling;
	}
	function zl(e) {
		var t = e.stateNode, n = e.memoizedProps;
		try {
			for (var r = e.type, i = t.attributes; i.length;) t.removeAttributeNode(i[0]);
			np(t, r, n), t[P] = e, t[Dt] = n;
		} catch (t) {
			Z(e, e.return, t);
		}
	}
	var Bl = !1, Vl = null;
	function Hl(e) {
		(e.tag === 30 || e.subtreeFlags & 33554432) && (Bl = !0);
	}
	var Ul = null;
	function Wl() {
		var e = Ul;
		return Ul = null, e;
	}
	var Gl = 0;
	function Kl(e, t, n, r, i) {
		return Gl = 0, ql(e.child, t, n, r, i);
	}
	function ql(e, t, n, r, i) {
		for (var a = !1; e !== null;) {
			if (e.tag === 5) {
				var o = e.stateNode;
				if (r !== null) {
					var s = Op(o);
					r.push(s), s.view && (a = !0);
				} else a || Op(o).view && (a = !0);
				Bl = !0, Tp(o, Gl === 0 ? t : t + "_" + Gl, n), Gl++;
			} else e.tag === 22 && e.memoizedState !== null || e.tag === 30 && i || ql(e.child, t, n, r, i) && (a = !0);
			e = e.sibling;
		}
		return a;
	}
	function Jl(e, t) {
		for (; e !== null;) e.tag === 5 ? Ep(e.stateNode, e.memoizedProps) : e.tag === 22 && e.memoizedState !== null || e.tag === 30 && t || Jl(e.child, t), e = e.sibling;
	}
	function Yl(e) {
		if (e.subtreeFlags & 18874368) for (e = e.child; e !== null;) {
			if ((e.tag !== 22 || e.memoizedState === null) && (Yl(e), e.tag === 30 && e.flags & 18874368 && e.stateNode.paired)) {
				var t = e.memoizedProps;
				if (t.name == null || t.name === "auto") throw Error(i(544));
				var n = t.name;
				t = bi(t.default, t.share), t !== "none" && (Kl(e, n, t, null, !1) || Jl(e.child, !1));
			}
			e = e.sibling;
		}
	}
	function Xl(e, t) {
		if (e.tag === 30) {
			var n = e.stateNode, r = e.memoizedProps, i = vi(r, n), a = bi(r.default, n.paired ? r.share : r.enter);
			a === "none" ? Yl(e) : Kl(e, i, a, null, !1) ? (Yl(e), n.paired || t || Nd(e, r.onEnter)) : Jl(e.child, !1);
		} else if (e.subtreeFlags & 33554432) for (e = e.child; e !== null;) Xl(e, t), e = e.sibling;
		else Yl(e);
	}
	function Zl(e) {
		if (Vl !== null && Vl.size !== 0) {
			var t = Vl;
			if (e.subtreeFlags & 18874368) for (e = e.child; e !== null;) {
				if (e.tag !== 22 || e.memoizedState === null) {
					if (e.tag === 30 && e.flags & 18874368) {
						var n = e.memoizedProps, r = n.name;
						if (r != null && r !== "auto") {
							var i = t.get(r);
							if (i !== void 0) {
								var a = bi(n.default, n.share);
								if (a !== "none" && (Kl(e, r, a, null, !1) ? (a = e.stateNode, i.paired = a, a.paired = i, Nd(e, n.onShare)) : Jl(e.child, !1)), t.delete(r), t.size === 0) break;
							}
						}
					}
					Zl(e);
				}
				e = e.sibling;
			}
		}
	}
	function Ql(e) {
		if (e.tag === 30) {
			var t = e.memoizedProps, n = vi(t, e.stateNode), r = Vl === null ? void 0 : Vl.get(n), i = bi(t.default, r === void 0 ? t.exit : t.share);
			i !== "none" && (Kl(e, n, i, null, !1) ? r === void 0 ? Nd(e, t.onExit) : (i = e.stateNode, r.paired = i, i.paired = r, Vl.delete(n), Nd(e, t.onShare)) : Jl(e.child, !1)), Vl !== null && Zl(e);
		} else if (e.subtreeFlags & 33554432) for (e = e.child; e !== null;) Ql(e), e = e.sibling;
		else Vl !== null && Zl(e);
	}
	function $l(e) {
		for (e = e.child; e !== null;) {
			if (e.tag === 30) {
				var t = e.memoizedProps, n = vi(t, e.stateNode);
				t = bi(t.default, t.update), e.flags &= -5, t !== "none" && Kl(e, n, t, e.memoizedState = [], !1);
			} else e.subtreeFlags & 33554432 && $l(e);
			e = e.sibling;
		}
	}
	function eu(e) {
		if (e.subtreeFlags & 18874368) for (e = e.child; e !== null;) {
			if (e.tag !== 22 || e.memoizedState === null) {
				if (e.tag === 30 && e.flags & 18874368) {
					var t = e.stateNode;
					t.paired !== null && (t.paired = null, Jl(e.child, !1));
				}
				eu(e);
			}
			e = e.sibling;
		}
	}
	function tu(e) {
		if (e.tag === 30) e.stateNode.paired = null, Jl(e.child, !1), eu(e);
		else if (e.subtreeFlags & 33554432) for (e = e.child; e !== null;) tu(e), e = e.sibling;
		else eu(e);
	}
	function nu(e) {
		for (e = e.child; e !== null;) e.tag === 30 ? Jl(e.child, !1) : e.subtreeFlags & 33554432 && nu(e), e = e.sibling;
	}
	function ru(e, t, n, r, i, a, o) {
		for (var s = !1; t !== null;) {
			if (t.tag === 5) {
				var c = t.stateNode;
				if (a !== null && Gl < a.length) {
					var l = a[Gl], u = Op(c);
					(l.view || u.view) && (s = !0);
					var d;
					if (d = !(e.flags & 4)) {
						if (u.clip) d = !0;
						else {
							d = l.rect;
							var f = u.rect;
							d = d.y !== f.y || d.x !== f.x || d.height !== f.height || d.width !== f.width;
						}
					}
					d && (e.flags |= 4), u.abs ? u = !l.abs : (l = l.rect, u = u.rect, u = l.height !== u.height || l.width !== u.width), u && (e.flags |= 32);
				} else e.flags |= 32;
				e.flags & 4 && Tp(c, Gl === 0 ? n : n + "_" + Gl, i), s && e.flags & 4 || (Ul === null && (Ul = []), Ul.push(c, Gl === 0 ? r : r + "_" + Gl, t.memoizedProps)), Gl++;
			} else (t.tag !== 22 || t.memoizedState === null) && (t.tag === 30 && o ? e.flags |= t.flags & 32 : ru(e, t.child, n, r, i, a, o) && (s = !0));
			t = t.sibling;
		}
		return s;
	}
	function iu(e, t) {
		for (e = e.child; e !== null;) {
			if (e.tag === 30) {
				var n = e.memoizedProps, r = e.stateNode, i = vi(n, r), a = bi(n.default, n.update);
				if (t) {
					r = r.clones;
					var o = r === null ? null : r.map(kp);
				} else o = e.memoizedState, e.memoizedState = null;
				r = e;
				var s = e.child;
				Gl = 0, i = ru(r, s, i, i, a, o, !1), e.flags & 4 && i && (t || Nd(e, n.onUpdate));
			} else e.subtreeFlags & 33554432 && iu(e, t);
			e = e.sibling;
		}
	}
	var au = !1, W = !1, ou = !1, su = !1, cu = typeof WeakSet == "function" ? WeakSet : Set, lu = null, uu = !1, du = !1, fu = !1, pu = !1;
	function mu(e, t, n) {
		if (e = e.containerInfo, sp = gh, e = Jr(e), Yr(e)) {
			if ("selectionStart" in e) var r = {
				start: e.selectionStart,
				end: e.selectionEnd
			};
			else e: {
				r = (r = e.ownerDocument) && r.defaultView || window;
				var i = r.getSelection && r.getSelection();
				if (i && i.rangeCount !== 0) {
					r = i.anchorNode;
					var a = i.anchorOffset, o = i.focusNode;
					i = i.focusOffset;
					try {
						r.nodeType, o.nodeType;
					} catch {
						r = null;
						break e;
					}
					var s = 0, c = -1, l = -1, u = 0, d = 0, f = e, p = null;
					t: for (;;) {
						for (var m; f !== r || a !== 0 && f.nodeType !== 3 || (c = s + a), f !== o || i !== 0 && f.nodeType !== 3 || (l = s + i), f.nodeType === 3 && (s += f.nodeValue.length), (m = f.firstChild) !== null;) p = f, f = m;
						for (;;) {
							if (f === e) break t;
							if (p === r && ++u === a && (c = s), p === o && ++d === i && (l = s), (m = f.nextSibling) !== null) break;
							f = p, p = f.parentNode;
						}
						f = m;
					}
					r = c === -1 || l === -1 ? null : {
						start: c,
						end: l
					};
				} else r = null;
			}
			r ||= {
				start: 0,
				end: 0
			};
		} else r = null;
		for (cp = {
			focusedElem: e,
			selectionRange: r
		}, gh = !1, n = (n & 335544064) === n, lu = t, t = n ? 9270 : 1024; lu !== null;) {
			if (e = lu, n && (r = e.deletions, r !== null)) for (a = 0; a < r.length; a++) n && Ql(r[a]);
			if (e.alternate === null && e.flags & 2) n && Hl(e), hu(n);
			else {
				if (e.tag === 22) {
					if (r = e.alternate, e.memoizedState !== null) {
						r !== null && r.memoizedState === null && n && Ql(r), hu(n);
						continue;
					}
					if (r !== null && r.memoizedState !== null) {
						n && Hl(e), hu(n);
						continue;
					}
				}
				r = e.child, (e.subtreeFlags & t) !== 0 && r !== null ? (r.return = e, lu = r) : (n && $l(e), hu(n));
			}
		}
		Vl = null;
	}
	function hu(e) {
		for (; lu !== null;) {
			var t = lu, n = e, r = t.alternate, a = t.flags;
			switch (t.tag) {
				case 0:
				case 11:
				case 15: break;
				case 1:
					if (a & 1024 && r !== null) {
						n = void 0, a = r.memoizedProps, r = r.memoizedState;
						var o = t.stateNode;
						try {
							var s = Cc(t.type, a);
							n = o.getSnapshotBeforeUpdate(s, r), o.__reactInternalSnapshotBeforeUpdate = n;
						} catch (e) {
							Z(t, t.return, e);
						}
					}
					break;
				case 3:
					if (a & 1024) {
						if (r = t.stateNode.containerInfo, n = r.nodeType, n === 9) nm(r);
						else if (n === 1) switch (r.nodeName) {
							case "HEAD":
							case "HTML":
							case "BODY":
								nm(r);
								break;
							default: r.textContent = "";
						}
					}
					break;
				case 5:
				case 26:
				case 27:
				case 6:
				case 4:
				case 17: break;
				case 30:
					n && r !== null && (n = vi(r.memoizedProps, r.stateNode), a = t.memoizedProps, a = bi(a.default, a.update), a !== "none" && Kl(r, n, a, r.memoizedState = [], !0));
					break;
				default: if (a & 1024) throw Error(i(163));
			}
			if (r = t.sibling, r !== null) {
				r.return = t.return, lu = r;
				break;
			}
			lu = t.return;
		}
	}
	function gu(e, t, n) {
		var r = n.flags;
		switch (n.tag) {
			case 0:
			case 11:
			case 15:
				Fu(e, n), r & 4 && Sl(5, n);
				break;
			case 1:
				if (Fu(e, n), r & 4) {
					if (e = n.stateNode, t === null) try {
						e.componentDidMount();
					} catch (e) {
						Z(n, n.return, e);
					}
					else {
						var i = Cc(n.type, t.memoizedProps);
						t = t.memoizedState;
						try {
							e.componentDidUpdate(i, t, e.__reactInternalSnapshotBeforeUpdate);
						} catch (e) {
							Z(n, n.return, e);
						}
					}
				}
				r & 64 && wl(n), r & 512 && El(n, n.return);
				break;
			case 3:
				if (Fu(e, n), r & 64 && (e = n.updateQueue, e !== null)) {
					if (t = null, n.child !== null) switch (n.child.tag) {
						case 27:
						case 5:
						case 1: t = n.child.stateNode;
					}
					try {
						To(e, t);
					} catch (e) {
						Z(n, n.return, e);
					}
				}
				break;
			case 27: t === null && r & 4 && zl(n);
			case 26:
			case 5:
				Fu(e, n), t === null && r & 4 && Nl(n), r & 512 && El(n, n.return);
				break;
			case 12:
				Fu(e, n);
				break;
			case 31:
				Fu(e, n), r & 4 && wu(e, n);
				break;
			case 13:
				Fu(e, n), r & 4 && Tu(e, n), r & 64 && (e = n.memoizedState, e !== null && (e = e.dehydrated, e !== null && (n = _f.bind(null, n), cm(e, n))));
				break;
			case 22:
				if (r = n.memoizedState !== null || au, !r) {
					var a = t !== null && t.memoizedState !== null || W;
					t = au, i = W, au = r, (W = a) && !i ? (r = 2, n.subtreeFlags & 8772 && (r |= 1), Lu(e, n, r)) : Fu(e, n), au = t, W = i;
				}
				break;
			case 30:
				Fu(e, n), r & 512 && El(n, n.return);
				break;
			case 7: r & 512 && El(n, n.return);
			default: Fu(e, n);
		}
	}
	function _u(e, t) {
		for (e = e.child; e !== null;) vu(e, t), e = e.sibling;
	}
	function vu(e, t) {
		switch (e.tag) {
			case 5:
			case 26:
				try {
					var n = e.stateNode;
					if (t) {
						var r = n.style;
						typeof r.setProperty == "function" ? r.setProperty("display", "none", "important") : r.display = "none";
					} else {
						var i = e.stateNode, a = e.memoizedProps.style, o = a != null && a.hasOwnProperty("display") ? a.display : null;
						i.style.display = o == null || typeof o == "boolean" ? "" : ("" + o).trim();
					}
				} catch (t) {
					Z(e, e.return, t);
				}
				yu(e, t);
				break;
			case 6:
				try {
					e.stateNode.nodeValue = t ? "" : e.memoizedProps, I = !0;
				} catch (t) {
					Z(e, e.return, t);
				}
				break;
			case 18:
				try {
					var s = e.stateNode;
					t ? wp(s, !0) : wp(e.stateNode, !1);
				} catch (t) {
					Z(e, e.return, t);
				}
				break;
			case 22:
			case 23:
				e.memoizedState === null && _u(e, t);
				break;
			default: _u(e, t);
		}
	}
	function yu(e, t) {
		if (e.subtreeFlags & 67108864) for (e = e.child; e !== null;) {
			e: {
				var n = e, r = t;
				switch (n.tag) {
					case 4:
						vu(n, r);
						break e;
					case 22:
						n.memoizedState === null && yu(n, r);
						break e;
					default: yu(n, r);
				}
			}
			e = e.sibling;
		}
	}
	function bu(e) {
		var t = e.alternate;
		t !== null && (e.alternate = null, bu(t)), e.child = null, e.deletions = null, e.sibling = null, e.tag === 5 && (t = e.stateNode, t !== null && Ft(t)), e.stateNode = null, e.return = null, e.dependencies = null, e.memoizedProps = null, e.memoizedState = null, e.pendingProps = null, e.stateNode = null, e.updateQueue = null;
	}
	var G = null, xu = !1;
	function Su(e, t, n) {
		for (n = n.child; n !== null;) Cu(e, t, n), n = n.sibling;
	}
	function Cu(e, t, n) {
		if (N && typeof N.onCommitFiberUnmount == "function") try {
			N.onCommitFiberUnmount(tt, n);
		} catch {}
		switch (n.tag) {
			case 26:
				W || Dl(n, t), Su(e, t, n), n.memoizedState ? n.memoizedState.count-- : n.stateNode && !W && (n = n.stateNode, n.parentNode.removeChild(n));
				break;
			case 27:
				W || Dl(n, t), Al(n);
				var r = G, i = xu;
				Sp(n.type) && (G = n.stateNode, xu = !1), Su(e, t, n), gm(n.stateNode, n.type, n.memoizedProps), G = r, xu = i;
				break;
			case 5: W || Dl(n, t), Al(n);
			case 6:
				if (n.tag === 6 && Al(n), r = G, i = xu, G = null, Su(e, t, n), G = r, xu = i, G !== null) {
					if (xu) try {
						(G.nodeType === 9 ? G.body : G.nodeName === "HTML" ? G.ownerDocument.body : G).removeChild(n.stateNode), I = !0;
					} catch (e) {
						Z(n, t, e);
					}
					else try {
						G.removeChild(n.stateNode), I = !0;
					} catch (e) {
						Z(n, t, e);
					}
				}
				break;
			case 18:
				G !== null && (xu ? (e = G, Cp(e.nodeType === 9 ? e.body : e.nodeName === "HTML" ? e.ownerDocument.body : e, n.stateNode), Hh(e)) : Cp(G, n.stateNode));
				break;
			case 4:
				r = G, i = xu, G = n.stateNode.containerInfo, xu = !0, Su(e, t, n), G = r, xu = i;
				break;
			case 0:
			case 11:
			case 14:
			case 15:
				Cl(2, n, t), W || Cl(4, n, t), Su(e, t, n);
				break;
			case 1:
				W || (Dl(n, t), r = n.stateNode, typeof r.componentWillUnmount == "function" && Tl(n, t, r)), Su(e, t, n);
				break;
			case 21:
				Su(e, t, n);
				break;
			case 22:
				W = (r = W) || n.memoizedState !== null, Su(e, t, n), W = r;
				break;
			case 30:
				Dl(n, t), Su(e, t, n);
				break;
			case 7:
				W || Dl(n, t), Su(e, t, n);
				break;
			default: Su(e, t, n);
		}
	}
	function wu(e, t) {
		if (t.memoizedState === null && (e = t.alternate, e !== null && (e = e.memoizedState, e !== null))) {
			e = e.dehydrated;
			try {
				Hh(e);
			} catch (e) {
				Z(t, t.return, e);
			}
		}
	}
	function Tu(e, t) {
		if (t.memoizedState === null && (e = t.alternate, e !== null && (e = e.memoizedState, e !== null && (e = e.dehydrated, e !== null)))) try {
			Hh(e);
		} catch (e) {
			Z(t, t.return, e);
		}
	}
	function Eu(e) {
		switch (e.tag) {
			case 31:
			case 13:
			case 19:
				var t = e.stateNode;
				return t === null && (t = e.stateNode = new cu()), t;
			case 22: return e = e.stateNode, t = e._retryCache, t === null && (t = e._retryCache = new cu()), t;
			default: throw Error(i(435, e.tag));
		}
	}
	function Du(e, t) {
		var n = Eu(e);
		t.forEach(function(t) {
			if (!n.has(t)) {
				n.add(t);
				var r = vf.bind(null, e, t);
				t.then(r, r);
			}
		});
	}
	function Ou(e, t, n) {
		var r = t.deletions;
		if (r !== null) for (var a = 0; a < r.length; a++) {
			var o = r[a], s = e, c = t, l = c;
			e: for (; l !== null;) {
				switch (l.tag) {
					case 27:
						if (Sp(l.type)) {
							G = l.stateNode, xu = !1;
							break e;
						}
						break;
					case 5:
						G = l.stateNode, xu = !1;
						break e;
					case 3:
					case 4:
						G = l.stateNode.containerInfo, xu = !0;
						break e;
				}
				l = l.return;
			}
			if (G === null) throw Error(i(160));
			Cu(s, c, o), G = null, xu = !1, s = o.alternate, s !== null && (s.return = null), o.return = null;
		}
		if (t.subtreeFlags & 13886) for (t = t.child; t !== null;) Au(t, e, n), t = t.sibling;
	}
	var ku = null;
	function Au(e, t, n) {
		var r = e.alternate, a = e.flags;
		switch (e.tag) {
			case 0:
			case 11:
			case 14:
			case 15:
				if (a & 4 && (r = e.updateQueue, r = r === null ? null : r.events, r !== null)) for (var o = 0; o < r.length; o++) {
					var s = r[o];
					s.ref.impl = s.nextImpl;
				}
				Ou(t, e, n), ju(e), a & 4 && (Cl(3, e, e.return), Sl(3, e), Cl(5, e, e.return));
				break;
			case 1:
				Ou(t, e, n), ju(e), a & 512 && (W || r === null || Dl(r, r.return)), a & 64 && au && (e = e.updateQueue, e !== null && (t = e.callbacks, t !== null && (n = e.shared.hiddenCallbacks, e.shared.hiddenCallbacks = n === null ? t : n.concat(t))));
				break;
			case 26:
				if (o = ku, Ou(t, e, n), ju(e), a & 512 && (W || r === null || Dl(r, r.return)), a & 4) {
					if (a = r === null ? null : r.memoizedState, n = e.memoizedState, r === null) {
						if (n === null) {
							if (e.stateNode === null) {
								if (au) e.stateNode = fp(e.type, e.memoizedProps, t.containerInfo, e);
								else {
									e: {
										t = e.type, n = e.memoizedProps, a = o.ownerDocument || o;
										t: switch (t) {
											case "title":
												r = a.getElementsByTagName("title")[0], (!r || r[Nt] || r[P] || r.namespaceURI === "http://www.w3.org/2000/svg" || r.hasAttribute("itemprop")) && (r = a.createElement(t), a.head.insertBefore(r, a.querySelector("head > title"))), np(r, t, n), r[P] = e, Bt(r), t = r;
												break e;
											case "link":
												if (o = Gm("link", "href", a).get(t + (n.href || ""))) {
													for (s = 0; s < o.length; s++) if (r = o[s], r.getAttribute("href") === (n.href == null || n.href === "" ? null : n.href) && r.getAttribute("rel") === (n.rel == null ? null : n.rel) && r.getAttribute("title") === (n.title == null ? null : n.title) && r.getAttribute("crossorigin") === (n.crossOrigin == null ? null : n.crossOrigin)) {
														o.splice(s, 1);
														break t;
													}
												}
												r = a.createElement(t), np(r, t, n), a.head.appendChild(r);
												break;
											case "meta":
												if (o = Gm("meta", "content", a).get(t + (n.content || ""))) {
													for (s = 0; s < o.length; s++) if (r = o[s], r.getAttribute("content") === (n.content == null ? null : "" + n.content) && r.getAttribute("name") === (n.name == null ? null : n.name) && r.getAttribute("property") === (n.property == null ? null : n.property) && r.getAttribute("http-equiv") === (n.httpEquiv == null ? null : n.httpEquiv) && r.getAttribute("charset") === (n.charSet == null ? null : n.charSet)) {
														o.splice(s, 1);
														break t;
													}
												}
												r = a.createElement(t), np(r, t, n), a.head.appendChild(r);
												break;
											default: throw Error(i(468, t));
										}
										r[P] = e, Bt(r), t = r;
									}
									e.stateNode = t;
								}
							} else au || Km(o, e.type, e.stateNode);
						} else e.stateNode = Bm(o, n, e.memoizedProps);
					} else a === n ? n === null && e.stateNode !== null && Pl(e, e.memoizedProps, r.memoizedProps) : (a === null ? (t = r.stateNode, t === null || W || t.parentNode.removeChild(t)) : a.count--, n === null ? au || Km(o, e.type, e.stateNode) : Bm(o, n, e.memoizedProps));
				}
				break;
			case 27:
				Ou(t, e, n), ju(e), a & 512 && (W || r === null || Dl(r, r.return)), r !== null && a & 4 && Pl(e, e.memoizedProps, r.memoizedProps);
				break;
			case 5:
				if (o = ou, ou = !1, Ou(t, e, n), ou = o, ju(e), a & 512 && (W || r === null || Dl(r, r.return)), e.flags & 32) {
					t = e.stateNode;
					try {
						pn(t, ""), I = !0;
					} catch (t) {
						Z(e, e.return, t);
					}
				}
				a & 4 && e.stateNode != null && (t = e.memoizedProps, Pl(e, t, r === null ? t : r.memoizedProps)), a & 1024 && (su = !0);
				break;
			case 6:
				if (Ou(t, e, n), ju(e), a & 4) {
					if (e.stateNode === null) throw Error(i(162));
					t = e.memoizedProps, n = e.stateNode;
					try {
						n.nodeValue = t, I = !0;
					} catch (t) {
						Z(e, e.return, t);
					}
				}
				break;
			case 3:
				if (I = !1, Wm = null, o = ku, ku = bm(t.containerInfo), Ou(t, e, n), ku = o, ju(e), a & 4 && r !== null && r.memoizedState.isDehydrated) try {
					Hh(t.containerInfo);
				} catch (t) {
					Z(e, e.return, t);
				}
				su && (su = !1, Mu(e)), I = !1;
				break;
			case 4:
				a = ou, ou = au, r = Yt(), o = ku, ku = bm(e.stateNode.containerInfo), Ou(t, e, n), ju(e), ku = o, I && du && (fu = !0), I = r, ou = a;
				break;
			case 12:
				Ou(t, e, n), ju(e);
				break;
			case 31:
				Ou(t, e, n), ju(e), a & 4 && (t = e.updateQueue, t !== null && (e.updateQueue = null, Du(e, t)));
				break;
			case 13:
				Ou(t, e, n), ju(e), e.child.flags & 8192 && e.memoizedState !== null != (r !== null && r.memoizedState !== null) && (md = j()), a & 4 && (t = e.updateQueue, t !== null && (e.updateQueue = null, Du(e, t)));
				break;
			case 22:
				o = e.memoizedState !== null, s = r !== null && r.memoizedState !== null;
				var c = au, l = W, u = ou;
				au = c || o, ou = u || o, W = l || s, Ou(t, e, n), W = l, ou = u, au = c, ju(e), a & 8192 && (t = e.stateNode, t._visibility = o ? t._visibility & -2 : t._visibility | 1, !o || r === null || s || au || W || (t = s || W, n = au, r = W, au = o || au, W = t, Iu(e, 2), au = n, W = r), !o && ou || _u(e, o)), a & 4 && (t = e.updateQueue, t !== null && (n = t.retryQueue, n !== null && (t.retryQueue = null, Du(e, n))));
				break;
			case 19:
				Ou(t, e, n), ju(e), a & 4 && (t = e.updateQueue, t !== null && (e.updateQueue = null, Du(e, t)));
				break;
			case 30:
				a & 512 && (W || r === null || Dl(r, r.return)), a = Yt(), o = du, s = (n & 335544064) === n, c = e.memoizedProps, du = s && bi(c.default, c.update) !== "none", Ou(t, e, n), ju(e), s && r !== null && I && (e.flags |= 4), du = o, I = a;
				break;
			case 21: break;
			case 7: a & 512 && (W || r === null || Dl(r, r.return)), r && r.stateNode !== null && (r.stateNode._fragmentFiber = e);
			default: Ou(t, e, n), ju(e);
		}
	}
	function ju(e) {
		var t = e.flags;
		if (t & 2) {
			try {
				for (var n, r = e.return; r !== null;) {
					if (Fl(r)) {
						n = r;
						break;
					}
					r = r.return;
				}
				r = null;
				for (var a = e.return; a !== null;) {
					if (Ml(a)) {
						var o = a.stateNode;
						r === null ? r = [o] : r.push(o);
					}
					if (jl(a)) break;
					a = a.return;
				}
				var s = r;
				if (n == null) throw Error(i(160));
				switch (n.tag) {
					case 27:
						var c = n.stateNode;
						Rl(e, Il(e), c, s);
						break;
					case 5:
						var l = n.stateNode;
						n.flags & 32 && (pn(l, ""), n.flags &= -33), Rl(e, Il(e), l, s);
						break;
					case 3:
					case 4:
						var u = n.stateNode.containerInfo;
						Ll(e, Il(e), u, s);
						break;
					default: throw Error(i(161));
				}
			} catch (t) {
				Z(e, e.return, t);
			}
			e.flags &= -3;
		}
		t & 4096 && (e.flags &= -4097);
	}
	function Mu(e) {
		if (e.subtreeFlags & 1024) for (e = e.child; e !== null;) {
			var t = e;
			Mu(t), t.tag === 5 && t.flags & 1024 && (t = t.stateNode, gh = !0, t.reset(), gh = !1), e = e.sibling;
		}
	}
	function Nu(e, t) {
		if (t.subtreeFlags & 9270) for (t = t.child; t !== null;) Pu(t, e), t = t.sibling;
		else iu(t, !1);
	}
	function Pu(e, t) {
		var n = e.alternate;
		if (n === null) Xl(e, !1);
		else switch (e.tag) {
			case 3:
				if (pu = uu = !1, Wl(), Nu(t, e), !uu && !fu) {
					if (e = Ul, e !== null) for (var r = 0; r < e.length; r += 3) {
						n = e[r];
						var i = e[r + 1];
						Ep(n, e[r + 2]), n = n.ownerDocument.documentElement, n !== null && n.animate({
							opacity: [0, 0],
							pointerEvents: ["none", "none"]
						}, {
							duration: 0,
							fill: "forwards",
							pseudoElement: "::view-transition-group(" + i + ")"
						});
					}
					e = t.containerInfo, e = e.nodeType === 9 ? e.documentElement : e.ownerDocument.documentElement, e !== null && e.style.viewTransitionName === "" && (e.style.viewTransitionName = "none", e.animate({
						opacity: [0, 0],
						pointerEvents: ["none", "none"]
					}, {
						duration: 0,
						fill: "forwards",
						pseudoElement: "::view-transition-group(root)"
					}), e.animate({
						width: [0, 0],
						height: [0, 0]
					}, {
						duration: 0,
						fill: "forwards",
						pseudoElement: "::view-transition"
					})), pu = !0;
				}
				Ul = null;
				break;
			case 5:
				Nu(t, e);
				break;
			case 4:
				r = uu, uu = !1, Nu(t, e), uu && (fu = !0), uu = r;
				break;
			case 22:
				e.memoizedState === null && (n.memoizedState === null ? Nu(t, e) : Xl(e, !1));
				break;
			case 30:
				r = uu, i = Wl(), uu = !1, Nu(t, e), uu && (e.flags |= 4);
				var a = e.memoizedProps, o = e.stateNode;
				t = vi(a, o), o = vi(n.memoizedProps, o);
				var s = bi(a.default, a.update);
				s === "none" ? t = !1 : (a = n.memoizedState, n.memoizedState = null, n = e.child, Gl = 0, t = ru(e, n, t, o, s, a, !0), Gl !== (a === null ? 0 : a.length) && (e.flags |= 32)), e.flags & 4 && t ? (Nd(e, e.memoizedProps.onUpdate), Ul = i) : i !== null && (i.push.apply(i, Ul), Ul = i), uu = e.flags & 32 ? !0 : r;
				break;
			default: Nu(t, e);
		}
	}
	function Fu(e, t) {
		if (t.subtreeFlags & 8772) for (t = t.child; t !== null;) gu(e, t.alternate, t), t = t.sibling;
	}
	function Iu(e, t) {
		for (e = e.child; e !== null;) {
			var n = e, r = t;
			switch (n.tag) {
				case 0:
				case 11:
				case 14:
				case 15:
					Cl(4, n, n.return), Iu(n, r);
					break;
				case 1:
					Dl(n, n.return);
					var i = n.stateNode;
					typeof i.componentWillUnmount == "function" && Tl(n, n.return, i), Iu(n, r);
					break;
				case 27: r & 2 && gm(n.stateNode, n.type, n.memoizedProps);
				case 5:
					Dl(n, n.return), n.tag !== 5 && n.tag !== 27 || Al(n), Iu(n, r);
					break;
				case 6:
					Al(n);
					break;
				case 26:
					Dl(n, n.return), i = n.stateNode, n.memoizedState !== null || i === null || W || i.parentNode.removeChild(i), Iu(n, r);
					break;
				case 22:
					n.memoizedState === null && Iu(n, r);
					break;
				case 30:
					Dl(n, n.return), Iu(n, r);
					break;
				case 7: Dl(n, n.return);
				default: Iu(n, r);
			}
			e = e.sibling;
		}
	}
	function Lu(e, t, n) {
		for (n = t.subtreeFlags & 8772 ? n : n & -2, t = t.child; t !== null;) {
			var r = t.alternate, i = e, a = t, o = a.flags, s = !!(n & 1);
			switch (a.tag) {
				case 0:
				case 11:
				case 15:
					Lu(i, a, n), Sl(4, a);
					break;
				case 1:
					if (Lu(i, a, n), r = a, i = r.stateNode, typeof i.componentDidMount == "function") try {
						i.componentDidMount();
					} catch (e) {
						Z(r, r.return, e);
					}
					if (r = a, i = r.updateQueue, i !== null) {
						var c = r.stateNode;
						try {
							var l = i.shared.hiddenCallbacks;
							if (l !== null) for (i.shared.hiddenCallbacks = null, i = 0; i < l.length; i++) wo(l[i], c);
						} catch (e) {
							Z(r, r.return, e);
						}
					}
					s && o & 64 && wl(a), El(a, a.return);
					break;
				case 27: n & 2 && zl(a);
				case 5:
					a.tag !== 5 && a.tag !== 27 || kl(a), Lu(i, a, n), s && r === null && o & 4 && Nl(a), El(a, a.return);
					break;
				case 6:
					kl(a);
					break;
				case 26:
					c = a.stateNode, a.memoizedState !== null || c === null || au || Km(bm(c.ownerDocument), a.type, c), Lu(i, a, n), s && r === null && o & 4 && Nl(a), El(a, a.return);
					break;
				case 12:
					Lu(i, a, n);
					break;
				case 31:
					Lu(i, a, n), s && o & 4 && wu(i, a);
					break;
				case 13:
					Lu(i, a, n), s && o & 4 && Tu(i, a);
					break;
				case 22:
					a.memoizedState === null && Lu(i, a, n), El(a, a.return);
					break;
				case 30:
					Lu(i, a, n), El(a, a.return);
					break;
				case 7: El(a, a.return);
				default: Lu(i, a, n);
			}
			t = t.sibling;
		}
	}
	function Ru(e, t) {
		var n = null;
		e !== null && e.memoizedState !== null && e.memoizedState.cachePool !== null && (n = e.memoizedState.cachePool.pool), e = null, t.memoizedState !== null && t.memoizedState.cachePool !== null && (e = t.memoizedState.cachePool.pool), e !== n && (e != null && e.refCount++, n != null && Na(n));
	}
	function zu(e, t) {
		e = null, t.alternate !== null && (e = t.alternate.memoizedState.cache), t = t.memoizedState.cache, t !== e && (t.refCount++, e != null && Na(e));
	}
	function Bu(e, t, n, r) {
		var i = (n & 335544064) === n;
		if (t.subtreeFlags & (i ? 10262 : 10256)) for (t = t.child; t !== null;) Vu(e, t, n, r), t = t.sibling;
		else i && nu(t);
	}
	function Vu(e, t, n, r) {
		var i = (n & 335544064) === n;
		i && t.alternate === null && t.return !== null && t.return.alternate !== null && tu(t);
		var a = t.flags;
		switch (t.tag) {
			case 0:
			case 11:
			case 15:
				Bu(e, t, n, r), a & 2048 && Sl(9, t);
				break;
			case 1:
				Bu(e, t, n, r);
				break;
			case 3:
				Bu(e, t, n, r), i && pu && (e = e.containerInfo, e = e.nodeType === 9 ? e.body : e.nodeName === "HTML" ? e.ownerDocument.body : e, e.style.viewTransitionName === "root" && (e.style.viewTransitionName = ""), e = e.ownerDocument.documentElement, e !== null && e.style.viewTransitionName === "none" && (e.style.viewTransitionName = "")), a & 2048 && (a = null, t.alternate !== null && (a = t.alternate.memoizedState.cache), t = t.memoizedState.cache, t !== a && (t.refCount++, a != null && Na(a)));
				break;
			case 12:
				if (a & 2048) {
					Bu(e, t, n, r), a = t.stateNode;
					try {
						var o = t.memoizedProps, s = o.id, c = o.onPostCommit;
						typeof c == "function" && c(s, t.alternate === null ? "mount" : "update", a.passiveEffectDuration, -0);
					} catch (e) {
						Z(t, t.return, e);
					}
				} else Bu(e, t, n, r);
				break;
			case 31:
			case 13:
				Bu(e, t, n, r);
				break;
			case 23: break;
			case 22:
				o = t.stateNode, s = t.alternate, t.memoizedState === null ? (i && s !== null && s.memoizedState !== null && tu(t), o._visibility & 2 ? Bu(e, t, n, r) : (o._visibility |= 2, Hu(e, t, n, r, !!(t.subtreeFlags & 10256) || !1))) : (i && s !== null && s.memoizedState === null && tu(s), o._visibility & 2 ? Bu(e, t, n, r) : Uu(e, t)), a & 2048 && Ru(s, t);
				break;
			case 24:
				Bu(e, t, n, r), a & 2048 && zu(t.alternate, t);
				break;
			case 30:
				i && (a = t.alternate, a !== null && (Jl(a.child, !0), Jl(t.child, !0))), Bu(e, t, n, r);
				break;
			default: Bu(e, t, n, r);
		}
	}
	function Hu(e, t, n, r, i) {
		for (i &&= !!(t.subtreeFlags & 10256) || !1, t = t.child; t !== null;) {
			var a = e, o = t, s = n, c = r, l = o.flags;
			switch (o.tag) {
				case 0:
				case 11:
				case 15:
					Hu(a, o, s, c, i), Sl(8, o);
					break;
				case 23: break;
				case 22:
					var u = o.stateNode;
					o.memoizedState === null ? (u._visibility |= 2, Hu(a, o, s, c, i)) : u._visibility & 2 ? Hu(a, o, s, c, i) : Uu(a, o), i && l & 2048 && Ru(o.alternate, o);
					break;
				case 24:
					Hu(a, o, s, c, i), i && l & 2048 && zu(o.alternate, o);
					break;
				default: Hu(a, o, s, c, i);
			}
			t = t.sibling;
		}
	}
	function Uu(e, t) {
		if (t.subtreeFlags & 10256) for (t = t.child; t !== null;) {
			var n = e, r = t, i = r.flags;
			switch (r.tag) {
				case 22:
					Uu(n, r), i & 2048 && Ru(r.alternate, r);
					break;
				case 24:
					Uu(n, r), i & 2048 && zu(r.alternate, r);
					break;
				default: Uu(n, r);
			}
			t = t.sibling;
		}
	}
	var Wu = 8192;
	function Gu(e, t, n) {
		if (e.subtreeFlags & Wu) for (e = e.child; e !== null;) Ku(e, t, n), e = e.sibling;
	}
	function Ku(e, t, n) {
		switch (e.tag) {
			case 26:
				Gu(e, t, n), e.flags & Wu && (e.memoizedState === null ? (e = e.stateNode, (t & 335544128) === t && Zm(n, e)) : Qm(n, ku, e.memoizedState, e.memoizedProps));
				break;
			case 5:
				Gu(e, t, n), e.flags & Wu && (e = e.stateNode, (t & 335544128) === t && Zm(n, e));
				break;
			case 3:
			case 4:
				var r = ku;
				ku = bm(e.stateNode.containerInfo), Gu(e, t, n), ku = r;
				break;
			case 22:
				e.memoizedState === null && (r = e.alternate, r !== null && r.memoizedState !== null ? (r = Wu, Wu = 16777216, Gu(e, t, n), Wu = r) : Gu(e, t, n));
				break;
			case 30:
				if ((e.flags & Wu) !== 0 && (r = e.memoizedProps.name, r != null && r !== "auto")) {
					var i = e.stateNode;
					i.paired = null, Vl === null && (Vl = /* @__PURE__ */ new Map()), Vl.set(r, i);
				}
				Gu(e, t, n);
				break;
			default: Gu(e, t, n);
		}
	}
	function qu(e) {
		var t = e.alternate;
		if (t !== null && (e = t.child, e !== null)) {
			t.child = null;
			do
				t = e.sibling, e.sibling = null, e = t;
			while (e !== null);
		}
	}
	function Ju(e) {
		var t = e.deletions;
		if (e.flags & 16) {
			if (t !== null) for (var n = 0; n < t.length; n++) {
				var r = t[n];
				lu = r, Zu(r, e);
			}
			qu(e);
		}
		if (e.subtreeFlags & 10256) for (e = e.child; e !== null;) Yu(e), e = e.sibling;
	}
	function Yu(e) {
		switch (e.tag) {
			case 0:
			case 11:
			case 15:
				Ju(e), e.flags & 2048 && Cl(9, e, e.return);
				break;
			case 3:
			case 12:
				Ju(e);
				break;
			case 22:
				var t = e.stateNode;
				e.memoizedState !== null && t._visibility & 2 && (e.return === null || e.return.tag !== 13) ? (t._visibility &= -3, Xu(e)) : Ju(e);
				break;
			default: Ju(e);
		}
	}
	function Xu(e) {
		var t = e.deletions;
		if (e.flags & 16) {
			if (t !== null) for (var n = 0; n < t.length; n++) {
				var r = t[n];
				lu = r, Zu(r, e);
			}
			qu(e);
		}
		for (e = e.child; e !== null;) {
			switch (t = e, t.tag) {
				case 0:
				case 11:
				case 15:
					Cl(8, t, t.return), Xu(t);
					break;
				case 22:
					n = t.stateNode, n._visibility & 2 && (n._visibility &= -3, Xu(t));
					break;
				default: Xu(t);
			}
			e = e.sibling;
		}
	}
	function Zu(e, t) {
		for (; lu !== null;) {
			var n = lu;
			switch (n.tag) {
				case 0:
				case 11:
				case 15:
					Cl(8, n, t);
					break;
				case 23:
				case 22:
					if (n.memoizedState !== null && n.memoizedState.cachePool !== null) {
						var r = n.memoizedState.cachePool.pool;
						r != null && r.refCount++;
					}
					break;
				case 24: Na(n.memoizedState.cache);
			}
			if (r = n.child, r !== null) r.return = n, lu = r;
			else for (n = e; lu !== null;) {
				r = lu;
				var i = r.sibling, a = r.return;
				if (bu(r), r === n) {
					lu = null;
					break;
				}
				if (i !== null) {
					i.return = a, lu = i;
					break;
				}
				lu = a;
			}
		}
	}
	var Qu = {
		getCacheForType: function(e) {
			var t = Ta(ja), n = t.data.get(e);
			return n === void 0 && (n = e(), t.data.set(e, n)), n;
		},
		cacheSignal: function() {
			return Ta(ja).controller.signal;
		}
	}, $u = typeof WeakMap == "function" ? WeakMap : Map, K = 0, q = null, J = null, Y = 0, X = 0, ed = null, td = !1, nd = !1, rd = !1, id = 0, ad = 0, od = 0, sd = 0, cd = 0, ld = 0, ud = 0, dd = null, fd = null, pd = !1, md = 0, hd = 0, gd = 1e400, _d = null, vd = null, yd = 0, bd = null, xd = null, Sd = 0, Cd = 0, wd = null, Td = null, Ed = null, Dd = null, Od = null, kd = 0, Ad = null;
	function jd() {
		return K & 2 && Y !== 0 ? Y & -Y : w.T === null ? wt() : Pf();
	}
	function Md() {
		if (ld === 0) {
			if (!(Y & 536870912) || B) {
				var e = ct;
				ct <<= 1, !(ct & 3932160) && (ct = 262144), ld = e;
			} else ld = 536870912;
		}
		return e = jo.current, e !== null && (e.flags |= 32), ld;
	}
	function Nd(e, t) {
		if (t != null) {
			var n = e.stateNode, r = n.ref;
			r === null && (r = n.ref = Pp(vi(e.memoizedProps, n))), Dd === null && (Dd = []), Dd.push(t.bind(null, r));
		}
	}
	function Pd(e, t, n) {
		(e === q && (X === 2 || X === 9) || e.cancelPendingCommit !== null) && (Vd(e, 0), Rd(e, Y, ld, !1)), _t(e, n), K & 2 && e === q || (e === q && (!(K & 2) && (sd |= n), ad === 4 && Rd(e, Y, ld, !1)), Ef(e));
	}
	function Fd(e, t, n) {
		if (K & 6) throw Error(i(327));
		var r = !n && !(t & 127) && (t & e.expiredLanes) === 0 || ft(e, t), a = r ? Yd(e, t) : qd(e, t, !0), o = r;
		do {
			if (a === 0) {
				nd && !r && Rd(e, t, 0, !1);
				break;
			}
			if (n = e.current.alternate, o && !Ld(n)) a = qd(e, t, !1), o = !1;
			else {
				if (a === 2) {
					if (o = t, e.errorRecoveryDisabledLanes & o) var s = 0;
					else s = e.pendingLanes & -536870913, s = s === 0 ? s & 536870912 ? 536870912 : 0 : s;
					if (s !== 0) {
						t = s;
						e: {
							var c = e;
							a = dd;
							var l = c.current.memoizedState.isDehydrated;
							if (l && (Vd(c, s).flags |= 256), s = qd(c, s, !1), s !== 2 && s !== 6) {
								if (rd && !l) {
									c.errorRecoveryDisabledLanes |= o, sd |= o, a = 4;
									break e;
								}
								o = fd, fd = a, o !== null && (fd === null ? fd = o : fd.push.apply(fd, o));
							}
							a = s;
						}
						if (o = !1, a !== 2) continue;
					}
				}
				if (a === 1) {
					Vd(e, 0), Rd(e, t, 0, !0);
					break;
				}
				e: {
					switch (r = e, o = a) {
						case 0:
						case 1: throw Error(i(345));
						case 4: if ((t & 4194048) !== t && (t & 62914560) !== t) break;
						case 6:
							Rd(r, t, ld, !td);
							break e;
						case 2:
							fd = null;
							break;
						case 3:
						case 5: break;
						default: throw Error(i(329));
					}
					if ((t & 62914560) === t && (a = md + 300 - j(), 10 < a)) {
						if (Rd(r, t, ld, !td), dt(r, 0, !0) !== 0) break e;
						Sd = t, r.timeoutHandle = gp(Id.bind(null, r, n, fd, _d, pd, t, ld, sd, ud, td, o, "Throttled", -0, 0), a);
						break e;
					}
					Id(r, n, fd, _d, pd, t, ld, sd, ud, td, o, null, -0, 0);
				}
				break;
			}
		} while (1);
		Ef(e);
	}
	function Id(e, t, n, r, i, a, o, s, c, l, u, d, f, p) {
		e.timeoutHandle = -1;
		var m = t.subtreeFlags, h = (a & 335544064) === a;
		d = null, (h || m & 8192 || (m & 16785408) == 16785408) && (d = {
			stylesheets: null,
			count: 0,
			imgCount: 0,
			imgBytes: 0,
			suspenseyImages: [],
			waitingForImages: !0,
			waitingForViewTransition: !1,
			unsuspend: bn
		}, Vl = null, Ku(t, a, d), h && (m = d, h = e.containerInfo, h = (h.nodeType === 9 ? h : h.ownerDocument).__reactViewTransition, h != null && (m.count++, m.waitingForViewTransition = !0, m = nh.bind(m), h.finished.then(m, m))), m = (a & 62914560) === a ? md - j() : (a & 4194048) === a ? hd - j() : 0, m = eh(d, m), m !== null) ? (Sd = a, e.cancelPendingCommit = m(nf.bind(null, e, t, a, n, r, i, o, s, c, l, u, d, null, f, p)), Rd(e, a, o, !l)) : nf(e, t, a, n, r, i, o, s, c, l, u, d);
	}
	function Ld(e) {
		for (var t = e;;) {
			var n = t.tag;
			if ((n === 0 || n === 11 || n === 15) && t.flags & 16384 && (n = t.updateQueue, n !== null && (n = n.stores, n !== null))) for (var r = 0; r < n.length; r++) {
				var i = n[r], a = i.getSnapshot;
				i = i.value;
				try {
					if (!Hr(a(), i)) return !1;
				} catch {
					return !1;
				}
			}
			if (n = t.child, t.subtreeFlags & 16384 && n !== null) n.return = t, t = n;
			else {
				if (t === e) break;
				for (; t.sibling === null;) {
					if (t.return === null || t.return === e) return !0;
					t = t.return;
				}
				t.sibling.return = t.return, t = t.sibling;
			}
		}
		return !0;
	}
	function Rd(e, t, n, r) {
		t = pt(e, t), t &= ~cd, t &= ~sd, e.suspendedLanes |= t, e.pingedLanes &= ~t, r && (e.warmLanes |= t), r = e.expirationTimes;
		for (var i = t; 0 < i;) {
			var a = 31 - rt(i), o = 1 << a;
			r[a] = -1, i &= ~o;
		}
		n !== 0 && yt(e, n, t);
	}
	function zd() {
		return K & 6 ? !0 : (Df(0, !1), !1);
	}
	function Bd() {
		if (J !== null) {
			if (X === 0) var e = J.return;
			else e = J, _a = ga = null, as(e), ao = null, oo = 0, e = J;
			for (; e !== null;) xl(e.alternate, e), e = e.return;
			J = null;
		}
	}
	function Vd(e, t) {
		var n = e.timeoutHandle;
		return n !== -1 && (e.timeoutHandle = -1, _p(n)), n = e.cancelPendingCommit, n !== null && (e.cancelPendingCommit = null, n()), Sd = 0, Bd(), q = e, J = n = Fi(e.current, null), Y = t, X = 0, ed = null, td = !1, nd = ft(e, t), rd = !1, ud = ld = cd = sd = od = ad = 0, fd = dd = null, pd = !1, id = pt(e, t), Ti(), n;
	}
	function Hd(e, t) {
		V = null, w.H = hc, t === Ya || t === Za ? (t = ro(), X = 3) : t === Xa ? (t = ro(), X = 4) : X = t === Nc ? 8 : typeof t == "object" && t && typeof t.then == "function" ? 6 : 1, ed = t, J === null && (ad = 1, Dc(e, Ui(t, e.current)));
	}
	function Ud() {
		var e = jo.current;
		return e === null ? !0 : (Y & 4194048) === Y ? Mo === null : (Y & 62914560) === Y || Y & 536870912 ? e === Mo : !1;
	}
	function Wd() {
		var e = w.H;
		return w.H = hc, e === null ? hc : e;
	}
	function Gd() {
		var e = w.A;
		return w.A = Qu, e;
	}
	function Kd() {
		ad = 4, td || (Y & 4194048) !== Y && jo.current !== null || (nd = !0), !(od & 0x7ffffff) && !(sd & 0x7ffffff) || q === null || Rd(q, Y, ld, !1);
	}
	function qd(e, t, n) {
		var r = K;
		K |= 2;
		var i = Wd(), a = Gd();
		(q !== e || Y !== t) && (_d = null, Vd(e, t)), t = !1;
		var o = ad;
		e: do
			try {
				if (X !== 0 && J !== null) {
					var s = J, c = ed;
					switch (X) {
						case 8:
							Bd(), o = 6;
							break e;
						case 3:
						case 2:
						case 9:
						case 6:
							jo.current === null && (t = !0);
							var l = X;
							if (X = 0, ed = null, $d(e, s, c, l), n && nd) {
								o = 0;
								break e;
							}
							break;
						default: l = X, X = 0, ed = null, $d(e, s, c, l);
					}
				}
				Jd(), o = ad;
				break;
			} catch (t) {
				Hd(e, t);
			}
		while (1);
		return t && e.shellSuspendCounter++, _a = ga = null, K = r, w.H = i, w.A = a, J === null && (q = null, Y = 0, Ti()), o;
	}
	function Jd() {
		for (; J !== null;) Zd(J);
	}
	function Yd(e, t) {
		var n = K;
		K |= 2;
		var r = Wd(), a = Gd();
		q !== e || Y !== t ? (_d = null, gd = j() + 500, Vd(e, t)) : nd = ft(e, t);
		e: do
			try {
				if (X !== 0 && J !== null) {
					t = J;
					var o = ed;
					t: switch (X) {
						case 1:
							X = 0, ed = null, $d(e, t, o, 1);
							break;
						case 2:
						case 9:
							if ($a(o)) {
								X = 0, ed = null, Qd(t);
								break;
							}
							t = function() {
								X !== 2 && X !== 9 || q !== e || (X = 7), Ef(e);
							}, o.then(t, t);
							break e;
						case 3:
							X = 7;
							break e;
						case 4:
							X = 5;
							break e;
						case 7:
							$a(o) ? (X = 0, ed = null, Qd(t)) : (X = 0, ed = null, $d(e, t, o, 7));
							break;
						case 5:
							var s = null;
							switch (J.tag) {
								case 26: s = J.memoizedState;
								case 5:
								case 27:
									var c = J;
									if (s ? Ym(s) : c.stateNode.complete) {
										X = 0, ed = null;
										var l = c.sibling;
										if (l !== null) J = l;
										else {
											var u = c.return;
											u === null ? J = null : (J = u, ef(u));
										}
										break t;
									}
							}
							X = 0, ed = null, $d(e, t, o, 5);
							break;
						case 6:
							X = 0, ed = null, $d(e, t, o, 6);
							break;
						case 8:
							Bd(), ad = 6;
							break e;
						default: throw Error(i(462));
					}
				}
				Xd();
				break;
			} catch (t) {
				Hd(e, t);
			}
		while (1);
		return _a = ga = null, w.H = r, w.A = a, K = n, J === null ? (q = null, Y = 0, Ti(), ad) : 0;
	}
	function Xd() {
		for (; J !== null && !Ke();) Zd(J);
	}
	function Zd(e) {
		var t = pl(e.alternate, e, id);
		e.memoizedProps = e.pendingProps, t === null ? ef(e) : J = t;
	}
	function Qd(e) {
		var t = e, n = t.alternate;
		switch (t.tag) {
			case 15:
			case 0:
				t = qc(n, t, t.pendingProps, t.type, void 0, Y);
				break;
			case 11:
				t = qc(n, t, t.pendingProps, t.type.render, t.ref, Y);
				break;
			case 5:
				as(t);
				var r = t;
				r === ia && (B ? (ua(r), r.tag === 5 && r.stateNode != null && (z = r.stateNode)) : (ua(r), B = !0));
			default: xl(n, t), t = J = Ii(t, id), t = pl(n, t, id);
		}
		e.memoizedProps = e.pendingProps, t === null ? ef(e) : J = t;
	}
	function $d(e, t, n, r) {
		_a = ga = null, as(t), ao = null, oo = 0;
		var i = t.return;
		try {
			if (Mc(e, i, t, n, Y)) {
				ad = 1, Dc(e, Ui(n, e.current)), J = null;
				return;
			}
		} catch (t) {
			if (i !== null) throw J = i, t;
			ad = 1, Dc(e, Ui(n, e.current)), J = null;
			return;
		}
		t.flags & 32768 ? (B || r === 1 ? e = !0 : nd || Y & 536870912 ? e = !1 : (td = e = !0, (r === 2 || r === 9 || r === 3 || r === 6) && (r = jo.current, r !== null && r.tag === 13 && (r.flags |= 16384))), tf(t, e)) : ef(t);
	}
	function ef(e) {
		var t = e;
		do {
			if (t.flags & 32768) {
				tf(t, td);
				return;
			}
			e = t.return;
			var n = yl(t.alternate, t, id);
			if (n !== null) {
				J = n;
				return;
			}
			if (t = t.sibling, t !== null) {
				J = t;
				return;
			}
			J = t = e;
		} while (t !== null);
		ad === 0 && (ad = 5);
	}
	function tf(e, t) {
		do {
			var n = bl(e.alternate, e);
			if (n !== null) {
				n.flags &= 32767, J = n;
				return;
			}
			if (n = e.return, n !== null && (n.flags |= 32768, n.subtreeFlags = 0, n.deletions = null), !t && (e = e.sibling, e !== null)) {
				J = e;
				return;
			}
			J = e = n;
		} while (e !== null);
		ad = 6, J = null;
	}
	function nf(e, t, n, r, a, o, s, c, l, u, d, f) {
		e.cancelPendingCommit = null;
		do
			df();
		while (yd !== 0);
		if (K & 6) throw Error(i(327));
		if (t !== null) {
			if (t === e.current) throw Error(i(177));
			e === q && (J = q = null, Y = 0), xd = t, bd = e, Sd = n, wd = a, Td = r, rf(e, t, n, s, c, l, f);
		}
	}
	function rf(e, t, n, r, i, a, o) {
		var s = t.lanes | t.childLanes;
		if (Cd = s, s |= wi, vt(e, n, s, r, i, a), Dd = null, (n & 335544064) === n ? (Od = Ia(e), r = 10262) : (Od = null, r = 10256), (t.subtreeFlags & r) !== 0 || (t.flags & r) !== 0 ? (e.callbackNode = null, e.callbackPriority = 0, yf(Xe, function() {
			return ff(), null;
		})) : (e.callbackNode = null, e.callbackPriority = 0), Bl = !1, r = !!(t.flags & 13878), t.subtreeFlags & 13878 || r) {
			r = w.T, w.T = null, i = T.p, T.p = 2, a = K, K |= 4;
			try {
				mu(e, t, n);
			} finally {
				K = a, T.p = i, w.T = r;
			}
		}
		yd = 1, Bl ? Ed = Mp(o, e.containerInfo, Od, sf, cf, of, lf, ff, af, null, null) : (sf(), cf(), lf());
	}
	function af(e) {
		yd !== 0 && (0, bd.onRecoverableError)(e, { componentStack: null });
	}
	function of() {
		yd === 3 && (yd = 0, Pu(xd, bd), yd = 4);
	}
	function sf() {
		if (yd === 1) {
			yd = 0;
			var e = bd, t = xd, n = Sd, r = !!(t.flags & 13878);
			if (t.subtreeFlags & 13878 || r) {
				r = w.T, w.T = null;
				var i = T.p;
				T.p = 2;
				var a = K;
				K |= 4;
				try {
					du = fu = !1, Au(t, e, n), n = cp;
					var o = Jr(e.containerInfo), s = n.focusedElem, c = n.selectionRange;
					if (o !== s && s && s.ownerDocument && qr(s.ownerDocument.documentElement, s)) {
						if (c !== null && Yr(s)) {
							var l = c.start, u = c.end;
							if (u === void 0 && (u = l), "selectionStart" in s) s.selectionStart = l, s.selectionEnd = Math.min(u, s.value.length);
							else {
								var d = s.ownerDocument || document, f = d && d.defaultView || window;
								if (f.getSelection) {
									var p = f.getSelection(), m = s.textContent.length, h = Math.min(c.start, m), g = c.end === void 0 ? h : Math.min(c.end, m);
									!p.extend && h > g && (o = g, g = h, h = o);
									var _ = Kr(s, h), v = Kr(s, g);
									if (_ && v && (p.rangeCount !== 1 || p.anchorNode !== _.node || p.anchorOffset !== _.offset || p.focusNode !== v.node || p.focusOffset !== v.offset)) {
										var y = d.createRange();
										y.setStart(_.node, _.offset), p.removeAllRanges(), h > g ? (p.addRange(y), p.extend(v.node, v.offset)) : (y.setEnd(v.node, v.offset), p.addRange(y));
									}
								}
							}
						}
						for (d = [], p = s; p = p.parentNode;) p.nodeType === 1 && d.push({
							element: p,
							left: p.scrollLeft,
							top: p.scrollTop
						});
						for (typeof s.focus == "function" && s.focus(), s = 0; s < d.length; s++) {
							var b = d[s];
							b.element.scrollLeft = b.left, b.element.scrollTop = b.top;
						}
					}
					gh = !!sp, cp = sp = null;
				} finally {
					K = a, T.p = i, w.T = r;
				}
			}
			e.current = t, yd = 2;
		}
	}
	function cf() {
		if (yd === 2) {
			yd = 0;
			var e = bd, t = xd, n = !!(t.flags & 8772);
			if (t.subtreeFlags & 8772 || n) {
				n = w.T, w.T = null;
				var r = T.p;
				T.p = 2;
				var i = K;
				K |= 4;
				try {
					gu(e, t.alternate, t);
				} finally {
					K = i, T.p = r, w.T = n;
				}
			}
			yd = 3;
		}
	}
	function lf() {
		if (yd === 4 || yd === 3) {
			yd = 0;
			var e = Ed;
			Ed = null, qe();
			var t = bd, n = xd, r = Sd, i = Td, a = (r & 335544064) === r ? 10262 : 10256;
			if ((n.subtreeFlags & a) !== 0 || (n.flags & a) !== 0 ? yd = 5 : (yd = 0, xd = bd = null, uf(t, t.pendingLanes)), a = t.pendingLanes, a === 0 && (vd = null), Ct(r), n = n.stateNode, N && typeof N.onCommitFiberRoot == "function") try {
				N.onCommitFiberRoot(tt, n, void 0, (n.current.flags & 128) == 128);
			} catch {}
			if (i !== null) {
				n = w.T, a = T.p, T.p = 2, w.T = null;
				try {
					for (var o = t.onRecoverableError, s = 0; s < i.length; s++) {
						var c = i[s];
						o(c.value, { componentStack: c.stack });
					}
				} finally {
					w.T = n, T.p = a;
				}
			}
			if (i = Dd, o = Od, Od = null, i !== null && (Dd = null, o === null && (o = []), e !== null)) for (c = 0; c < i.length; c++) n = (0, i[c])(o), n !== void 0 && e.finished.finally(n);
			Sd & 3 && df(), Ef(t), a = t.pendingLanes, r & 261930 && a & 42 ? t === Ad ? kd++ : (kd = 0, Ad = t) : (kd = 0, Ad = null), Df(0, !1);
		}
	}
	function uf(e, t) {
		(e.pooledCacheLanes &= t) === 0 && (t = e.pooledCache, t != null && (e.pooledCache = null, Na(t)));
	}
	function df() {
		return Ed !== null && (Ed.skipTransition(), Ed = null), sf(), cf(), lf(), ff();
	}
	function ff() {
		if (yd !== 5) return !1;
		var e = bd, t = Cd;
		Cd = 0;
		var n = Ct(Sd), r = w.T, a = T.p;
		try {
			T.p = 32 > n ? 32 : n, w.T = null, n = wd, wd = null;
			var o = bd, s = Sd;
			if (yd = 0, xd = bd = null, Sd = 0, K & 6) throw Error(i(331));
			var c = K;
			if (K |= 4, Yu(o.current), Vu(o, o.current, s, n), K = c, Df(0, !1), N && typeof N.onPostCommitFiberRoot == "function") try {
				N.onPostCommitFiberRoot(tt, o);
			} catch {}
			return !0;
		} finally {
			T.p = a, w.T = r, uf(e, t);
		}
	}
	function pf(e, t, n) {
		t = Ui(n, t), t = kc(e.stateNode, t, 2), e = vo(e, t, 2), e !== null && (_t(e, 2), Ef(e));
	}
	function Z(e, t, n) {
		if (e.tag === 3) pf(e, e, n);
		else for (; t !== null;) {
			if (t.tag === 3) {
				pf(t, e, n);
				break;
			}
			if (t.tag === 1) {
				var r = t.stateNode;
				if (typeof t.type.getDerivedStateFromError == "function" || typeof r.componentDidCatch == "function" && (vd === null || !vd.has(r))) {
					e = Ui(n, e), n = Ac(2), r = vo(t, n, 2), r !== null && (jc(n, r, t, e), _t(r, 2), Ef(r));
					break;
				}
			}
			t = t.return;
		}
	}
	function mf(e, t, n) {
		var r = e.pingCache;
		if (r === null) {
			r = e.pingCache = new $u();
			var i = /* @__PURE__ */ new Set();
			r.set(t, i);
		} else i = r.get(t), i === void 0 && (i = /* @__PURE__ */ new Set(), r.set(t, i));
		i.has(n) || (rd = !0, i.add(n), e = hf.bind(null, e, t, n), t.then(e, e));
	}
	function hf(e, t, n) {
		var r = e.pingCache;
		r !== null && r.delete(t), e.pingedLanes |= e.suspendedLanes & n, e.warmLanes &= ~n, q === e && (Y & n) === n && (ad === 4 || ad === 3 && (Y & 62914560) === Y && 300 > j() - md ? K & 2 ? cd |= n : Vd(e, 0) : cd |= n, ud === Y && (ud = 0)), Ef(e);
	}
	function gf(e, t) {
		t === 0 && (t = ht()), e = Oi(e, t), e !== null && (_t(e, t), Ef(e));
	}
	function _f(e) {
		var t = e.memoizedState, n = 0;
		t !== null && (n = t.retryLane), gf(e, n);
	}
	function vf(e, t) {
		var n = 0;
		switch (e.tag) {
			case 31:
			case 13:
				var r = e.stateNode, a = e.memoizedState;
				a !== null && (n = a.retryLane);
				break;
			case 19:
				r = e.stateNode;
				break;
			case 22:
				r = e.stateNode._retryCache;
				break;
			default: throw Error(i(314));
		}
		r !== null && r.delete(t), gf(e, n);
	}
	function yf(e, t) {
		return We(e, t);
	}
	var bf = null, xf = null, Sf = !1, Cf = !1, wf = !1, Tf = 0;
	function Ef(e) {
		e !== xf && e.next === null && (xf === null ? bf = xf = e : xf = xf.next = e), Cf = !0, Sf || (Sf = !0, Nf());
	}
	function Df(e, t) {
		if (!wf && Cf) {
			wf = !0;
			do
				for (var n = !1, r = bf; r !== null;) {
					if (!t) {
						if (e !== 0) {
							var i = r.pendingLanes;
							if (i === 0) var a = 0;
							else {
								var o = r.suspendedLanes, s = r.pingedLanes;
								a = (1 << 31 - rt(42 | e) + 1) - 1, a &= i & ~(o & ~s), a = a & 0xc000095 ? a & 0xc000095 | 1 : a ? a | 2 : 0;
							}
							a !== 0 && (n = !0, Mf(r, a));
						} else a = Y, a = dt(r, r === q ? a : 0, r.cancelPendingCommit !== null || r.timeoutHandle !== -1), !(a & 3) || ft(r, a) || (n = !0, Mf(r, a));
					}
					r = r.next;
				}
			while (n);
			wf = !1;
		}
	}
	function Of() {
		kf();
	}
	function kf() {
		Cf = Sf = !1;
		var e = 0;
		Tf !== 0 && hp() && (e = Tf);
		for (var t = j(), n = null, r = bf; r !== null;) {
			var i = r.next, a = Af(r, t);
			a === 0 ? (r.next = null, n === null ? bf = i : n.next = i, i === null && (xf = n)) : (n = r, (e !== 0 || a & 3) && (Cf = !0)), r = i;
		}
		yd !== 0 && yd !== 5 || Df(e, !1), Tf !== 0 && (Tf = 0);
	}
	function Af(e, t) {
		for (var n = e.suspendedLanes, r = e.pingedLanes, i = e.expirationTimes, a = e.pendingLanes & -62914561; 0 < a;) {
			var o = 31 - rt(a), s = 1 << o, c = i[o];
			c === -1 ? ((s & n) === 0 || (s & r) !== 0) && (i[o] = mt(s, t)) : c <= t && (e.expiredLanes |= s), a &= ~s;
		}
		if (t = q, n = Y, n = dt(e, e === t ? n : 0, e.cancelPendingCommit !== null || e.timeoutHandle !== -1), r = e.callbackNode, n === 0 || e === t && (X === 2 || X === 9) || e.cancelPendingCommit !== null) return r !== null && r !== null && Ge(r), e.callbackNode = null, e.callbackPriority = 0;
		if (!(n & 3) || ft(e, n)) {
			if (t = n & -n, t === e.callbackPriority) return t;
			switch (r !== null && Ge(r), Ct(n)) {
				case 2:
				case 8:
					n = Ye;
					break;
				case 32:
					n = Xe;
					break;
				case 268435456:
					n = Qe;
					break;
				default: n = Xe;
			}
			return r = jf.bind(null, e), n = We(n, r), e.callbackPriority = t, e.callbackNode = n, t;
		}
		return r !== null && r !== null && Ge(r), e.callbackPriority = 2, e.callbackNode = null, 2;
	}
	function jf(e, t) {
		if (yd !== 0 && yd !== 5) return e.callbackNode = null, e.callbackPriority = 0, null;
		var n = e.callbackNode;
		if (df() && e.callbackNode !== n) return null;
		var r = Y;
		return r = dt(e, e === q ? r : 0, e.cancelPendingCommit !== null || e.timeoutHandle !== -1), r === 0 ? null : (Fd(e, r, t), Af(e, j()), e.callbackNode != null && e.callbackNode === n ? jf.bind(null, e) : null);
	}
	function Mf(e, t) {
		if (df()) return null;
		Fd(e, t, !0);
	}
	function Nf() {
		bp(function() {
			K & 6 ? We(Je, Of) : kf();
		});
	}
	function Pf() {
		if (Tf === 0) {
			var e = za;
			e === 0 && (e = st, st <<= 1, !(st & 261888) && (st = 256)), Tf = e;
		}
		return Tf;
	}
	function Ff(e) {
		return e == null || typeof e == "symbol" || typeof e == "boolean" ? null : typeof e == "function" ? e : yn(e);
	}
	function If(e, t, n, r, i) {
		if (t === "submit" && n && n.stateNode === i) {
			var a = Ff((i[Dt] || null).action), o = r.submitter;
			o && (t = (t = o[Dt] || null) ? Ff(t.formAction) : o.getAttribute("formAction"), t !== null && (a = t, o = null));
			var s = new Bn("action", "action", null, r, i);
			e.push({
				event: s,
				listeners: [{
					instance: null,
					listener: function() {
						if (r.defaultPrevented) {
							if (Tf !== 0) {
								var e = new FormData(i, o);
								tc(n, {
									pending: !0,
									data: e,
									method: i.method,
									action: a
								}, null, e);
							}
						} else typeof a == "function" && (s.preventDefault(), e = new FormData(i, o), tc(n, {
							pending: !0,
							data: e,
							method: i.method,
							action: a
						}, a, e));
					},
					currentTarget: i
				}]
			});
		}
	}
	for (var Lf = 0; Lf < hi.length; Lf++) {
		var Rf = hi[Lf];
		gi(Rf.toLowerCase(), "on" + (Rf[0].toUpperCase() + Rf.slice(1)));
	}
	gi(si, "onAnimationEnd"), gi(ci, "onAnimationIteration"), gi(li, "onAnimationStart"), gi("dblclick", "onDoubleClick"), gi("focusin", "onFocus"), gi("focusout", "onBlur"), gi(ui, "onTransitionRun"), gi(di, "onTransitionStart"), gi(fi, "onTransitionCancel"), gi(pi, "onTransitionEnd"), Wt("onMouseEnter", ["mouseout", "mouseover"]), Wt("onMouseLeave", ["mouseout", "mouseover"]), Wt("onPointerEnter", ["pointerout", "pointerover"]), Wt("onPointerLeave", ["pointerout", "pointerover"]), F("onChange", "change click focusin focusout input keydown keyup selectionchange".split(" ")), F("onSelect", "focusout contextmenu dragend focusin keydown keyup mousedown mouseup selectionchange".split(" ")), F("onBeforeInput", [
		"compositionend",
		"keypress",
		"textInput",
		"paste"
	]), F("onCompositionEnd", "compositionend focusout keydown keypress keyup mousedown".split(" ")), F("onCompositionStart", "compositionstart focusout keydown keypress keyup mousedown".split(" ")), F("onCompositionUpdate", "compositionupdate focusout keydown keypress keyup mousedown".split(" "));
	var zf = "abort canplay canplaythrough durationchange emptied encrypted ended error loadeddata loadedmetadata loadstart pause play playing progress ratechange resize seeked seeking stalled suspend timeupdate volumechange waiting".split(" "), Bf = new Set("beforetoggle cancel close invalid load scroll scrollend toggle".split(" ").concat(zf));
	function Vf(e, t) {
		t = !!(t & 4);
		for (var n = 0; n < e.length; n++) {
			var r = e[n], i = r.event;
			r = r.listeners;
			e: {
				var a = void 0;
				if (t) for (var o = r.length - 1; 0 <= o; o--) {
					var s = r[o], c = s.instance, l = s.currentTarget;
					if (s = s.listener, c !== a && i.isPropagationStopped()) break e;
					a = s, i.currentTarget = l;
					try {
						a(i);
					} catch (e) {
						xi(e);
					}
					i.currentTarget = null, a = c;
				}
				else for (o = 0; o < r.length; o++) {
					if (s = r[o], c = s.instance, l = s.currentTarget, s = s.listener, c !== a && i.isPropagationStopped()) break e;
					a = s, i.currentTarget = l;
					try {
						a(i);
					} catch (e) {
						xi(e);
					}
					i.currentTarget = null, a = c;
				}
			}
		}
	}
	function Q(e, t) {
		var n = t[kt];
		n === void 0 && (n = t[kt] = /* @__PURE__ */ new Set());
		var r = e + "__bubble";
		n.has(r) || (Gf(t, e, 2, !1), n.add(r));
	}
	function Hf(e, t, n) {
		var r = 0;
		t && (r |= 4), Gf(n, e, r, t);
	}
	var Uf = "_reactListening" + Math.random().toString(36).slice(2);
	function Wf(e) {
		if (!e[Uf]) {
			e[Uf] = !0, Ht.forEach(function(t) {
				t !== "selectionchange" && (Bf.has(t) || Hf(t, !1, e), Hf(t, !0, e));
			});
			var t = e.nodeType === 9 ? e : e.ownerDocument;
			t === null || t[Uf] || (t[Uf] = !0, Hf("selectionchange", !1, t));
		}
	}
	function Gf(e, t, n, r) {
		switch (Ch(t)) {
			case 2:
				var i = _h;
				break;
			case 8:
				i = vh;
				break;
			default: i = yh;
		}
		n = i.bind(null, t, n, e), i = void 0, !kn || t !== "touchstart" && t !== "touchmove" && t !== "wheel" || (i = !0), r ? i === void 0 ? e.addEventListener(t, n, !0) : e.addEventListener(t, n, {
			capture: !0,
			passive: i
		}) : i === void 0 ? e.addEventListener(t, n, !1) : e.addEventListener(t, n, { passive: i });
	}
	function Kf(e, t, n, r, i) {
		var a = r;
		if (!(t & 1) && !(t & 2) && r !== null) e: for (;;) {
			if (r === null) return;
			var s = r.tag;
			if (s === 3 || s === 4) {
				var c = r.stateNode.containerInfo;
				if (c === i) break;
				if (s === 4) for (s = r.return; s !== null;) {
					var l = s.tag;
					if ((l === 3 || l === 4) && s.stateNode.containerInfo === i) return;
					s = s.return;
				}
				for (; c !== null;) {
					if (s = It(c), s === null) return;
					if (l = s.tag, l === 5 || l === 6 || l === 26 || l === 27) {
						r = a = s;
						continue e;
					}
					c = c.parentNode;
				}
			}
			r = r.return;
		}
		En(function() {
			var r = a, i = xn(n), s = [];
			e: {
				var c = mi.get(e);
				if (c !== void 0) {
					var l = Bn, u = e;
					switch (e) {
						case "keypress": if (Fn(n) === 0) break e;
						case "keydown":
						case "keyup":
							l = ir;
							break;
						case "focusin":
							u = "focus", l = Yn;
							break;
						case "focusout":
							u = "blur", l = Yn;
							break;
						case "beforeblur":
						case "afterblur":
							l = Yn;
							break;
						case "click": if (n.button === 2) break e;
						case "auxclick":
						case "dblclick":
						case "mousedown":
						case "mousemove":
						case "mouseup":
						case "mouseout":
						case "mouseover":
						case "contextmenu":
							l = qn;
							break;
						case "drag":
						case "dragend":
						case "dragenter":
						case "dragexit":
						case "dragleave":
						case "dragover":
						case "dragstart":
						case "drop":
							l = Jn;
							break;
						case "touchcancel":
						case "touchend":
						case "touchmove":
						case "touchstart":
							l = sr;
							break;
						case si:
						case ci:
						case li:
							l = Xn;
							break;
						case pi:
							l = cr;
							break;
						case "scroll":
						case "scrollend":
							l = Hn;
							break;
						case "wheel":
							l = lr;
							break;
						case "copy":
						case "cut":
						case "paste":
							l = Zn;
							break;
						case "gotpointercapture":
						case "lostpointercapture":
						case "pointercancel":
						case "pointerdown":
						case "pointermove":
						case "pointerout":
						case "pointerover":
						case "pointerup":
							l = ar;
							break;
						case "submit":
							l = or;
							break;
						case "toggle":
						case "beforetoggle": l = ur;
					}
					var d = !!(t & 4), f = !d && (e === "scroll" || e === "scrollend"), p = d ? c === null ? null : c + "Capture" : c;
					d = [];
					for (var m = r, h; m !== null;) {
						var g = m;
						if (h = g.stateNode, g = g.tag, g !== 5 && g !== 26 && g !== 27 || h === null || p === null || (g = Dn(m, p), g != null && d.push(qf(m, g, h))), f) break;
						m = m.return;
					}
					0 < d.length && (c = new l(c, u, null, n, i), s.push({
						event: c,
						listeners: d
					}));
				}
			}
			if (!(t & 7)) {
				e: {
					if (l = e === "mouseover" || e === "pointerover", c = e === "mouseout" || e === "pointerout", l && n !== R && (u = n.relatedTarget || n.fromElement) && (It(u) || u[Ot])) break e;
					(c || l) && (u = i.window === i ? i : (l = i.ownerDocument) ? l.defaultView || l.parentWindow : window, c ? (l = n.relatedTarget || n.toElement, c = r, l = l ? It(l) : null, l !== null && (f = o(l), d = l.tag, l !== f || d !== 5 && d !== 27 && d !== 6) && (l = null)) : (c = null, l = r), c !== l && (d = qn, g = "onMouseLeave", p = "onMouseEnter", m = "mouse", (e === "pointerout" || e === "pointerover") && (d = ar, g = "onPointerLeave", p = "onPointerEnter", m = "pointer"), f = c == null ? u : Rt(c), h = l == null ? u : Rt(l), u = new d(g, m + "leave", c, n, i), u.target = f, u.relatedTarget = h, g = null, It(i) === r && (d = new d(p, m + "enter", l, n, i), d.target = h, d.relatedTarget = f, g = d), f = g, d = c && l ? re(c, l, Yf) : null, c !== null && Xf(s, u, c, d, !1), l !== null && f !== null && Xf(s, f, l, d, !0)));
				}
				e: {
					if (c = r ? Rt(r) : window, l = c.nodeName && c.nodeName.toLowerCase(), l === "select" || l === "input" && c.type === "file") var _ = Ar;
					else if (wr(c)) {
						if (jr) _ = Br;
						else {
							_ = Rr;
							var v = Lr;
						}
					} else l = c.nodeName, !l || l.toLowerCase() !== "input" || c.type !== "checkbox" && c.type !== "radio" ? r && gn(r.elementType) && (_ = Ar) : _ = zr;
					if (_ &&= _(e, r)) {
						Tr(s, _, n, i);
						break e;
					}
					v && v(e, c, r);
				}
				switch (v = r ? Rt(r) : window, e) {
					case "focusin":
						(wr(v) || v.contentEditable === "true") && (Zr = v, Qr = r, $r = null);
						break;
					case "focusout":
						$r = Qr = Zr = null;
						break;
					case "mousedown":
						ei = !0;
						break;
					case "contextmenu":
					case "mouseup":
					case "dragend":
						ei = !1, ti(s, n, i);
						break;
					case "selectionchange": if (Xr) break;
					case "keydown":
					case "keyup": ti(s, n, i);
				}
				var y;
				if (fr) e: {
					switch (e) {
						case "compositionstart":
							var b = "onCompositionStart";
							break e;
						case "compositionend":
							b = "onCompositionEnd";
							break e;
						case "compositionupdate":
							b = "onCompositionUpdate";
							break e;
					}
					b = void 0;
				}
				else br ? vr(e, n) && (b = "onCompositionEnd") : e === "keydown" && n.keyCode === 229 && (b = "onCompositionStart");
				b && (hr && n.locale !== "ko" && (br || b !== "onCompositionStart" ? b === "onCompositionEnd" && br && (y = Pn()) : (jn = i, Mn = "value" in jn ? jn.value : jn.textContent, br = !0)), v = Jf(r, b), 0 < v.length && (b = new Qn(b, e, null, n, i), s.push({
					event: b,
					listeners: v
				}), y ? b.data = y : (y = yr(n), y !== null && (b.data = y)))), (y = mr ? xr(e, n) : Sr(e, n)) && (b = Jf(r, "onBeforeInput"), 0 < b.length && (v = new Qn("onBeforeInput", "beforeinput", null, n, i), s.push({
					event: v,
					listeners: b
				}), v.data = y)), If(s, e, r, n, i);
			}
			Vf(s, t);
		});
	}
	function qf(e, t, n) {
		return {
			instance: e,
			listener: t,
			currentTarget: n
		};
	}
	function Jf(e, t) {
		for (var n = t + "Capture", r = []; e !== null;) {
			var i = e, a = i.stateNode;
			if (i = i.tag, i !== 5 && i !== 26 && i !== 27 || a === null || (i = Dn(e, n), i != null && r.unshift(qf(e, i, a)), i = Dn(e, t), i != null && r.push(qf(e, i, a))), e.tag === 3) return r;
			e = e.return;
		}
		return [];
	}
	function Yf(e) {
		if (e === null) return null;
		do
			e = e.return;
		while (e && e.tag !== 5 && e.tag !== 27);
		return e || null;
	}
	function Xf(e, t, n, r, i) {
		for (var a = t._reactName, o = []; n !== null && n !== r;) {
			var s = n, c = s.alternate, l = s.stateNode;
			if (s = s.tag, c !== null && c === r) break;
			s !== 5 && s !== 26 && s !== 27 || l === null || (c = l, i ? (l = Dn(n, a), l != null && o.unshift(qf(n, l, c))) : i || (l = Dn(n, a), l != null && o.push(qf(n, l, c)))), n = n.return;
		}
		o.length !== 0 && e.push({
			event: t,
			listeners: o
		});
	}
	var Zf = /\r\n?/g, Qf = /\u0000|\uFFFD/g;
	function $f(e) {
		return (typeof e == "string" ? e : "" + e).replace(Zf, "\n").replace(Qf, "");
	}
	function ep(e, t) {
		return t = $f(t), $f(e) === t;
	}
	function $(e, t, n, r, a, o) {
		switch (n) {
			case "children":
				if (typeof r == "string") t === "body" || t === "textarea" && r === "" || pn(e, r);
				else if (typeof r == "number" || typeof r == "bigint") t !== "body" && pn(e, "" + r);
				else return;
				break;
			case "className":
				Zt(e, "class", r);
				break;
			case "tabIndex":
				Zt(e, "tabindex", r);
				break;
			case "dir":
			case "role":
			case "viewBox":
			case "width":
			case "height":
				Zt(e, n, r);
				break;
			case "style":
				hn(e, r, o);
				return;
			case "data": if (t !== "object") {
				Zt(e, "data", r);
				break;
			}
			case "src":
			case "href":
				if (r === "" && (t !== "a" || n !== "href") || r == null || typeof r == "function" || typeof r == "symbol" || typeof r == "boolean") {
					e.removeAttribute(n);
					break;
				}
				r = yn(r), e.setAttribute(n, r);
				break;
			case "action":
			case "formAction":
				if (typeof r == "function") {
					e.setAttribute(n, "javascript:throw new Error('A React form was unexpectedly submitted. If you called form.submit() manually, consider using form.requestSubmit() instead. If you\\'re trying to use event.stopPropagation() in a submit event handler, consider also calling event.preventDefault().')");
					break;
				}
				if (typeof o == "function" && (n === "formAction" ? (t !== "input" && $(e, t, "name", a.name, a, null), $(e, t, "formEncType", a.formEncType, a, null), $(e, t, "formMethod", a.formMethod, a, null), $(e, t, "formTarget", a.formTarget, a, null)) : ($(e, t, "encType", a.encType, a, null), $(e, t, "method", a.method, a, null), $(e, t, "target", a.target, a, null))), r == null || typeof r == "symbol" || typeof r == "boolean") {
					e.removeAttribute(n);
					break;
				}
				r = yn(r), e.setAttribute(n, r);
				break;
			case "onClick":
				r != null && (e.onclick = bn);
				return;
			case "onScroll":
				r != null && Q("scroll", e);
				return;
			case "onScrollEnd":
				r != null && Q("scrollend", e);
				return;
			case "dangerouslySetInnerHTML":
				if (r != null) {
					if (typeof r != "object" || !("__html" in r)) throw Error(i(61));
					if (n = r.__html, n != null) {
						if (a.children != null) throw Error(i(60));
						o?.__html !== n && (e.innerHTML = n);
					}
				}
				break;
			case "multiple":
				e.multiple = r && typeof r != "function" && typeof r != "symbol";
				break;
			case "muted":
				e.muted = r && typeof r != "function" && typeof r != "symbol";
				break;
			case "suppressContentEditableWarning":
			case "suppressHydrationWarning":
			case "defaultValue":
			case "defaultChecked":
			case "innerHTML":
			case "ref":
			case "autoFocus": break;
			case "xlinkHref":
				if (r == null || typeof r == "function" || typeof r == "boolean" || typeof r == "symbol") {
					e.removeAttribute("xlink:href");
					break;
				}
				n = yn(r), e.setAttributeNS("http://www.w3.org/1999/xlink", "xlink:href", n);
				break;
			case "contentEditable":
			case "spellCheck":
			case "draggable":
			case "value":
			case "autoReverse":
			case "externalResourcesRequired":
			case "focusable":
			case "preserveAlpha":
				r != null && typeof r != "function" && typeof r != "symbol" ? e.setAttribute(n, r) : e.removeAttribute(n);
				break;
			case "inert":
			case "allowFullScreen":
			case "async":
			case "autoPlay":
			case "controls":
			case "credentialless":
			case "default":
			case "defer":
			case "disabled":
			case "disablePictureInPicture":
			case "disableRemotePlayback":
			case "formNoValidate":
			case "hidden":
			case "loop":
			case "noModule":
			case "noValidate":
			case "open":
			case "playsInline":
			case "readOnly":
			case "required":
			case "reversed":
			case "scoped":
			case "seamless":
			case "itemScope":
				r && typeof r != "function" && typeof r != "symbol" ? e.setAttribute(n, "") : e.removeAttribute(n);
				break;
			case "capture":
			case "download":
				!0 === r ? e.setAttribute(n, "") : !1 !== r && r != null && typeof r != "function" && typeof r != "symbol" ? e.setAttribute(n, r) : e.removeAttribute(n);
				break;
			case "cols":
			case "rows":
			case "size":
			case "span":
				r != null && typeof r != "function" && typeof r != "symbol" && !isNaN(r) && 1 <= r ? e.setAttribute(n, r) : e.removeAttribute(n);
				break;
			case "rowSpan":
			case "start":
				r == null || typeof r == "function" || typeof r == "symbol" || isNaN(r) ? e.removeAttribute(n) : e.setAttribute(n, r);
				break;
			case "popover":
				Q("beforetoggle", e), Q("toggle", e), Xt(e, "popover", r);
				break;
			case "xlinkActuate":
				Qt(e, "http://www.w3.org/1999/xlink", "xlink:actuate", r);
				break;
			case "xlinkArcrole":
				Qt(e, "http://www.w3.org/1999/xlink", "xlink:arcrole", r);
				break;
			case "xlinkRole":
				Qt(e, "http://www.w3.org/1999/xlink", "xlink:role", r);
				break;
			case "xlinkShow":
				Qt(e, "http://www.w3.org/1999/xlink", "xlink:show", r);
				break;
			case "xlinkTitle":
				Qt(e, "http://www.w3.org/1999/xlink", "xlink:title", r);
				break;
			case "xlinkType":
				Qt(e, "http://www.w3.org/1999/xlink", "xlink:type", r);
				break;
			case "xmlBase":
				Qt(e, "http://www.w3.org/XML/1998/namespace", "xml:base", r);
				break;
			case "xmlLang":
				Qt(e, "http://www.w3.org/XML/1998/namespace", "xml:lang", r);
				break;
			case "xmlSpace":
				Qt(e, "http://www.w3.org/XML/1998/namespace", "xml:space", r);
				break;
			case "is":
				Xt(e, "is", r);
				break;
			case "innerText":
			case "textContent": return;
			default: if (!(2 < n.length) || n[0] !== "o" && n[0] !== "O" || n[1] !== "n" && n[1] !== "N") n = _n.get(n) || n, Xt(e, n, r);
			else return;
		}
		I = !0;
	}
	function tp(e, t, n, r, a, o) {
		switch (n) {
			case "style":
				hn(e, r, o);
				return;
			case "dangerouslySetInnerHTML":
				if (r != null) {
					if (typeof r != "object" || !("__html" in r)) throw Error(i(61));
					if (n = r.__html, n != null) {
						if (a.children != null) throw Error(i(60));
						o?.__html !== n && (e.innerHTML = n);
					}
				}
				break;
			case "children":
				if (typeof r == "string") pn(e, r);
				else if (typeof r == "number" || typeof r == "bigint") pn(e, "" + r);
				else return;
				break;
			case "onScroll":
				r != null && Q("scroll", e);
				return;
			case "onScrollEnd":
				r != null && Q("scrollend", e);
				return;
			case "onClick":
				r != null && (e.onclick = bn);
				return;
			case "suppressContentEditableWarning":
			case "suppressHydrationWarning":
			case "innerHTML":
			case "ref":
			case "innerText":
			case "textContent": return;
			default:
				if (!Ut.hasOwnProperty(n)) e: {
					if (n[0] === "o" && n[1] === "n" && (a = n.endsWith("Capture"), o = n.slice(2, a ? n.length - 7 : void 0), t = e[Dt] || null, t = t == null ? null : t[n], typeof t == "function" && e.removeEventListener(o, t, a), typeof r == "function")) {
						typeof t != "function" && t !== null && (n in e ? e[n] = null : e.hasAttribute(n) && e.removeAttribute(n)), e.addEventListener(o, r, a);
						break e;
					}
					I = !0, n in e ? e[n] = r : !0 === r ? e.setAttribute(n, "") : Xt(e, n, r);
				}
				return;
		}
		I = !0;
	}
	function np(e, t, n) {
		switch (t) {
			case "div":
			case "span":
			case "svg":
			case "path":
			case "a":
			case "g":
			case "p":
			case "li": break;
			case "img":
				Q("error", e), Q("load", e);
				var r = !1, a = !1, o;
				for (o in n) if (n.hasOwnProperty(o)) {
					var s = n[o];
					if (s != null) switch (o) {
						case "src":
							r = !0;
							break;
						case "srcSet":
							a = !0;
							break;
						case "children":
						case "dangerouslySetInnerHTML": throw Error(i(137, t));
						default: $(e, t, o, s, n, null);
					}
				}
				a && $(e, t, "srcSet", n.srcSet, n, null), r && $(e, t, "src", n.src, n, null);
				return;
			case "input":
				Q("invalid", e);
				var c = o = s = a = null, l = null, u = null;
				for (r in n) if (n.hasOwnProperty(r)) {
					var d = n[r];
					if (d != null) switch (r) {
						case "name":
							a = d;
							break;
						case "type":
							s = d;
							break;
						case "checked":
							l = d;
							break;
						case "defaultChecked":
							u = d;
							break;
						case "value":
							o = d;
							break;
						case "defaultValue":
							c = d;
							break;
						case "children":
						case "dangerouslySetInnerHTML":
							if (d != null) throw Error(i(137, t));
							break;
						default: $(e, t, r, d, n, null);
					}
				}
				cn(e, o, c, l, u, s, a, !1);
				return;
			case "select":
				for (a in Q("invalid", e), r = s = o = null, n) if (n.hasOwnProperty(a) && (c = n[a], c != null)) switch (a) {
					case "value":
						o = c;
						break;
					case "defaultValue":
						s = c;
						break;
					case "multiple": r = c;
					default: $(e, t, a, c, n, null);
				}
				t = o, n = s, e.multiple = !!r, t == null ? n != null && un(e, !!r, n, !0) : un(e, !!r, t, !1);
				return;
			case "textarea":
				for (s in Q("invalid", e), o = a = r = null, n) if (n.hasOwnProperty(s) && (c = n[s], c != null)) switch (s) {
					case "value":
						r = c;
						break;
					case "defaultValue":
						a = c;
						break;
					case "children":
						o = c;
						break;
					case "dangerouslySetInnerHTML":
						if (c != null) throw Error(i(91));
						break;
					default: $(e, t, s, c, n, null);
				}
				fn(e, r, a, o);
				return;
			case "option":
				for (l in n) n.hasOwnProperty(l) && (r = n[l], r != null) && (l === "selected" ? e.selected = r && typeof r != "function" && typeof r != "symbol" : $(e, t, l, r, n, null));
				return;
			case "dialog":
				Q("beforetoggle", e), Q("toggle", e), Q("cancel", e), Q("close", e);
				break;
			case "iframe":
			case "object":
				Q("load", e);
				break;
			case "video":
			case "audio":
				for (r = 0; r < zf.length; r++) Q(zf[r], e);
				break;
			case "image":
				Q("error", e), Q("load", e);
				break;
			case "details":
				Q("toggle", e);
				break;
			case "embed":
			case "source":
			case "link": Q("error", e), Q("load", e);
			case "area":
			case "base":
			case "br":
			case "col":
			case "hr":
			case "keygen":
			case "meta":
			case "param":
			case "track":
			case "wbr":
			case "menuitem":
				for (u in n) if (n.hasOwnProperty(u) && (r = n[u], r != null)) switch (u) {
					case "children":
					case "dangerouslySetInnerHTML": throw Error(i(137, t));
					default: $(e, t, u, r, n, null);
				}
				return;
			default: if (gn(t)) {
				for (d in n) n.hasOwnProperty(d) && (r = n[d], r !== void 0 && tp(e, t, d, r, n, void 0));
				return;
			}
		}
		for (c in n) n.hasOwnProperty(c) && (r = n[c], r != null && $(e, t, c, r, n, null));
	}
	var rp = {};
	function ip(e, t, n, r) {
		switch (t) {
			case "div":
			case "span":
			case "svg":
			case "path":
			case "a":
			case "g":
			case "p":
			case "li": break;
			case "input":
				var a = null, o = null, s = null, c = null, l = null, u = null, d = null;
				for (m in n) {
					var f = n[m];
					if (n.hasOwnProperty(m) && f != null) switch (m) {
						case "checked":
						case "value": break;
						case "defaultValue": l = f;
						default: r.hasOwnProperty(m) || $(e, t, m, null, r, f);
					}
				}
				for (var p in r) {
					var m = r[p];
					if (f = n[p], r.hasOwnProperty(p) && (m != null || f != null)) switch (p) {
						case "type":
							m !== f && (I = !0), o = m;
							break;
						case "name":
							m !== f && (I = !0), a = m;
							break;
						case "checked":
							m !== f && (I = !0), u = m;
							break;
						case "defaultChecked":
							m !== f && (I = !0), d = m;
							break;
						case "value":
							m !== f && (I = !0), s = m;
							break;
						case "defaultValue":
							m !== f && (I = !0), c = m;
							break;
						case "children":
						case "dangerouslySetInnerHTML":
							if (m != null) throw Error(i(137, t));
							break;
						default: m !== f && $(e, t, p, m, r, f);
					}
				}
				sn(e, s, c, l, u, d, o, a);
				return;
			case "select":
				for (o in m = s = c = p = null, n) if (l = n[o], n.hasOwnProperty(o) && l != null) switch (o) {
					case "value": break;
					case "multiple": m = l;
					default: r.hasOwnProperty(o) || $(e, t, o, null, r, l);
				}
				for (a in r) if (o = r[a], l = n[a], r.hasOwnProperty(a) && (o != null || l != null)) switch (a) {
					case "value":
						o !== l && (I = !0), p = o;
						break;
					case "defaultValue":
						o !== l && (I = !0), c = o;
						break;
					case "multiple": o !== l && (I = !0), s = o;
					default: o !== l && $(e, t, a, o, r, l);
				}
				t = c, n = s, r = m, p == null ? !!r != !!n && (t == null ? un(e, !!n, n ? [] : "", !1) : un(e, !!n, t, !0)) : un(e, !!n, p, !1);
				return;
			case "textarea":
				for (c in m = p = null, n) if (a = n[c], n.hasOwnProperty(c) && a != null && !r.hasOwnProperty(c)) switch (c) {
					case "value":
					case "children": break;
					default: $(e, t, c, null, r, a);
				}
				for (s in r) if (a = r[s], o = n[s], r.hasOwnProperty(s) && (a != null || o != null)) switch (s) {
					case "value":
						a !== o && (I = !0), p = a;
						break;
					case "defaultValue":
						a !== o && (I = !0), m = a;
						break;
					case "children": break;
					case "dangerouslySetInnerHTML":
						if (a != null) throw Error(i(91));
						break;
					default: a !== o && $(e, t, s, a, r, o);
				}
				dn(e, p, m);
				return;
			case "option":
				for (var h in n) p = n[h], n.hasOwnProperty(h) && p != null && !r.hasOwnProperty(h) && (h === "selected" ? e.selected = !1 : $(e, t, h, null, r, p));
				for (l in r) p = r[l], m = n[l], r.hasOwnProperty(l) && p !== m && (p != null || m != null) && (l === "selected" ? (p !== m && (I = !0), e.selected = p && typeof p != "function" && typeof p != "symbol") : $(e, t, l, p, r, m));
				return;
			case "img":
			case "link":
			case "area":
			case "base":
			case "br":
			case "col":
			case "embed":
			case "hr":
			case "keygen":
			case "meta":
			case "param":
			case "source":
			case "track":
			case "wbr":
			case "menuitem":
				for (var g in n) p = n[g], n.hasOwnProperty(g) && p != null && !r.hasOwnProperty(g) && $(e, t, g, null, r, p);
				for (u in r) if (p = r[u], m = n[u], r.hasOwnProperty(u) && p !== m && (p != null || m != null)) switch (u) {
					case "children":
					case "dangerouslySetInnerHTML":
						if (p != null) throw Error(i(137, t));
						break;
					default: $(e, t, u, p, r, m);
				}
				return;
			default: if (gn(t)) {
				for (var _ in n) p = n[_], n.hasOwnProperty(_) && p !== void 0 && !r.hasOwnProperty(_) && tp(e, t, _, void 0, r, p);
				for (d in r) p = r[d], m = n[d], !r.hasOwnProperty(d) || p === m || p === void 0 && m === void 0 || tp(e, t, d, p, r, m);
				return;
			}
		}
		for (var v in n) p = n[v], n.hasOwnProperty(v) && p != null && !r.hasOwnProperty(v) && $(e, t, v, null, r, p);
		for (f in r) p = r[f], m = n[f], !r.hasOwnProperty(f) || p === m || p == null && m == null || $(e, t, f, p, r, m);
	}
	function ap(e) {
		switch (e) {
			case "css":
			case "script":
			case "font":
			case "img":
			case "image":
			case "input":
			case "link": return !0;
			default: return !1;
		}
	}
	function op() {
		if (typeof performance.getEntriesByType == "function") {
			for (var e = 0, t = 0, n = performance.getEntriesByType("resource"), r = 0; r < n.length; r++) {
				var i = n[r], a = i.transferSize, o = i.initiatorType, s = i.duration;
				if (a && s && ap(o)) {
					for (o = 0, s = i.responseEnd, r += 1; r < n.length; r++) {
						var c = n[r], l = c.startTime;
						if (l > s) break;
						var u = c.transferSize, d = c.initiatorType;
						u && ap(d) && (c = c.responseEnd, o += u * (c < s ? 1 : (s - l) / (c - l)));
					}
					if (--r, t += 8 * (a + o) / (i.duration / 1e3), e++, 10 < e) break;
				}
			}
			if (0 < e) return t / e / 1e6;
		}
		return navigator.connection && (e = navigator.connection.downlink, typeof e == "number") ? e : 5;
	}
	var sp = null, cp = null;
	function lp(e) {
		return e.nodeType === 9 ? e : e.ownerDocument;
	}
	function up(e) {
		switch (e) {
			case "http://www.w3.org/2000/svg": return 1;
			case "http://www.w3.org/1998/Math/MathML": return 2;
			default: return 0;
		}
	}
	function dp(e, t) {
		if (e === 0) switch (t) {
			case "svg": return 1;
			case "math": return 2;
			default: return 0;
		}
		return e === 1 && t === "foreignObject" ? 0 : e;
	}
	function fp(e, t, n, r) {
		return n = lp(n).createElement(e), n[P] = r, n[Dt] = t, np(n, e, t), Bt(n), n;
	}
	function pp(e, t) {
		return e === "textarea" || e === "noscript" || typeof t.children == "string" || typeof t.children == "number" || typeof t.children == "bigint" || typeof t.dangerouslySetInnerHTML == "object" && t.dangerouslySetInnerHTML !== null && t.dangerouslySetInnerHTML.__html != null;
	}
	var mp = null;
	function hp() {
		var e = window.event;
		return e && e.type === "popstate" ? e !== mp && (mp = e, !0) : (mp = null, !1);
	}
	var gp = typeof setTimeout == "function" ? setTimeout : void 0, _p = typeof clearTimeout == "function" ? clearTimeout : void 0, vp = typeof Promise == "function" ? Promise : void 0, yp = typeof requestAnimationFrame == "function" ? requestAnimationFrame : gp, bp = typeof queueMicrotask == "function" ? queueMicrotask : vp === void 0 ? gp : function(e) {
		return vp.resolve(null).then(e).catch(xp);
	};
	function xp(e) {
		setTimeout(function() {
			throw e;
		});
	}
	function Sp(e) {
		return e === "head";
	}
	function Cp(e, t) {
		var n = t, r = 0;
		do {
			var i = n.nextSibling;
			if (e.removeChild(n), i && i.nodeType === 8) {
				if (n = i.data, n === "/$" || n === "/&") {
					if (r === 0) {
						e.removeChild(i), Hh(t);
						return;
					}
					r--;
				} else if (n === "$" || n === "$?" || n === "$~" || n === "$!" || n === "&") r++;
				else if (n === "html") _m(e.ownerDocument.documentElement);
				else if (n === "head") {
					n = e.ownerDocument.head, _m(n);
					for (var a = n.firstChild; a;) {
						var o = a.nextSibling, s = a.nodeName;
						a[Nt] || s === "SCRIPT" || s === "STYLE" || s === "LINK" && a.rel.toLowerCase() === "stylesheet" || n.removeChild(a), a = o;
					}
				} else n === "body" && _m(e.ownerDocument.body);
			}
			n = i;
		} while (n);
		Hh(t);
	}
	function wp(e, t) {
		var n = e;
		e = 0;
		do {
			var r = n.nextSibling;
			if (n.nodeType === 1 ? t ? (n._stashedDisplay = n.style.display, n.style.display = "none") : (n.style.display = n._stashedDisplay || "", n.getAttribute("style") === "" && n.removeAttribute("style")) : n.nodeType === 3 && (t ? (n._stashedText = n.nodeValue, n.nodeValue = "") : n.nodeValue = n._stashedText || ""), r && r.nodeType === 8) {
				if (n = r.data, n === "/$") {
					if (e === 0) break;
					e--;
				} else n !== "$" && n !== "$?" && n !== "$~" && n !== "$!" || e++;
			}
			n = r;
		} while (n);
	}
	function Tp(e, t, n) {
		if (t = CSS.escape(t) === t ? t : "r-" + btoa(t).replace(/=/g, ""), e.style.viewTransitionName = t, n != null && (e.style.viewTransitionClass = n), n = getComputedStyle(e), n.display === "inline") {
			if (t = e.getClientRects(), t.length === 1) var r = 1;
			else for (var i = r = 0; i < t.length; i++) {
				var a = t[i];
				0 < a.width && 0 < a.height && r++;
			}
			r === 1 && (e = e.style, e.display = t.length === 1 ? "inline-block" : "block", e.marginTop = "-" + n.paddingTop, e.marginBottom = "-" + n.paddingBottom);
		}
	}
	function Ep(e, t) {
		e = e.style, t = t.style;
		var n = t == null ? null : t.hasOwnProperty("viewTransitionName") ? t.viewTransitionName : t.hasOwnProperty("view-transition-name") ? t["view-transition-name"] : null;
		e.viewTransitionName = n == null || typeof n == "boolean" ? "" : ("" + n).trim(), n = t == null ? null : t.hasOwnProperty("viewTransitionClass") ? t.viewTransitionClass : t.hasOwnProperty("view-transition-class") ? t["view-transition-class"] : null, e.viewTransitionClass = n == null || typeof n == "boolean" ? "" : ("" + n).trim(), e.display === "inline-block" && (t == null ? e.display = e.margin = "" : (n = t.display, e.display = n == null || typeof n == "boolean" ? "" : n, n = t.margin, n == null ? (n = t.hasOwnProperty("marginTop") ? t.marginTop : t["margin-top"], e.marginTop = n == null || typeof n == "boolean" ? "" : n, t = t.hasOwnProperty("marginBottom") ? t.marginBottom : t["margin-bottom"], e.marginBottom = t == null || typeof t == "boolean" ? "" : t) : e.margin = n));
	}
	function Dp(e, t, n) {
		return n = n.ownerDocument.defaultView, {
			rect: e,
			abs: t.position === "absolute" || t.position === "fixed",
			clip: t.clipPath !== "none" || t.overflow !== "visible" || t.filter !== "none" || t.mask !== "none" || t.mask !== "none" || t.borderRadius !== "0px",
			view: 0 <= e.bottom && 0 <= e.right && e.top <= n.innerHeight && e.left <= n.innerWidth
		};
	}
	function Op(e) {
		return Dp(e.getBoundingClientRect(), getComputedStyle(e), e);
	}
	function kp(e) {
		var t = e.getBoundingClientRect();
		t = new DOMRect(t.x + 2e4, t.y + 2e4, t.width, t.height);
		var n = getComputedStyle(e);
		return Dp(t, n, e);
	}
	function Ap(e) {
		return e.documentElement.clientHeight;
	}
	function jp(e) {
		this.addEventListener("load", e), this.addEventListener("error", e);
	}
	function Mp(e, t, n, r, i, a, o, s, c) {
		var l = t.nodeType === 9 ? t : t.ownerDocument;
		try {
			var u = l.startViewTransition({
				update: function() {
					var t = l.defaultView, n = t.navigation && t.navigation.transition, o = l.fonts.status;
					r();
					var s = [];
					if (o === "loaded" && (Ap(l), l.fonts.status === "loading" && s.push(l.fonts.ready)), o = s.length, e !== null) for (var c = e.suspenseyImages, u = 0, d = 0; d < c.length; d++) {
						var f = c[d];
						if (!f.complete) {
							var p = f.getBoundingClientRect();
							if (0 < p.bottom && 0 < p.right && p.top < t.innerHeight && p.left < t.innerWidth) {
								if (u += Xm(f), u > $m) {
									s.length = o;
									break;
								}
								f = new Promise(jp.bind(f)), s.push(f);
							}
						}
					}
					if (0 < s.length) return t = Promise.race([Promise.all(s), new Promise(function(e) {
						return setTimeout(e, 500);
					})]).then(i, i), (n ? Promise.allSettled([n.finished, t]) : t).then(a, a);
					if (i(), n) return n.finished.then(a, a);
					a();
				},
				types: n
			});
			l.__reactViewTransition = u;
			var d = [];
			return u.ready.then(function() {
				for (var e = l.documentElement.getAnimations({ subtree: !0 }), t = 0; t < e.length; t++) {
					var n = e[t], r = n.effect, i = r.pseudoElement;
					if (i != null && i.startsWith("::view-transition")) {
						d.push(n), n = r.getKeyframes();
						for (var a = i = void 0, s = !0, c = 0; c < n.length; c++) {
							var u = n[c], f = u.width;
							if (i === void 0) i = f;
							else if (i !== f) {
								s = !1;
								break;
							}
							if (f = u.height, a === void 0) a = f;
							else if (a !== f) {
								s = !1;
								break;
							}
							delete u.width, delete u.height, u.transform === "none" && delete u.transform;
						}
						s && i !== void 0 && a !== void 0 && (r.setKeyframes(n), s = getComputedStyle(r.target, r.pseudoElement), s.width !== i || s.height !== a) && (s = n[0], s.width = i, s.height = a, s = n[n.length - 1], s.width = i, s.height = a, r.setKeyframes(n));
					}
				}
				o();
			}, function(e) {
				l.__reactViewTransition === u && (l.__reactViewTransition = null);
				try {
					if (typeof e == "object" && e) switch (e.name) {
						case "InvalidStateError": (e.message === "View transition was skipped because document visibility state is hidden." || e.message === "Skipping view transition because document visibility state has become hidden." || e.message === "Skipping view transition because viewport size changed." || e.message === "Transition was aborted because of invalid state") && (e = null);
					}
					e !== null && c(e);
				} finally {
					r(), i(), o();
				}
			}), u.finished.finally(function() {
				for (var e = 0; e < d.length; e++) d[e].cancel();
				l.__reactViewTransition === u && (l.__reactViewTransition = null), s();
			}), u;
		} catch {
			return r(), i(), o(), null;
		}
	}
	function Np(e, t) {
		this._scope = document.documentElement, this._selector = "::view-transition-" + e + "(" + t + ")";
	}
	Np.prototype.animate = function(e, t) {
		return t = typeof t == "number" ? { duration: t } : C({}, t), t.pseudoElement = this._selector, this._scope.animate(e, t);
	}, Np.prototype.getAnimations = function() {
		for (var e = this._scope, t = this._selector, n = e.getAnimations({ subtree: !0 }), r = [], i = 0; i < n.length; i++) {
			var a = n[i].effect;
			a !== null && a.target === e && a.pseudoElement === t && r.push(n[i]);
		}
		return r;
	}, Np.prototype.getComputedStyle = function() {
		return getComputedStyle(this._scope, this._selector);
	};
	function Pp(e) {
		return {
			name: e,
			group: new Np("group", e),
			imagePair: new Np("image-pair", e),
			old: new Np("old", e),
			new: new Np("new", e)
		};
	}
	function Fp(e) {
		this._fragmentFiber = e, this._observers = this._eventListeners = null;
	}
	Fp.prototype.addEventListener = function(e, t, n) {
		var r = null, i = null;
		if (!(n != null && typeof n != "boolean" && (r = n.signal || null, r !== null && r.aborted))) {
			this._eventListeners === null && (this._eventListeners = []);
			var a = this._eventListeners;
			if (Bp(a, e, t, n) === -1) {
				var o = this, s = t;
				n != null && typeof n != "boolean" && !0 === n.once && (s = function(r) {
					o.removeEventListener(e, t, n), typeof t == "function" ? t.call(this, r) : t.handleEvent(r);
				}), r !== null && (i = o.removeEventListener.bind(o, e, t, n), r.addEventListener("abort", i, { once: !0 }), i = r.removeEventListener.bind(r, "abort", i)), r = Rp(n), a.push({
					type: e,
					listener: t,
					optionsOrUseCapture: n,
					attachedListener: s,
					cleanup: i
				}), h(this._fragmentFiber.child, !1, Ip, e, s, r);
			}
			this._eventListeners = a;
		}
	};
	function Ip(e, t, n, r) {
		return b(e).addEventListener(t, n, r), !1;
	}
	Fp.prototype.removeEventListener = function(e, t, n) {
		var r = this._eventListeners;
		if (r !== null && (t = Bp(r, e, t, n), t !== -1)) {
			var i = r[t];
			n = i.attachedListener;
			var a = i.cleanup;
			i = Rp(i.optionsOrUseCapture), h(this._fragmentFiber.child, !1, Lp, e, n, i), r.splice(t, 1), a !== null && a();
		}
	};
	function Lp(e, t, n, r) {
		return b(e).removeEventListener(t, n, r), !1;
	}
	function Rp(e) {
		return e != null && typeof e != "boolean" && (!0 === e.once || e.signal instanceof AbortSignal) ? {
			capture: e.capture,
			passive: e.passive
		} : e;
	}
	function zp(e) {
		return e == null ? "c=0" : typeof e == "boolean" ? "c=" + (e ? "1" : "0") : "c=" + (e.capture ? "1" : "0");
	}
	function Bp(e, t, n, r) {
		if (e.length === 0) return -1;
		r = zp(r);
		for (var i = 0; i < e.length; i++) {
			var a = e[i];
			if (a.type === t && a.listener === n && zp(a.optionsOrUseCapture) === r) return i;
		}
		return -1;
	}
	Fp.prototype.dispatchEvent = function(e) {
		var t = g(this._fragmentFiber);
		if (t === null) return !0;
		t = b(t);
		var n = this._eventListeners;
		if (n !== null && 0 < n.length || !e.bubbles) {
			var r = t.nodeType === 9 ? t.createComment("") : document.createTextNode("");
			if (n) for (var i = 0; i < n.length; i++) {
				var a = n[i];
				r.addEventListener(a.type, a.attachedListener, Rp(a.optionsOrUseCapture));
			}
			if (t.appendChild(r), e = r.dispatchEvent(e), n) for (i = 0; i < n.length; i++) a = n[i], r.removeEventListener(a.type, a.attachedListener, Rp(a.optionsOrUseCapture));
			return t.removeChild(r), e;
		}
		return t.dispatchEvent(e);
	}, Fp.prototype.focus = function(e) {
		h(this._fragmentFiber.child, !0, Vp, e, void 0, void 0);
	};
	function Vp(e, t) {
		return e.tag !== 6 && (e = b(e), pm(e, t));
	}
	Fp.prototype.focusLast = function(e) {
		var t = [];
		h(this._fragmentFiber.child, !0, Hp, t, void 0, void 0);
		for (var n = t.length - 1; 0 <= n && !Vp(t[n], e); n--);
	};
	function Hp(e, t) {
		return t.push(e), !1;
	}
	Fp.prototype.blur = function() {
		var e = g(this._fragmentFiber);
		e !== null && (e = b(e), e = lp(e).activeElement, e !== null && h(this._fragmentFiber.child, !1, Up, e, void 0, void 0));
	};
	function Up(e, t) {
		return e.tag !== 6 && (e = b(e), e === t || e.contains(t) ? (t.blur(), !0) : !1);
	}
	Fp.prototype.observeUsing = function(e) {
		this._observers === null && (this._observers = /* @__PURE__ */ new Set()), this._observers.add(e), h(this._fragmentFiber.child, !1, Wp, e, void 0, void 0);
	};
	function Wp(e, t) {
		return e.tag === 6 || (e = b(e), t.observe(e)), !1;
	}
	Fp.prototype.unobserveUsing = function(e) {
		var t = this._observers;
		if (t !== null && t.has(e)) {
			t.delete(e), h(this._fragmentFiber.child, !1, Gp, e, void 0, void 0);
			for (var n = t = 0; n < Kp.length; n++) {
				var r = Kp[n];
				r.fragmentInstance === this && r.observer === e ? e.unobserve(r.instance) : Kp[t++] = r;
			}
			Kp.length = t;
		}
	};
	function Gp(e, t) {
		return e.tag === 6 || (e = b(e), t.unobserve(e)), !1;
	}
	var Kp = [], qp = !1;
	function Jp(e, t, n) {
		Kp.push({
			fragmentInstance: e,
			observer: t,
			instance: n
		}), qp || (qp = !0, mm(function() {
			qp = !1;
			var e = Kp;
			Kp = [];
			for (var t = 0; t < e.length; t++) {
				var n = e[t];
				n.observer.unobserve(n.instance);
			}
		}));
	}
	Fp.prototype.getClientRects = function() {
		var e = [];
		return h(this._fragmentFiber.child, !1, Yp, e, void 0, void 0), e;
	};
	function Yp(e, t) {
		if (e.tag === 6) {
			e = e.stateNode;
			var n = e.ownerDocument.createRange();
			n.selectNodeContents(e), t.push.apply(t, n.getClientRects());
		} else e = b(e), t.push.apply(t, e.getClientRects());
		return !1;
	}
	Fp.prototype.getRootNode = function(e) {
		var t = g(this._fragmentFiber);
		return t === null ? this : b(t).getRootNode(e);
	}, Fp.prototype.compareDocumentPosition = function(e) {
		var t = g(this._fragmentFiber);
		if (t === null) return Node.DOCUMENT_POSITION_DISCONNECTED;
		var n = [];
		h(this._fragmentFiber.child, !1, Hp, n, void 0, void 0);
		var r = b(t);
		if (n.length === 0) {
			if (n = r, _(this._fragmentFiber)) {
				e: {
					for (t = this._fragmentFiber.return; t !== null;) {
						if (t.tag === 4) {
							t = t.stateNode.containerInfo;
							break e;
						}
						if (t.tag === 3 || t.tag === 5 || t.tag === 27) break;
						t = t.return;
					}
					t = null;
				}
				t != null && (n = t);
			}
			t = this._fragmentFiber;
			var i = r = n.compareDocumentPosition(e);
			return n === e ? i = Node.DOCUMENT_POSITION_CONTAINS : r & Node.DOCUMENT_POSITION_CONTAINED_BY && (n = v(t)[1], n === null ? i = Node.DOCUMENT_POSITION_PRECEDING : (e = b(n).compareDocumentPosition(e), i = e === 0 || e & Node.DOCUMENT_POSITION_FOLLOWING ? Node.DOCUMENT_POSITION_FOLLOWING : Node.DOCUMENT_POSITION_PRECEDING)), i |= Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC;
		}
		t = b(n[0]), i = b(n[n.length - 1]);
		var a = _(this._fragmentFiber) ? t.parentElement : r;
		if (a == null) return Node.DOCUMENT_POSITION_DISCONNECTED;
		r = a.compareDocumentPosition(t) & Node.DOCUMENT_POSITION_CONTAINED_BY, a = a.compareDocumentPosition(i) & Node.DOCUMENT_POSITION_CONTAINED_BY;
		var o = t.compareDocumentPosition(e), s = i.compareDocumentPosition(e), c = o & Node.DOCUMENT_POSITION_CONTAINED_BY || s & Node.DOCUMENT_POSITION_CONTAINED_BY;
		return s = r && a && o & Node.DOCUMENT_POSITION_FOLLOWING && s & Node.DOCUMENT_POSITION_PRECEDING, t = r && t === e || a && i === e || c || s ? Node.DOCUMENT_POSITION_CONTAINED_BY : !r && t === e || !a && i === e ? Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC : o, t & Node.DOCUMENT_POSITION_DISCONNECTED || t & Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC || Xp(t, this._fragmentFiber, n[0], n[n.length - 1], e) ? t : Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC;
	};
	function Xp(e, t, n, r, i) {
		var a = It(i);
		if (e & Node.DOCUMENT_POSITION_CONTAINED_BY) {
			if (n = !!a) e: {
				for (; a !== null;) {
					if (a.tag === 7 && (a === t || a.alternate === t)) {
						n = !0;
						break e;
					}
					a = a.return;
				}
				n = !1;
			}
			return n;
		}
		if (e & Node.DOCUMENT_POSITION_CONTAINS) {
			if (a === null) return a = i.ownerDocument, i === a || i === a.documentElement || i === a.body;
			e: {
				for (a = t, t = g(t); a !== null;) {
					if (!(a.tag !== 5 && a.tag !== 3 && a.tag !== 27 || a !== t && a.alternate !== t)) {
						a = !0;
						break e;
					}
					a = a.return;
				}
				a = !1;
			}
			return a;
		}
		return e & Node.DOCUMENT_POSITION_PRECEDING ? ((t = !!a) && !(t = a === n) && (t = re(n, a, S), t === null ? t = !1 : (h(t, !0, x, a, n), a = ee, ee = null, t = a !== null)), t) : e & Node.DOCUMENT_POSITION_FOLLOWING ? ((t = !!a) && !(t = a === r) && (t = re(r, a, S), t === null ? t = !1 : (h(t, !0, ne, a, r), a = ee, te = ee = null, t = a !== null)), t) : !1;
	}
	function Zp(e, t) {
		var n = e.ownerDocument.createRange();
		n.selectNodeContents(e), e = n.getBoundingClientRect(), window.scrollTo(window.scrollX + e.left, t ? window.scrollY + e.top : window.scrollY + e.bottom - window.innerHeight);
	}
	Fp.prototype.scrollIntoView = function(e) {
		if (typeof e == "object") throw Error(i(566));
		var t = [];
		h(this._fragmentFiber.child, !1, Hp, t, void 0, void 0);
		var n = !1 !== e;
		if (t.length === 0) {
			var r = v(this._fragmentFiber);
			if (r = n ? r[1] || r[0] || g(this._fragmentFiber) : r[0] || r[1], r === null) return;
			if (r.tag === 6) {
				e = b(r), Zp(e, n);
				return;
			}
			if (r = b(r), r.nodeType !== 9) {
				if (r.nodeType === 11) {
					n = "host" in r ? r.host : null, n !== null && n.scrollIntoView(e);
					return;
				}
				r.scrollIntoView(e);
			}
		}
		for (r = n ? t.length - 1 : 0; r !== (n ? -1 : t.length);) {
			var a = t[r];
			a.tag === 6 ? (a = b(a), Zp(a, n)) : b(a).scrollIntoView(e), r += n ? -1 : 1;
		}
	};
	function Qp(e, t) {
		return e = b(e), $p(e, t), !1;
	}
	function $p(e, t) {
		e.reactFragments ??= /* @__PURE__ */ new Set(), e.reactFragments.add(t);
	}
	function em(e, t) {
		var n = t._eventListeners;
		if (n !== null) for (var r = 0; r < n.length; r++) {
			var i = n[r];
			e.addEventListener(i.type, i.attachedListener, Rp(i.optionsOrUseCapture));
		}
		e.nodeType !== 3 && (n = t._observers, n !== null && n.forEach(function(n) {
			for (var r = 0, i = 0; i < Kp.length; i++) {
				var a = Kp[i];
				(a.fragmentInstance !== t || a.observer !== n || a.instance !== e) && (Kp[r++] = a);
			}
			Kp.length = r, n.observe(e);
		}), $p(e, t));
	}
	function tm(e, t) {
		var n = t._eventListeners;
		if (n !== null) for (var r = 0; r < n.length; r++) {
			var i = n[r];
			e.removeEventListener(i.type, i.attachedListener, Rp(i.optionsOrUseCapture));
		}
		e.nodeType !== 3 && (n = t._observers, n !== null && n.forEach(function(n) {
			typeof n.rootMargin == "string" ? Jp(t, n, e) : n.unobserve(e);
		}), e.reactFragments != null && e.reactFragments.delete(t));
	}
	function nm(e) {
		var t = e.firstChild;
		for (t && t.nodeType === 10 && (t = t.nextSibling); t;) {
			var n = t;
			switch (t = t.nextSibling, n.nodeName) {
				case "HTML":
				case "HEAD":
				case "BODY":
					nm(n), Ft(n);
					continue;
				case "SCRIPT":
				case "STYLE": continue;
				case "LINK": if (n.rel.toLowerCase() === "stylesheet") continue;
			}
			e.removeChild(n);
		}
	}
	function rm(e, t, n, r) {
		for (; e.nodeType === 1;) {
			var i = n;
			if (e.nodeName.toLowerCase() !== t.toLowerCase()) {
				if (!r && (e.nodeName !== "INPUT" || e.type !== "hidden")) break;
			} else if (!r) {
				if (t === "input" && e.type === "hidden") {
					var a = i.name == null ? null : "" + i.name;
					if (i.type === "hidden" && e.getAttribute("name") === a) return e;
				} else return e;
			} else if (!e[Nt]) switch (t) {
				case "meta":
					if (!e.hasAttribute("itemprop")) break;
					return e;
				case "link":
					if (a = e.getAttribute("rel"), a === "stylesheet" && e.hasAttribute("data-precedence") || a !== i.rel || e.getAttribute("href") !== (i.href == null || i.href === "" ? null : i.href) || e.getAttribute("crossorigin") !== (i.crossOrigin == null ? null : i.crossOrigin) || e.getAttribute("title") !== (i.title == null ? null : i.title)) break;
					return e;
				case "style":
					if (e.hasAttribute("data-precedence")) break;
					return e;
				case "script":
					if (a = e.getAttribute("src"), (a !== (i.src == null ? null : i.src) || e.getAttribute("type") !== (i.type == null ? null : i.type) || e.getAttribute("crossorigin") !== (i.crossOrigin == null ? null : i.crossOrigin)) && a && e.hasAttribute("async") && !e.hasAttribute("itemprop")) break;
					return e;
				default: return e;
			}
			if (e = lm(e.nextSibling), e === null) break;
		}
		return null;
	}
	function im(e, t, n) {
		if (t === "") return null;
		for (; e.nodeType !== 3;) if ((e.nodeType !== 1 || e.nodeName !== "INPUT" || e.type !== "hidden") && !n || (e = lm(e.nextSibling), e === null)) return null;
		return e;
	}
	function am(e, t) {
		for (; e.nodeType !== 8;) if ((e.nodeType !== 1 || e.nodeName !== "INPUT" || e.type !== "hidden") && !t || (e = lm(e.nextSibling), e === null)) return null;
		return e;
	}
	function om(e) {
		return e.data === "$?" || e.data === "$~";
	}
	function sm(e) {
		return e.data === "$!" || e.data === "$?" && e.ownerDocument.readyState !== "loading";
	}
	function cm(e, t) {
		var n = e.ownerDocument;
		if (e.data === "$~") e._reactRetry = t;
		else if (e.data !== "$?" || n.readyState !== "loading") t();
		else {
			var r = function() {
				t(), n.removeEventListener("DOMContentLoaded", r);
			};
			n.addEventListener("DOMContentLoaded", r), e._reactRetry = r;
		}
	}
	function lm(e) {
		for (; e != null; e = e.nextSibling) {
			var t = e.nodeType;
			if (t === 1 || t === 3) break;
			if (t === 8) {
				if (t = e.data, t === "$" || t === "$!" || t === "$?" || t === "$~" || t === "&" || t === "F!" || t === "F") break;
				if (t === "/$" || t === "/&") return null;
			}
		}
		return e;
	}
	var um = null;
	function dm(e) {
		e = e.nextSibling;
		for (var t = 0; e;) {
			if (e.nodeType === 8) {
				var n = e.data;
				if (n === "/$" || n === "/&") {
					if (t === 0) return lm(e.nextSibling);
					t--;
				} else n !== "$" && n !== "$!" && n !== "$?" && n !== "$~" && n !== "&" || t++;
			}
			e = e.nextSibling;
		}
		return null;
	}
	function fm(e) {
		e = e.previousSibling;
		for (var t = 0; e;) {
			if (e.nodeType === 8) {
				var n = e.data;
				if (n === "$" || n === "$!" || n === "$?" || n === "$~" || n === "&") {
					if (t === 0) return e;
					t--;
				} else n !== "/$" && n !== "/&" || t++;
			}
			e = e.previousSibling;
		}
		return null;
	}
	function pm(e, t) {
		function n() {
			r = !0;
		}
		if (e.ownerDocument.activeElement === e) return !0;
		var r = !1;
		try {
			e.ownerDocument.addEventListener("focus", n, !0), (e.focus || HTMLElement.prototype.focus).call(e, t);
		} finally {
			e.ownerDocument.removeEventListener("focus", n, !0);
		}
		return r;
	}
	function mm(e) {
		yp(function() {
			yp(function(t) {
				return e(t);
			});
		});
	}
	function hm(e, t, n) {
		switch (t = lp(n), e) {
			case "html":
				if (e = t.documentElement, !e) throw Error(i(452));
				return e;
			case "head":
				if (e = t.head, !e) throw Error(i(453));
				return e;
			case "body":
				if (e = t.body, !e) throw Error(i(454));
				return e;
			default: throw Error(i(451));
		}
	}
	function gm(e, t, n) {
		for (var r in n) {
			var i = n[r];
			n.hasOwnProperty(r) && i != null && $(e, t, r, null, rp, i);
		}
		n.dangerouslySetInnerHTML != null && (e.textContent = ""), e.onclick === bn && (e.onclick = null), Ft(e);
	}
	function _m(e) {
		for (var t = e.attributes; t.length;) e.removeAttributeNode(t[0]);
		Ft(e);
	}
	var vm = /* @__PURE__ */ new Map(), ym = /* @__PURE__ */ new Set();
	function bm(e) {
		if (typeof e.getRootNode == "function") {
			var t = e.getRootNode();
			if (t.nodeType === 9 || t.nodeType === 11) return t;
		}
		return e.nodeType === 9 ? e : e.ownerDocument;
	}
	var xm = T.d;
	T.d = {
		f: Sm,
		r: Cm,
		D: Em,
		C: Dm,
		L: Om,
		m: km,
		X: jm,
		S: Am,
		M: Mm
	};
	function Sm() {
		var e = xm.f(), t = zd();
		return e || t;
	}
	function Cm(e) {
		var t = Lt(e);
		t !== null && t.tag === 5 && t.type === "form" ? rc(t) : xm.r(e);
	}
	var wm = typeof document > "u" ? null : document;
	function Tm(e, t, n) {
		var r = wm;
		if (r && typeof t == "string" && t) {
			var i = on(t);
			i = "link[rel=\"" + e + "\"][href=\"" + i + "\"]", typeof n == "string" && (i += "[crossorigin=\"" + n + "\"]"), ym.has(i) || (ym.add(i), e = {
				rel: e,
				crossOrigin: n,
				href: t
			}, r.querySelector(i) === null && (t = r.createElement("link"), np(t, "link", e), Bt(t), r.head.appendChild(t)));
		}
	}
	function Em(e) {
		xm.D(e), Tm("dns-prefetch", e, null);
	}
	function Dm(e, t) {
		xm.C(e, t), Tm("preconnect", e, t);
	}
	function Om(e, t, n) {
		xm.L(e, t, n);
		var r = wm;
		if (r && e && t) {
			var i = "link[rel=\"preload\"][as=\"" + on(t) + "\"]";
			t === "image" && n && n.imageSrcSet ? (i += "[imagesrcset=\"" + on(n.imageSrcSet) + "\"]", typeof n.imageSizes == "string" && (i += "[imagesizes=\"" + on(n.imageSizes) + "\"]")) : i += "[href=\"" + on(e) + "\"]";
			var a = i;
			switch (t) {
				case "style":
					a = Pm(e);
					break;
				case "script": a = Rm(e);
			}
			if (!(vm.has(a) || (e = C({
				rel: "preload",
				href: t === "image" && n && n.imageSrcSet ? void 0 : e,
				as: t
			}, n), vm.set(a, e), r.querySelector(i) !== null || t === "style" && r.querySelector(Fm(a)) || t === "script" && r.querySelector(zm(a))))) {
				var o = r.createElement("link");
				np(o, "link", e), t === "style" && (o[Pt] = !0, o.onload = o.onerror = function() {
					Vt(o);
				}), Bt(o), r.head.appendChild(o);
			}
		}
	}
	function km(e, t) {
		xm.m(e, t);
		var n = wm;
		if (n && e) {
			var r = t && typeof t.as == "string" ? t.as : "script", i = "link[rel=\"modulepreload\"][as=\"" + on(r) + "\"][href=\"" + on(e) + "\"]", a = i;
			switch (r) {
				case "audioworklet":
				case "paintworklet":
				case "serviceworker":
				case "sharedworker":
				case "worker":
				case "script": a = Rm(e);
			}
			if (!vm.has(a) && (e = C({
				rel: "modulepreload",
				href: e
			}, t), vm.set(a, e), n.querySelector(i) === null)) {
				switch (r) {
					case "audioworklet":
					case "paintworklet":
					case "serviceworker":
					case "sharedworker":
					case "worker":
					case "script": if (n.querySelector(zm(a))) return;
				}
				r = n.createElement("link"), np(r, "link", e), Bt(r), n.head.appendChild(r);
			}
		}
	}
	function Am(e, t, n) {
		xm.S(e, t, n);
		var r = wm;
		if (r && e) {
			var i = zt(r).hoistableStyles, a = Pm(e);
			t ||= "default";
			var o = i.get(a);
			if (!o) {
				var s = {
					loading: 0,
					preload: null
				};
				if (o = r.querySelector(Fm(a))) s.loading = 5;
				else {
					e = C({
						rel: "stylesheet",
						href: e,
						"data-precedence": t
					}, n), (n = vm.get(a)) && Hm(e, n);
					var c = o = r.createElement("link");
					Bt(c), np(c, "link", e), c._p = new Promise(function(e, t) {
						c.onload = e, c.onerror = t;
					}), c.addEventListener("load", function() {
						s.loading |= 1;
					}), c.addEventListener("error", function() {
						s.loading |= 2;
					}), s.loading |= 4, Vm(o, t, r);
				}
				o = {
					type: "stylesheet",
					instance: o,
					count: 1,
					state: s
				}, i.set(a, o);
			}
		}
	}
	function jm(e, t) {
		xm.X(e, t);
		var n = wm;
		if (n && e) {
			var r = zt(n).hoistableScripts, i = Rm(e), a = r.get(i);
			a || (a = n.querySelector(zm(i)), a || (e = C({
				src: e,
				async: !0
			}, t), (t = vm.get(i)) && Um(e, t), a = n.createElement("script"), Bt(a), np(a, "link", e), n.head.appendChild(a)), a = {
				type: "script",
				instance: a,
				count: 1,
				state: null
			}, r.set(i, a));
		}
	}
	function Mm(e, t) {
		xm.M(e, t);
		var n = wm;
		if (n && e) {
			var r = zt(n).hoistableScripts, i = Rm(e), a = r.get(i);
			a || (a = n.querySelector(zm(i)), a || (e = C({
				src: e,
				async: !0,
				type: "module"
			}, t), (t = vm.get(i)) && Um(e, t), a = n.createElement("script"), Bt(a), np(a, "link", e), n.head.appendChild(a)), a = {
				type: "script",
				instance: a,
				count: 1,
				state: null
			}, r.set(i, a));
		}
	}
	function Nm(e, t, n, r) {
		var a = (a = Pe.current) ? bm(a) : null;
		if (!a) throw Error(i(446));
		switch (e) {
			case "meta":
			case "title": return null;
			case "style": return typeof n.precedence == "string" && typeof n.href == "string" ? (n = Pm(n.href), t = zt(a).hoistableStyles, r = t.get(n), r || (r = {
				type: "style",
				instance: null,
				count: 0,
				state: null
			}, t.set(n, r)), r) : {
				type: "void",
				instance: null,
				count: 0,
				state: null
			};
			case "link":
				if (n.rel === "stylesheet" && typeof n.href == "string" && typeof n.precedence == "string") {
					e = Pm(n.href);
					var o = zt(a).hoistableStyles, s = o.get(e);
					if (s || (a = a.ownerDocument || a, s = {
						type: "stylesheet",
						instance: null,
						count: 0,
						state: {
							loading: 0,
							preload: null
						}
					}, o.set(e, s), (o = a.querySelector(Fm(e))) ? o._p || (s.instance = o, s.state.loading = 5) : (o = vm.get(e), o || (o = {
						rel: "preload",
						as: "style",
						href: n.href,
						crossOrigin: n.crossOrigin,
						integrity: n.integrity,
						media: n.media,
						hrefLang: n.hrefLang,
						referrerPolicy: n.referrerPolicy
					}, vm.set(e, o)), Lm(a, e, o, s.state))), t && r === null) throw Error(i(528, ""));
					return s;
				}
				if (t && r !== null) throw Error(i(529, ""));
				return null;
			case "script": return t = n.async, n = n.src, typeof n == "string" && t && typeof t != "function" && typeof t != "symbol" ? (n = Rm(n), t = zt(a).hoistableScripts, r = t.get(n), r || (r = {
				type: "script",
				instance: null,
				count: 0,
				state: null
			}, t.set(n, r)), r) : {
				type: "void",
				instance: null,
				count: 0,
				state: null
			};
			default: throw Error(i(444, e));
		}
	}
	function Pm(e) {
		return "href=\"" + on(e) + "\"";
	}
	function Fm(e) {
		return "link[rel=\"stylesheet\"][" + e + "]";
	}
	function Im(e) {
		return C({}, e, {
			"data-precedence": e.precedence,
			precedence: null
		});
	}
	function Lm(e, t, n, r) {
		if (t = e.querySelector("link[rel=\"preload\"][as=\"style\"][" + t + "]")) {
			if (!0 !== t[Pt]) {
				r.loading = 1;
				return;
			}
		} else t = e.createElement("link"), t[Pt] = !0, t.onload = t.onerror = Vt.bind(null, t), np(t, "link", n), Bt(t), e.head.appendChild(t);
		r.preload = t, t.addEventListener("load", function() {
			return r.loading |= 1;
		}), t.addEventListener("error", function() {
			return r.loading |= 2;
		});
	}
	function Rm(e) {
		return "[src=\"" + on(e) + "\"]";
	}
	function zm(e) {
		return "script[async]" + e;
	}
	function Bm(e, t, n) {
		if (t.count++, t.instance === null) switch (t.type) {
			case "style":
				var r = e.querySelector("style[data-href~=\"" + on(n.href) + "\"]");
				if (r) return t.instance = r, Bt(r), r;
				var a = C({}, n, {
					"data-href": n.href,
					"data-precedence": n.precedence,
					href: null,
					precedence: null
				});
				return r = (e.ownerDocument || e).createElement("style"), Bt(r), np(r, "style", a), Vm(r, n.precedence, e), t.instance = r;
			case "stylesheet":
				a = Pm(n.href);
				var o = e.querySelector(Fm(a));
				if (o) return t.state.loading |= 4, t.instance = o, Bt(o), o;
				r = Im(n), (a = vm.get(a)) && Hm(r, a), o = (e.ownerDocument || e).createElement("link"), Bt(o);
				var s = o;
				return s._p = new Promise(function(e, t) {
					s.onload = e, s.onerror = t;
				}), np(o, "link", r), t.state.loading |= 4, Vm(o, n.precedence, e), t.instance = o;
			case "script": return o = Rm(n.src), (a = e.querySelector(zm(o))) ? (t.instance = a, Bt(a), a) : (r = n, (a = vm.get(o)) && (r = C({}, n), Um(r, a)), e = e.ownerDocument || e, a = e.createElement("script"), Bt(a), np(a, "link", r), e.head.appendChild(a), t.instance = a);
			case "void": return null;
			default: throw Error(i(443, t.type));
		}
		else t.type === "stylesheet" && !(t.state.loading & 4) && (r = t.instance, t.state.loading |= 4, Vm(r, n.precedence, e));
		return t.instance;
	}
	function Vm(e, t, n) {
		for (var r = n.querySelectorAll("link[rel=\"stylesheet\"][data-precedence],style[data-precedence]"), i = r.length ? r[r.length - 1] : null, a = i, o = 0; o < r.length; o++) {
			var s = r[o];
			if (s.dataset.precedence === t) a = s;
			else if (a !== i) break;
		}
		a ? a.parentNode.insertBefore(e, a.nextSibling) : (t = n.nodeType === 9 ? n.head : n, t.insertBefore(e, t.firstChild));
	}
	function Hm(e, t) {
		e.crossOrigin ??= t.crossOrigin, e.referrerPolicy ??= t.referrerPolicy, e.title ??= t.title;
	}
	function Um(e, t) {
		e.crossOrigin ??= t.crossOrigin, e.referrerPolicy ??= t.referrerPolicy, e.integrity ??= t.integrity;
	}
	var Wm = null;
	function Gm(e, t, n) {
		if (Wm === null) {
			var r = /* @__PURE__ */ new Map(), i = Wm = /* @__PURE__ */ new Map();
			i.set(n, r);
		} else i = Wm, r = i.get(n), r || (r = /* @__PURE__ */ new Map(), i.set(n, r));
		if (r.has(e)) return r;
		for (r.set(e, null), n = n.getElementsByTagName(e), i = 0; i < n.length; i++) {
			var a = n[i];
			if (!(a[Nt] || a[P] || e === "link" && a.getAttribute("rel") === "stylesheet") && a.namespaceURI !== "http://www.w3.org/2000/svg") {
				var o = a.getAttribute(t) || "";
				o = e + o;
				var s = r.get(o);
				s ? s.push(a) : r.set(o, [a]);
			}
		}
		return r;
	}
	function Km(e, t, n) {
		e = e.ownerDocument || e, e.head.insertBefore(n, t === "title" ? e.querySelector("head > title") : null);
	}
	function qm(e, t, n) {
		if (n === 1 || t.itemProp != null) return !1;
		switch (e) {
			case "meta":
			case "title": return !0;
			case "style":
				if (typeof t.precedence != "string" || typeof t.href != "string" || t.href === "") break;
				return !0;
			case "link":
				if (typeof t.rel != "string" || typeof t.href != "string" || t.href === "" || t.onLoad || t.onError) break;
				return t.rel !== "stylesheet" || (e = t.disabled, typeof t.precedence == "string" && e == null);
			case "script": if (t.async && typeof t.async != "function" && typeof t.async != "symbol" && !t.onLoad && !t.onError && t.src && typeof t.src == "string") return !0;
		}
		return !1;
	}
	function Jm(e, t) {
		return e === "img" && t.src != null && t.src !== "" && t.onLoad == null && t.loading !== "lazy";
	}
	function Ym(e) {
		return !(e.type === "stylesheet" && !(e.state.loading & 3));
	}
	function Xm(e) {
		return (e.width || 100) * (e.height || 100) * (typeof devicePixelRatio == "number" ? devicePixelRatio : 1) * .25;
	}
	function Zm(e, t) {
		typeof t.decode == "function" && (e.imgCount++, t.complete || (e.imgBytes += Xm(t), e.suspenseyImages.push(t)), e = rh.bind(e), t.decode().then(e, e));
	}
	function Qm(e, t, n, r) {
		if (n.type === "stylesheet" && (typeof r.media != "string" || !1 !== matchMedia(r.media).matches) && !(n.state.loading & 4)) {
			if (n.instance === null) {
				var i = Pm(r.href), a = t.querySelector(Fm(i));
				if (a) {
					t = a._p, typeof t == "object" && t && typeof t.then == "function" && (e.count++, e = nh.bind(e), t.then(e, e)), n.state.loading |= 4, n.instance = a, Bt(a);
					return;
				}
				a = t.ownerDocument || t, r = Im(r), (i = vm.get(i)) && Hm(r, i), a = a.createElement("link"), Bt(a);
				var o = a;
				o._p = new Promise(function(e, t) {
					o.onload = e, o.onerror = t;
				}), np(a, "link", r), n.instance = a;
			}
			e.stylesheets === null && (e.stylesheets = /* @__PURE__ */ new Map()), e.stylesheets.set(n, t), (t = n.state.preload) && !(n.state.loading & 3) && (e.count++, n = nh.bind(e), t.addEventListener("load", n), t.addEventListener("error", n));
		}
	}
	var $m = 0;
	function eh(e, t) {
		return e.stylesheets && e.count === 0 && ah(e, e.stylesheets), 0 < e.count || 0 < e.imgCount ? function(n) {
			var r = setTimeout(function() {
				if (e.stylesheets && ah(e, e.stylesheets), e.unsuspend) {
					var t = e.unsuspend;
					e.unsuspend = null, t();
				}
			}, 6e4 + t);
			0 < e.imgBytes && $m === 0 && ($m = 62500 * op());
			var i = setTimeout(function() {
				if (e.waitingForImages = !1, e.count === 0 && (e.stylesheets && ah(e, e.stylesheets), e.unsuspend)) {
					var t = e.unsuspend;
					e.unsuspend = null, t();
				}
			}, (e.imgBytes > $m ? 50 : 800) + t);
			return e.unsuspend = n, function() {
				e.unsuspend = null, clearTimeout(r), clearTimeout(i);
			};
		} : null;
	}
	function th(e) {
		if (e.count === 0 && (e.imgCount === 0 || !e.waitingForImages)) {
			if (e.stylesheets) ah(e, e.stylesheets);
			else if (e.unsuspend) {
				var t = e.unsuspend;
				e.unsuspend = null, t();
			}
		}
	}
	function nh() {
		this.count--, th(this);
	}
	function rh() {
		this.imgCount--, th(this);
	}
	var ih = null;
	function ah(e, t) {
		e.stylesheets = null, e.unsuspend !== null && (e.count++, ih = /* @__PURE__ */ new Map(), t.forEach(oh, e), ih = null, nh.call(e));
	}
	function oh(e, t) {
		if (!(t.state.loading & 4)) {
			var n = ih.get(e);
			if (n) var r = n.get(null);
			else {
				n = /* @__PURE__ */ new Map(), ih.set(e, n);
				for (var i = e.querySelectorAll("link[data-precedence],style[data-precedence]"), a = 0; a < i.length; a++) {
					var o = i[a];
					(o.nodeName === "LINK" || o.getAttribute("media") !== "not all") && (n.set(o.dataset.precedence, o), r = o);
				}
				r && n.set(null, r);
			}
			i = t.instance, o = i.getAttribute("data-precedence"), a = n.get(o) || r, a === r && n.set(null, i), n.set(o, i), this.count++, r = nh.bind(this), i.addEventListener("load", r), i.addEventListener("error", r), a ? a.parentNode.insertBefore(i, a.nextSibling) : (e = e.nodeType === 9 ? e.head : e, e.insertBefore(i, e.firstChild)), t.state.loading |= 4;
		}
	}
	var sh = {
		$$typeof: de,
		Provider: null,
		Consumer: null,
		_currentValue: De,
		_currentValue2: De,
		_threadCount: 0
	};
	function ch(e, t, n, r, i, a, o, s, c) {
		this.tag = 1, this.containerInfo = e, this.pingCache = this.current = this.pendingChildren = null, this.timeoutHandle = -1, this.callbackNode = this.next = this.pendingContext = this.context = this.cancelPendingCommit = null, this.callbackPriority = 0, this.expirationTimes = gt(-1), this.entangledLanes = this.shellSuspendCounter = this.errorRecoveryDisabledLanes = this.expiredLanes = this.warmLanes = this.pingedLanes = this.suspendedLanes = this.pendingLanes = 0, this.entanglements = gt(0), this.hiddenUpdates = gt(null), this.identifierPrefix = r, this.onUncaughtError = i, this.onCaughtError = a, this.onRecoverableError = o, this.pooledCache = null, this.pooledCacheLanes = 0, this.formState = c, this.transitionTypes = null, this.incompleteTransitions = /* @__PURE__ */ new Map();
	}
	function lh(e, t, n, r, i, a, o, s, c, l, u, d) {
		return e = new ch(e, t, n, o, c, l, u, d, s), t = 1, !0 === a && (t |= 24), a = Ni(3, null, null, t), e.current = a, a.stateNode = e, t = Ma(), t.refCount++, e.pooledCache = t, t.refCount++, a.memoizedState = {
			element: r,
			isDehydrated: n,
			cache: t
		}, ho(a), e;
	}
	function uh(e) {
		return e ? e = ji : ji;
	}
	function dh(e, t, n, r, i, a) {
		i = uh(i), r.context === null ? r.context = i : r.pendingContext = i, r = _o(t), r.payload = { element: n }, a = a === void 0 ? null : a, a !== null && (r.callback = a), n = vo(e, r, t), n !== null && (Pd(n, e, t), yo(n, e, t));
	}
	function fh(e, t) {
		if (e = e.memoizedState, e !== null && e.dehydrated !== null) {
			var n = e.retryLane;
			e.retryLane = n !== 0 && n < t ? n : t;
		}
	}
	function ph(e, t) {
		fh(e, t), (e = e.alternate) && fh(e, t);
	}
	function mh(e) {
		if (e.tag === 13 || e.tag === 31) {
			var t = Oi(e, 67108864);
			t !== null && Pd(t, e, 67108864), ph(e, 67108864);
		}
	}
	function hh(e) {
		if (e.tag === 13 || e.tag === 31) {
			var t = jd();
			t = St(t);
			var n = Oi(e, t);
			n !== null && Pd(n, e, t), ph(e, t);
		}
	}
	var gh = !0;
	function _h(e, t, n, r) {
		var i = w.T;
		w.T = null;
		var a = T.p;
		try {
			T.p = 2, yh(e, t, n, r);
		} finally {
			T.p = a, w.T = i;
		}
	}
	function vh(e, t, n, r) {
		var i = w.T;
		w.T = null;
		var a = T.p;
		try {
			T.p = 8, yh(e, t, n, r);
		} finally {
			T.p = a, w.T = i;
		}
	}
	function yh(e, t, n, r) {
		if (gh) {
			var i = bh(r);
			if (i === null) Kf(e, t, r, xh, n), Mh(e, r);
			else if (Ph(i, e, t, n, r)) r.stopPropagation();
			else if (Mh(e, r), t & 4 && -1 < jh.indexOf(e)) {
				for (; i !== null;) {
					var a = Lt(i);
					if (a !== null) switch (a.tag) {
						case 3:
							if (a = a.stateNode, a.current.memoizedState.isDehydrated) {
								var o = ut(a.pendingLanes);
								if (o !== 0) {
									var s = a;
									for (s.pendingLanes |= 2, s.entangledLanes |= 2; o;) {
										var c = 1 << 31 - rt(o);
										s.entanglements[1] |= c, o &= ~c;
									}
									Ef(a), !(K & 6) && (gd = j() + 500, Df(0, !1));
								}
							}
							break;
						case 31:
						case 13: s = Oi(a, 2), s !== null && Pd(s, a, 2), zd(), ph(a, 2);
					}
					if (a = bh(r), a === null && Kf(e, t, r, xh, n), a === i) break;
					i = a;
				}
				i !== null && r.stopPropagation();
			} else Kf(e, t, r, null, n);
		}
	}
	function bh(e) {
		return e = xn(e), Sh(e);
	}
	var xh = null;
	function Sh(e) {
		if (xh = null, e = It(e), e !== null) {
			var t = o(e);
			if (t === null) e = null;
			else {
				var n = t.tag;
				if (n === 13) {
					if (e = s(t), e !== null) return e;
					e = null;
				} else if (n === 31) {
					if (e = c(t), e !== null) return e;
					e = null;
				} else if (n === 3) {
					if (t.stateNode.current.memoizedState.isDehydrated) return t.tag === 3 ? t.stateNode.containerInfo : null;
					e = null;
				} else t !== e && (e = null);
			}
		}
		return xh = e, null;
	}
	function Ch(e) {
		switch (e) {
			case "beforetoggle":
			case "cancel":
			case "click":
			case "close":
			case "contextmenu":
			case "copy":
			case "cut":
			case "auxclick":
			case "dblclick":
			case "dragend":
			case "dragstart":
			case "drop":
			case "focusin":
			case "focusout":
			case "input":
			case "invalid":
			case "keydown":
			case "keypress":
			case "keyup":
			case "mousedown":
			case "mouseup":
			case "paste":
			case "pause":
			case "play":
			case "pointercancel":
			case "pointerdown":
			case "pointerup":
			case "ratechange":
			case "reset":
			case "seeked":
			case "submit":
			case "toggle":
			case "touchcancel":
			case "touchend":
			case "touchstart":
			case "volumechange":
			case "change":
			case "selectionchange":
			case "textInput":
			case "compositionstart":
			case "compositionend":
			case "compositionupdate":
			case "beforeblur":
			case "afterblur":
			case "beforeinput":
			case "blur":
			case "fullscreenchange":
			case "fullscreenerror":
			case "focus":
			case "hashchange":
			case "popstate":
			case "select":
			case "selectstart": return 2;
			case "drag":
			case "dragenter":
			case "dragexit":
			case "dragleave":
			case "dragover":
			case "mousemove":
			case "mouseout":
			case "mouseover":
			case "pointermove":
			case "pointerout":
			case "pointerover":
			case "resize":
			case "scroll":
			case "touchmove":
			case "wheel":
			case "mouseenter":
			case "mouseleave":
			case "pointerenter":
			case "pointerleave": return 8;
			case "message": switch (M()) {
				case Je: return 2;
				case Ye: return 8;
				case Xe:
				case Ze: return 32;
				case Qe: return 268435456;
				default: return 32;
			}
			default: return 32;
		}
	}
	var wh = !1, Th = null, Eh = null, Dh = null, Oh = /* @__PURE__ */ new Map(), kh = /* @__PURE__ */ new Map(), Ah = [], jh = "mousedown mouseup touchcancel touchend touchstart auxclick dblclick pointercancel pointerdown pointerup dragend dragstart drop compositionend compositionstart keydown keypress keyup input textInput copy cut paste click change contextmenu reset".split(" ");
	function Mh(e, t) {
		switch (e) {
			case "focusin":
			case "focusout":
				Th = null;
				break;
			case "dragenter":
			case "dragleave":
				Eh = null;
				break;
			case "mouseover":
			case "mouseout":
				Dh = null;
				break;
			case "pointerover":
			case "pointerout":
				Oh.delete(t.pointerId);
				break;
			case "gotpointercapture":
			case "lostpointercapture": kh.delete(t.pointerId);
		}
	}
	function Nh(e, t, n, r, i, a) {
		return e === null || e.nativeEvent !== a ? (e = {
			blockedOn: t,
			domEventName: n,
			eventSystemFlags: r,
			nativeEvent: a,
			targetContainers: [i]
		}, t !== null && (t = Lt(t), t !== null && mh(t)), e) : (e.eventSystemFlags |= r, t = e.targetContainers, i !== null && t.indexOf(i) === -1 && t.push(i), e);
	}
	function Ph(e, t, n, r, i) {
		switch (t) {
			case "focusin": return Th = Nh(Th, e, t, n, r, i), !0;
			case "dragenter": return Eh = Nh(Eh, e, t, n, r, i), !0;
			case "mouseover": return Dh = Nh(Dh, e, t, n, r, i), !0;
			case "pointerover":
				var a = i.pointerId;
				return Oh.set(a, Nh(Oh.get(a) || null, e, t, n, r, i)), !0;
			case "gotpointercapture": return a = i.pointerId, kh.set(a, Nh(kh.get(a) || null, e, t, n, r, i)), !0;
		}
		return !1;
	}
	function Fh(e) {
		var t = It(e.target);
		if (t !== null) {
			var n = o(t);
			if (n !== null) {
				if (t = n.tag, t === 13) {
					if (t = s(n), t !== null) {
						e.blockedOn = t, Tt(e.priority, function() {
							hh(n);
						});
						return;
					}
				} else if (t === 31) {
					if (t = c(n), t !== null) {
						e.blockedOn = t, Tt(e.priority, function() {
							hh(n);
						});
						return;
					}
				} else if (t === 3 && n.stateNode.current.memoizedState.isDehydrated) {
					e.blockedOn = n.tag === 3 ? n.stateNode.containerInfo : null;
					return;
				}
			}
		}
		e.blockedOn = null;
	}
	function Ih(e) {
		if (e.blockedOn !== null) return !1;
		for (var t = e.targetContainers; 0 < t.length;) {
			var n = bh(e.nativeEvent);
			if (n === null) {
				n = e.nativeEvent;
				var r = new n.constructor(n.type, n);
				R = r, n.target.dispatchEvent(r), R = null;
			} else return t = Lt(n), t !== null && mh(t), e.blockedOn = n, !1;
			t.shift();
		}
		return !0;
	}
	function Lh(e, t, n) {
		Ih(e) && n.delete(t);
	}
	function Rh() {
		wh = !1, Th !== null && Ih(Th) && (Th = null), Eh !== null && Ih(Eh) && (Eh = null), Dh !== null && Ih(Dh) && (Dh = null), Oh.forEach(Lh), kh.forEach(Lh);
	}
	function zh(e, n) {
		e.blockedOn === n && (e.blockedOn = null, wh || (wh = !0, t.unstable_scheduleCallback(t.unstable_NormalPriority, Rh)));
	}
	var Bh = null;
	function Vh(e) {
		Bh !== e && (Bh = e, t.unstable_scheduleCallback(t.unstable_NormalPriority, function() {
			Bh === e && (Bh = null);
			for (var t = 0; t < e.length; t += 3) {
				var n = e[t], r = e[t + 1], i = e[t + 2];
				if (typeof r != "function") {
					if (Sh(r || n) === null) continue;
					break;
				}
				var a = Lt(n);
				a !== null && (e.splice(t, 3), t -= 3, tc(a, {
					pending: !0,
					data: i,
					method: n.method,
					action: r
				}, r, i));
			}
		}));
	}
	function Hh(e) {
		function t(t) {
			return zh(t, e);
		}
		Th !== null && zh(Th, e), Eh !== null && zh(Eh, e), Dh !== null && zh(Dh, e), Oh.forEach(t), kh.forEach(t);
		for (var n = 0; n < Ah.length; n++) {
			var r = Ah[n];
			r.blockedOn === e && (r.blockedOn = null);
		}
		for (; 0 < Ah.length && (n = Ah[0], n.blockedOn === null);) Fh(n), n.blockedOn === null && Ah.shift();
		if (n = (e.ownerDocument || e).$$reactFormReplay, n != null) for (r = 0; r < n.length; r += 3) {
			var i = n[r], a = n[r + 1], o = i[Dt] || null;
			if (typeof a == "function") o || Vh(n);
			else if (o) {
				var s = null;
				if (a && a.hasAttribute("formAction")) {
					if (i = a, o = a[Dt] || null) s = o.formAction;
					else if (Sh(i) !== null) continue;
				} else s = o.action;
				typeof s == "function" ? n[r + 1] = s : (n.splice(r, 3), r -= 3), Vh(n);
			}
		}
	}
	function Uh() {
		function e(e) {
			e.canIntercept && e.info === "react-transition" && e.intercept({
				handler: function() {
					return new Promise(function(e) {
						return i = e;
					});
				},
				focusReset: "manual",
				scroll: "manual"
			});
		}
		function t() {
			i !== null && (i(), i = null), r || setTimeout(n, 20);
		}
		function n() {
			if (!r && !navigation.transition) {
				var e = navigation.currentEntry;
				e && e.url != null && navigation.navigate(e.url, {
					state: e.getState(),
					info: "react-transition",
					history: "replace"
				});
			}
		}
		if (typeof navigation == "object") {
			var r = !1, i = null;
			return navigation.addEventListener("navigate", e), navigation.addEventListener("navigatesuccess", t), navigation.addEventListener("navigateerror", t), setTimeout(n, 100), function() {
				r = !0, navigation.removeEventListener("navigate", e), navigation.removeEventListener("navigatesuccess", t), navigation.removeEventListener("navigateerror", t), i !== null && (i(), i = null);
			};
		}
	}
	function Wh(e) {
		this._internalRoot = e;
	}
	Gh.prototype.render = Wh.prototype.render = function(e) {
		var t = this._internalRoot;
		if (t === null) throw Error(i(409));
		dh(t.current, jd(), e, t, null, null);
	}, Gh.prototype.unmount = Wh.prototype.unmount = function() {
		var e = this._internalRoot;
		if (e !== null) {
			this._internalRoot = null;
			var t = e.containerInfo;
			dh(e.current, 2, null, e, null, null), zd(), t[Ot] = null;
		}
	};
	function Gh(e) {
		this._internalRoot = e;
	}
	Gh.prototype.unstable_scheduleHydration = function(e) {
		if (e) {
			var t = wt();
			e = {
				blockedOn: null,
				target: e,
				priority: t
			};
			for (var n = 0; n < Ah.length && t !== 0 && t < Ah[n].priority; n++);
			Ah.splice(n, 0, e), n === 0 && Fh(e);
		}
	};
	var Kh = n.version;
	if (Kh !== "19.3.1") throw Error(i(527, Kh, "19.3.1"));
	T.findDOMNode = function(e) {
		var t = e._reactInternals;
		if (t === void 0) throw typeof e.render == "function" ? Error(i(188)) : (e = Object.keys(e).join(","), Error(i(268, e)));
		return e = d(t), e = e === null ? null : p(e), e = e === null ? null : e.stateNode;
	};
	var qh = {
		bundleType: 0,
		version: "19.3.1",
		rendererPackageName: "react-dom",
		currentDispatcherRef: w,
		reconcilerVersion: "19.3.1"
	};
	if (typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ < "u") {
		var Jh = __REACT_DEVTOOLS_GLOBAL_HOOK__;
		if (!Jh.isDisabled && Jh.supportsFiber) try {
			tt = Jh.inject(qh), N = Jh;
		} catch {}
	}
	e.createRoot = function(e, t) {
		if (!a(e)) throw Error(i(299));
		var n = !1, r = "", o = wc, s = Tc, c = Ec;
		return t != null && (!0 === t.unstable_strictMode && (n = !0), t.identifierPrefix !== void 0 && (r = t.identifierPrefix), t.onUncaughtError !== void 0 && (o = t.onUncaughtError), t.onCaughtError !== void 0 && (s = t.onCaughtError), t.onRecoverableError !== void 0 && (c = t.onRecoverableError)), t = lh(e, 1, !1, null, null, n, r, null, o, s, c, Uh), e[Ot] = t.current, Wf(e), new Wh(t);
	};
})), g = /* @__PURE__ */ o(((e, t) => {
	function n() {
		if (typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ < "u" && typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE == "function") try {
			__REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(n);
		} catch (e) {
			console.error(e);
		}
	}
	n(), t.exports = h();
})), _ = (e) => e.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase(), v = (e) => e.replace(/^([A-Z])|[\s-_]+(\w)/g, (e, t, n) => n ? n.toUpperCase() : t.toLowerCase()), y = (e) => {
	let t = v(e);
	return t.charAt(0).toUpperCase() + t.slice(1);
}, b = (...e) => e.filter((e, t, n) => !!e && e.trim() !== "" && n.indexOf(e) === t).join(" ").trim(), ee = (e) => {
	for (let t in e) if (t.startsWith("aria-") || t === "role" || t === "title") return !0;
}, te = {
	xmlns: "http://www.w3.org/2000/svg",
	width: 24,
	height: 24,
	viewBox: "0 0 24 24",
	fill: "none",
	stroke: "currentColor",
	strokeWidth: 2,
	strokeLinecap: "round",
	strokeLinejoin: "round"
}, x = /* @__PURE__ */ c(u()), ne = (0, x.forwardRef)(({ color: e = "currentColor", size: t = 24, strokeWidth: n = 2, absoluteStrokeWidth: r, className: i = "", children: a, iconNode: o, ...s }, c) => (0, x.createElement)("svg", {
	ref: c,
	...te,
	width: t,
	height: t,
	stroke: e,
	strokeWidth: r ? Number(n) * 24 / Number(t) : n,
	className: b("lucide", i),
	...!a && !ee(s) && { "aria-hidden": "true" },
	...s
}, [...o.map(([e, t]) => (0, x.createElement)(e, t)), ...Array.isArray(a) ? a : [a]])), S = (e, t) => {
	let n = (0, x.forwardRef)(({ className: n, ...r }, i) => (0, x.createElement)(ne, {
		ref: i,
		iconNode: t,
		className: b(`lucide-${_(y(e))}`, `lucide-${e}`, n),
		...r
	}));
	return n.displayName = y(e), n;
}, re = S("arrow-right-left", [
	["path", {
		d: "m16 3 4 4-4 4",
		key: "1x1c3m"
	}],
	["path", {
		d: "M20 7H4",
		key: "zbl0bi"
	}],
	["path", {
		d: "m8 21-4-4 4-4",
		key: "h9nckh"
	}],
	["path", {
		d: "M4 17h16",
		key: "g4d7ey"
	}]
]), C = S("check", [["path", {
	d: "M20 6 9 17l-5-5",
	key: "1gmf2c"
}]]), ie = S("chevron-down", [["path", {
	d: "m6 9 6 6 6-6",
	key: "qrunsl"
}]]), ae = S("chevron-left", [["path", {
	d: "m15 18-6-6 6-6",
	key: "1wnfg3"
}]]), oe = S("chevron-right", [["path", {
	d: "m9 18 6-6-6-6",
	key: "mthhwq"
}]]), se = S("copy", [["rect", {
	width: "14",
	height: "14",
	x: "8",
	y: "8",
	rx: "2",
	ry: "2",
	key: "17jyea"
}], ["path", {
	d: "M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2",
	key: "zix9uf"
}]]), ce = S("download", [
	["path", {
		d: "M12 15V3",
		key: "m9g1x1"
	}],
	["path", {
		d: "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4",
		key: "ih7n3h"
	}],
	["path", {
		d: "m7 10 5 5 5-5",
		key: "brsn70"
	}]
]), le = S("ellipsis", [
	["circle", {
		cx: "12",
		cy: "12",
		r: "1",
		key: "41hilf"
	}],
	["circle", {
		cx: "19",
		cy: "12",
		r: "1",
		key: "1wjl8i"
	}],
	["circle", {
		cx: "5",
		cy: "12",
		r: "1",
		key: "1pcz8c"
	}]
]), ue = S("external-link", [
	["path", {
		d: "M15 3h6v6",
		key: "1q9fwt"
	}],
	["path", {
		d: "M10 14 21 3",
		key: "gplh6r"
	}],
	["path", {
		d: "M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6",
		key: "a6xqqp"
	}]
]), de = S("eye-off", [
	["path", {
		d: "M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49",
		key: "ct8e1f"
	}],
	["path", {
		d: "M14.084 14.158a3 3 0 0 1-4.242-4.242",
		key: "151rxh"
	}],
	["path", {
		d: "M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143",
		key: "13bj9a"
	}],
	["path", {
		d: "m2 2 20 20",
		key: "1ooewy"
	}]
]), fe = S("eye", [["path", {
	d: "M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0",
	key: "1nclc0"
}], ["circle", {
	cx: "12",
	cy: "12",
	r: "3",
	key: "1v7zrd"
}]]), pe = S("frame", [
	["line", {
		x1: "22",
		x2: "2",
		y1: "6",
		y2: "6",
		key: "15w7dq"
	}],
	["line", {
		x1: "22",
		x2: "2",
		y1: "18",
		y2: "18",
		key: "1ip48p"
	}],
	["line", {
		x1: "6",
		x2: "6",
		y1: "2",
		y2: "22",
		key: "a2lnyx"
	}],
	["line", {
		x1: "18",
		x2: "18",
		y1: "2",
		y2: "22",
		key: "8vb6jd"
	}]
]), me = S("hand", [
	["path", {
		d: "M18 11V6a2 2 0 0 0-2-2a2 2 0 0 0-2 2",
		key: "1fvzgz"
	}],
	["path", {
		d: "M14 10V4a2 2 0 0 0-2-2a2 2 0 0 0-2 2v2",
		key: "1kc0my"
	}],
	["path", {
		d: "M10 10.5V6a2 2 0 0 0-2-2a2 2 0 0 0-2 2v8",
		key: "10h0bg"
	}],
	["path", {
		d: "M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15",
		key: "1s1gnw"
	}]
]), he = S("history", [
	["path", {
		d: "M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8",
		key: "1357e3"
	}],
	["path", {
		d: "M3 3v5h5",
		key: "1xhq8a"
	}],
	["path", {
		d: "M12 7v5l4 2",
		key: "1fdv2h"
	}]
]), ge = S("layout-grid", [
	["rect", {
		width: "7",
		height: "7",
		x: "3",
		y: "3",
		rx: "1",
		key: "1g98yp"
	}],
	["rect", {
		width: "7",
		height: "7",
		x: "14",
		y: "3",
		rx: "1",
		key: "6d4xhi"
	}],
	["rect", {
		width: "7",
		height: "7",
		x: "14",
		y: "14",
		rx: "1",
		key: "nxv5o0"
	}],
	["rect", {
		width: "7",
		height: "7",
		x: "3",
		y: "14",
		rx: "1",
		key: "1bb6yr"
	}]
]), _e = S("link-2", [
	["path", {
		d: "M9 17H7A5 5 0 0 1 7 7h2",
		key: "8i5ue5"
	}],
	["path", {
		d: "M15 7h2a5 5 0 1 1 0 10h-2",
		key: "1b9ql8"
	}],
	["line", {
		x1: "8",
		x2: "16",
		y1: "12",
		y2: "12",
		key: "1jonct"
	}]
]), ve = S("maximize-2", [
	["path", {
		d: "M15 3h6v6",
		key: "1q9fwt"
	}],
	["path", {
		d: "m21 3-7 7",
		key: "1l2asr"
	}],
	["path", {
		d: "m3 21 7-7",
		key: "tjx5ai"
	}],
	["path", {
		d: "M9 21H3v-6",
		key: "wtvkvv"
	}]
]), ye = S("minimize-2", [
	["path", {
		d: "m14 10 7-7",
		key: "oa77jy"
	}],
	["path", {
		d: "M20 10h-6V4",
		key: "mjg0md"
	}],
	["path", {
		d: "m3 21 7-7",
		key: "tjx5ai"
	}],
	["path", {
		d: "M4 14h6v6",
		key: "rmj7iw"
	}]
]), be = S("minus", [["path", {
	d: "M5 12h14",
	key: "1ays0h"
}]]), xe = S("mouse-pointer-2", [["path", {
	d: "M4.037 4.688a.495.495 0 0 1 .651-.651l16 6.5a.5.5 0 0 1-.063.947l-6.124 1.58a2 2 0 0 0-1.438 1.435l-1.579 6.126a.5.5 0 0 1-.947.063z",
	key: "edeuup"
}]]), Se = S("panel-bottom", [["rect", {
	width: "18",
	height: "18",
	x: "3",
	y: "3",
	rx: "2",
	key: "afitv7"
}], ["path", {
	d: "M3 15h18",
	key: "5xshup"
}]]), Ce = S("panel-left-close", [
	["rect", {
		width: "18",
		height: "18",
		x: "3",
		y: "3",
		rx: "2",
		key: "afitv7"
	}],
	["path", {
		d: "M9 3v18",
		key: "fh3hqa"
	}],
	["path", {
		d: "m16 15-3-3 3-3",
		key: "14y99z"
	}]
]), we = S("panel-left-open", [
	["rect", {
		width: "18",
		height: "18",
		x: "3",
		y: "3",
		rx: "2",
		key: "afitv7"
	}],
	["path", {
		d: "M9 3v18",
		key: "fh3hqa"
	}],
	["path", {
		d: "m14 9 3 3-3 3",
		key: "8010ee"
	}]
]), Te = S("panel-left", [["rect", {
	width: "18",
	height: "18",
	x: "3",
	y: "3",
	rx: "2",
	key: "afitv7"
}], ["path", {
	d: "M9 3v18",
	key: "fh3hqa"
}]]), Ee = S("panel-right-close", [
	["rect", {
		width: "18",
		height: "18",
		x: "3",
		y: "3",
		rx: "2",
		key: "afitv7"
	}],
	["path", {
		d: "M15 3v18",
		key: "14nvp0"
	}],
	["path", {
		d: "m8 9 3 3-3 3",
		key: "12hl5m"
	}]
]), w = S("panel-right-open", [
	["rect", {
		width: "18",
		height: "18",
		x: "3",
		y: "3",
		rx: "2",
		key: "afitv7"
	}],
	["path", {
		d: "M15 3v18",
		key: "14nvp0"
	}],
	["path", {
		d: "m10 15-3-3 3-3",
		key: "1pgupc"
	}]
]), T = S("panel-right", [["rect", {
	width: "18",
	height: "18",
	x: "3",
	y: "3",
	rx: "2",
	key: "afitv7"
}], ["path", {
	d: "M15 3v18",
	key: "14nvp0"
}]]), De = S("pause", [["rect", {
	x: "14",
	y: "3",
	width: "5",
	height: "18",
	rx: "1",
	key: "kaeet6"
}], ["rect", {
	x: "5",
	y: "3",
	width: "5",
	height: "18",
	rx: "1",
	key: "1wsw3u"
}]]), Oe = S("pin-off", [
	["path", {
		d: "M12 17v5",
		key: "bb1du9"
	}],
	["path", {
		d: "M15 9.34V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H7.89",
		key: "znwnzq"
	}],
	["path", {
		d: "m2 2 20 20",
		key: "1ooewy"
	}],
	["path", {
		d: "M9 9v1.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h11",
		key: "c9qhm2"
	}]
]), ke = S("pin", [["path", {
	d: "M12 17v5",
	key: "bb1du9"
}], ["path", {
	d: "M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z",
	key: "1nkz8b"
}]]), Ae = S("play", [["path", {
	d: "M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z",
	key: "10ikf1"
}]]), je = S("plus", [["path", {
	d: "M5 12h14",
	key: "1ays0h"
}], ["path", {
	d: "M12 5v14",
	key: "s699le"
}]]), E = S("rotate-ccw", [["path", {
	d: "M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8",
	key: "1357e3"
}], ["path", {
	d: "M3 3v5h5",
	key: "1xhq8a"
}]]), Me = S("search", [["path", {
	d: "m21 21-4.34-4.34",
	key: "14j7rj"
}], ["circle", {
	cx: "11",
	cy: "11",
	r: "8",
	key: "4ej97u"
}]]), Ne = S("send", [["path", {
	d: "M14.536 21.686a.5.5 0 0 0 .937-.024l6.5-19a.496.496 0 0 0-.635-.635l-19 6.5a.5.5 0 0 0-.024.937l7.93 3.18a2 2 0 0 1 1.112 1.11z",
	key: "1ffxy3"
}], ["path", {
	d: "m21.854 2.147-10.94 10.939",
	key: "12cjpa"
}]]), Pe = S("square", [["rect", {
	width: "18",
	height: "18",
	x: "3",
	y: "3",
	rx: "2",
	key: "afitv7"
}]]), Fe = S("sticky-note", [["path", {
	d: "M16 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V8Z",
	key: "qazsjp"
}], ["path", {
	d: "M15 3v4a2 2 0 0 0 2 2h4",
	key: "40519r"
}]]), Ie = S("trash-2", [
	["path", {
		d: "M10 11v6",
		key: "nco0om"
	}],
	["path", {
		d: "M14 11v6",
		key: "outv1u"
	}],
	["path", {
		d: "M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6",
		key: "miytrc"
	}],
	["path", {
		d: "M3 6h18",
		key: "d0wm0j"
	}],
	["path", {
		d: "M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2",
		key: "e791ji"
	}]
]), Le = S("type", [
	["path", {
		d: "M12 4v16",
		key: "1654pz"
	}],
	["path", {
		d: "M4 7V5a1 1 0 0 1 1-1h14a1 1 0 0 1 1 1v2",
		key: "e0r10z"
	}],
	["path", {
		d: "M9 20h6",
		key: "s66wpe"
	}]
]), Re = S("upload", [
	["path", {
		d: "M12 3v12",
		key: "1x0j5s"
	}],
	["path", {
		d: "m17 8-5-5-5 5",
		key: "7q97r8"
	}],
	["path", {
		d: "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4",
		key: "ih7n3h"
	}]
]), ze = S("x", [["path", {
	d: "M18 6 6 18",
	key: "1bl5f8"
}], ["path", {
	d: "m6 6 12 12",
	key: "d8bk6v"
}]]), D = g(), O = [
	{
		id: "gemini",
		name: "Gemini (Cloud)",
		kind: "gemini",
		defaultBaseUrl: "",
		defaultModel: "gemini-4-hydrogen",
		needsApiKey: !1,
		description: "Server-managed Gemini 4 Hydrogen with search grounding."
	},
	{
		id: "ollama",
		name: "Ollama (Local / Custom)",
		kind: "openai-compatible",
		defaultBaseUrl: "http://localhost:11434",
		defaultModel: "llama3.2",
		needsApiKey: !1,
		description: "Local Ollama server or Cloudflare tunnel via /v1/chat/completions."
	},
	{
		id: "openai",
		name: "OpenAI",
		kind: "openai-compatible",
		defaultBaseUrl: "https://api.openai.com",
		defaultModel: "gpt-4o-mini",
		needsApiKey: !0,
		description: "Official OpenAI API (GPT-4o-mini, GPT-4o). Server key used securely."
	},
	{
		id: "openrouter",
		name: "OpenRouter",
		kind: "openai-compatible",
		defaultBaseUrl: "https://openrouter.ai/api",
		defaultModel: "anthropic/claude-3.5-sonnet",
		needsApiKey: !0,
		description: "Unified OpenRouter gateway for leading open and proprietary models."
	},
	{
		id: "anthropic",
		name: "Anthropic Claude",
		kind: "anthropic",
		defaultBaseUrl: "https://api.anthropic.com",
		defaultModel: "claude-3-5-sonnet-20241022",
		needsApiKey: !0,
		description: "Direct Anthropic Messages API."
	},
	{
		id: "custom",
		name: "Custom OpenAI Compatible",
		kind: "openai-compatible",
		defaultBaseUrl: "http://localhost:8000",
		defaultModel: "default-model",
		needsApiKey: !0,
		description: "Custom vLLM, LM Studio, TGI, or local OpenAI-compatible endpoint."
	}
];
function k(e) {
	return O.find((t) => t.id === e) || O[0];
}
// src/services/aiProviderConfig.ts
var Be = "career_engine_ai_provider_v1", Ve = "http://localhost:11434";
function He(e) {
	let t = (e || "").trim();
	return t ? t.replace(/\/+$/, "") : Ve;
}
var Ue = {
	provider: "ollama",
	ollamaBaseUrl: Ve,
	ollamaApiKey: "",
	ollamaModel: "gpt-oss:20b",
	availableOllamaModels: []
};
function A(e) {
	if (!e || typeof e != "object") return { ...Ue };
	let t = e.provider && [
		"gemini",
		"ollama",
		"openai",
		"openrouter",
		"anthropic",
		"custom"
	].includes(e.provider) ? e.provider : "ollama", n = k(t), r = He(typeof e.ollamaBaseUrl == "string" && e.ollamaBaseUrl.trim() ? e.ollamaBaseUrl : n.defaultBaseUrl || "http://localhost:11434"), i = typeof e.ollamaApiKey == "string" ? e.ollamaApiKey : "", a = Array.isArray(e.availableOllamaModels) ? Array.from(new Set(e.availableOllamaModels.filter((e) => typeof e == "string" && e.trim().length > 0).map((e) => e.trim()))) : [];
	return {
		provider: t,
		ollamaBaseUrl: r,
		ollamaApiKey: i,
		ollamaModel: typeof e.ollamaModel == "string" && e.ollamaModel.trim() ? e.ollamaModel.trim() : n.defaultModel,
		availableOllamaModels: a
	};
}
function We() {
	try {
		if (typeof localStorage > "u") return { ...Ue };
		let e = localStorage.getItem(Be);
		return e ? A(JSON.parse(e)) : { ...Ue };
	} catch {
		return { ...Ue };
	}
}
var Ge = We();
Ge.provider, Ge.provider === "gemini" || Ge.ollamaModel;
var Ke = /* @__PURE__ */ new Set();
function qe() {
	let e = We();
	return JSON.stringify(e) !== JSON.stringify(Ge) && (Ge = e, Ke.forEach((e) => e(Ge))), Ge;
}
typeof window < "u" && window.addEventListener("storage", (e) => {
	e.key === "career_engine_ai_provider_v1" && qe();
});
function j(e) {
	let t = k(e.provider), n = e.ollamaModel.trim() || t.defaultModel || "No model";
	return {
		providerName: t.name,
		modelName: n,
		fullLabel: `${t.name.split(" ")[0]} • ${n}`
	};
}
// src/core/shared/aiCompletion.ts
var M = {
	maxCallsPerSession: 12,
	timeoutMs: 8e3
}, Je = 0, Ye = 0, Xe = 0, Ze = 0, Qe = 0, $e = 0;
function et() {
	let e = We(), t = j(e), n = e.provider === "ollama" && !!e.ollamaBaseUrl?.trim() || (e.provider === "openai" || e.provider === "openrouter" || e.provider === "custom") && !!e.ollamaBaseUrl?.trim() && !!e.ollamaApiKey?.trim();
	return {
		provider: e.provider,
		model: e.ollamaModel || "unconfigured",
		label: t.fullLabel,
		configured: n
	};
}
async function tt(e, t, n, r) {
	if (typeof window > "u" || typeof fetch != "function" || !et().configured) return null;
	if (r?.signal?.aborted) return Qe += 1, (/* @__PURE__ */ new Date()).toISOString(), r.roleLabel && `${r.roleLabel}`, null;
	if (!r?.bypassBudget && Je >= M.maxCallsPerSession) return $e += 1, Xe += 1, (/* @__PURE__ */ new Date()).toISOString(), `${M.maxCallsPerSession}${M.maxCallsPerSession}`, null;
	let i = Math.max(100, Math.min(3e4, typeof n == "number" && Number.isFinite(n) ? n : M.timeoutMs)), a = We(), o = j(a).fullLabel, s = new AbortController(), c = !1, l = !1, u = () => {
		l = !0, s.abort();
	};
	r?.signal && r.signal.addEventListener("abort", u, { once: !0 });
	let d = window.setTimeout(() => {
		c = !0, s.abort();
	}, i), f = Date.now();
	r?.bypassBudget || (Je += 1), new Date(f).toISOString();
	try {
		let n;
		if (a.provider === "ollama" && a.ollamaBaseUrl) {
			let r = { "Content-Type": "application/json" };
			a.ollamaApiKey.trim() && (r.Authorization = `Bearer ${a.ollamaApiKey.trim()}`);
			let i = await fetch(`${a.ollamaBaseUrl}/api/chat`, {
				method: "POST",
				headers: r,
				signal: s.signal,
				body: JSON.stringify({
					model: a.ollamaModel || "gpt-oss:20b",
					stream: !1,
					messages: [{
						role: "system",
						content: e
					}, {
						role: "user",
						content: t
					}]
				})
			}), c = Math.max(1, Date.now() - f);
			return i.ok ? (n = (await i.json()).message?.content?.trim()) ? (Ye += 1, {
				text: n,
				providerLabel: o,
				latencyMs: c
			}) : (Xe += 1, `${a.provider}`, null) : (Xe += 1, `${i.status}${a.provider}`, null);
		}
		if ((a.provider === "openai" || a.provider === "openrouter" || a.provider === "custom") && a.ollamaBaseUrl && a.ollamaApiKey.trim()) {
			let r = a.ollamaBaseUrl.endsWith("/chat/completions") ? a.ollamaBaseUrl : `${a.ollamaBaseUrl}/chat/completions`, i = await fetch(r, {
				method: "POST",
				headers: {
					"Content-Type": "application/json",
					Authorization: `Bearer ${a.ollamaApiKey.trim()}`
				},
				signal: s.signal,
				body: JSON.stringify({
					model: a.ollamaModel,
					messages: [{
						role: "system",
						content: e
					}, {
						role: "user",
						content: t
					}]
				})
			}), c = Math.max(1, Date.now() - f);
			return i.ok ? (n = (await i.json()).choices?.[0]?.message?.content?.trim()) ? (Ye += 1, {
				text: n,
				providerLabel: o,
				latencyMs: c
			}) : (Xe += 1, `${a.provider}`, null) : (Xe += 1, `${i.status}${a.provider}`, null);
		}
		return null;
	} catch (e) {
		return Math.max(1, Date.now() - f), l || r?.signal?.aborted ? (Qe += 1, r?.roleLabel && `${r.roleLabel}`) : c ? (Ze += 1, Xe += 1, `${i}${r?.roleLabel || a.provider}`) : (Xe += 1, e instanceof Error && e.message.slice(0, 220)), null;
	} finally {
		window.clearTimeout(d), r?.signal && r.signal.removeEventListener("abort", u);
	}
}
// src/interview/constants.ts
var N = [
	{
		id: "q-intro",
		question: "Tell me about yourself.",
		sourceCode: "11.08",
		hint: "Introduce your technical background, relevant strengths, and career direction cleanly."
	},
	{
		id: "q-why-role",
		question: "Why do you want this role?",
		sourceCode: "14.03",
		hint: "Connect your verified skills and project work directly to the stated responsibilities."
	},
	{
		id: "q-leave",
		question: "Why did you leave your previous position?",
		sourceCode: "13.05",
		hint: "Be factual, concise, and accountable. Highlight lessons learned and concrete improvement.",
		isPrivate: !0
	},
	{
		id: "q-supervisor",
		question: "Can we contact your former supervisor?",
		sourceCode: "13.06",
		hint: "Offer honest approved references and ask about standard HR verification when appropriate.",
		isPrivate: !0
	},
	{
		id: "q-remote",
		question: "How do you manage remote work?",
		sourceCode: "11.04",
		hint: "Describe daily routines, asynchronous communication habits, and reliable delivery examples."
	},
	{
		id: "q-skill-gap",
		question: "What if you lack a required skill?",
		sourceCode: "12.02",
		hint: "Be transparent about the gap, point to adjacent fluency, and share a concrete ramp plan."
	},
	{
		id: "q-tenure",
		question: "How long do you intend to stay?",
		sourceCode: "14.07",
		hint: "Commit to contributing seriously to the role without making promises you cannot keep."
	},
	{
		id: "q-difficult",
		question: "Describe a difficult project.",
		sourceCode: "11.02",
		hint: "Walk through a real situation, task, action, and measurable outcome calmly."
	},
	{
		id: "q-ask-employer",
		question: "What questions do you have for us?",
		sourceCode: "12.02",
		hint: "Ask about 90-day expectations, feedback cadence, onboarding support, and next steps."
	}
], nt = [
	{
		label: "Preparation",
		items: [
			"Overview",
			"Question & answer bank",
			"Communication",
			"Career alignment"
		]
	},
	{
		label: "Records",
		items: ["Employment history", "References"]
	},
	{
		label: "Execution",
		items: [
			"Practice",
			"Interview review",
			"Follow-up"
		]
	},
	{
		label: "Reference",
		items: ["Knowledge base"]
	}
], rt = [
	"Prepare",
	"Practice",
	"Live",
	"Review",
	"Follow-up",
	"Offer evaluation"
], it = {
	Prepare: "Overview",
	Practice: "Practice",
	Live: "Question & answer bank",
	Review: "Interview review",
	"Follow-up": "Follow-up",
	"Offer evaluation": "Career alignment"
}, at = {
	Overview: "10.07",
	"Question & answer bank": "11.08",
	"Employment history": "13.05",
	References: "13.06",
	Communication: "12.06",
	"Career alignment": "14.03",
	Practice: "11.02",
	"Interview review": "11.03",
	"Follow-up": "12.03",
	"Knowledge base": "12.08"
}, ot = {
	Overview: "Anchor the role around three concrete employer requirements before drafting extra answers.",
	"Question & answer bank": "Keep spoken answers under 90 seconds unless invited to go deeper on technical detail.",
	"Employment history": "Private workspace. Separate verified facts from personal reflections before any call.",
	References: "Confirm permission and context with each reference before sharing contact details.",
	Communication: "Build from real actions and outcomes; insert a verified guide template when helpful.",
	"Career alignment": "Rate every criterion 1–5 honestly. Weighted fit unlocks once all eight are scored.",
	Practice: "Hide guidance prompts, run the timer, and note where your wording felt rushed or vague.",
	"Interview review": "Capture employer answers and gaps within an hour while specifics are still accurate.",
	"Follow-up": "Employer-safe messages exclude private employment concerns and internal quick notes.",
	"Knowledge base": "Search sections, check off readiness items, insert templates, or restore earlier snapshots."
}, st = [
	{
		key: "Compensation",
		weight: 20
	},
	{
		key: "Remote accessibility",
		weight: 20
	},
	{
		key: "Career alignment",
		weight: 15
	},
	{
		key: "Stability",
		weight: 15
	},
	{
		key: "Work environment",
		weight: 10
	},
	{
		key: "Skill development",
		weight: 10
	},
	{
		key: "Career mobility",
		weight: 5
	},
	{
		key: "Benefits",
		weight: 5
	}
], ct = [
	"Review job description",
	"Research employer",
	"Prepare introduction",
	"Review departure explanations",
	"Confirm references",
	"Prepare employer questions",
	"Test interview equipment",
	"Confirm interview time"
], lt = {
	STAR: [
		"Situation",
		"Task",
		"Action",
		"Result"
	],
	Accountability: [
		"Event",
		"Responsibility",
		"Lesson",
		"Improvement"
	],
	Technical: [
		"Problem",
		"Process",
		"Tools",
		"Result"
	],
	Qualification: [
		"Requirement",
		"Experience",
		"Evidence"
	],
	"Career transition": [
		"Experience",
		"Direction",
		"Opportunity"
	],
	Reapplication: [
		"Interest",
		"Feedback",
		"Development",
		"Future contact"
	],
	Negotiation: [
		"Requirement",
		"Reasoning",
		"Proposal"
	]
}, ut = [
	"resume",
	"portfolio",
	"canvas",
	"knowledge",
	"notebook"
], dt = {
	resume: "Resume",
	portfolio: "Portfolio",
	canvas: "Canvas",
	knowledge: "Knowledge",
	notebook: "Notebook"
}, ft = {
	resume: "Resume",
	portfolio: "Portfolio",
	canvas: "Canvas",
	knowledge: "Knowledge",
	notebook: "Notebook"
}, pt = [
	"Awareness",
	"Canvas",
	"Notebook",
	"Questions",
	"Documents",
	"Knowledge",
	"Tasks"
], mt = [
	"General",
	"Question",
	"Employer answer",
	"Requirement",
	"Concern",
	"Follow-up",
	"Opportunity"
], ht = {
	General: {
		surface: "#1F2329",
		border: "#383F4B",
		label: "#CBD2DC"
	},
	Question: {
		surface: "#262319",
		border: "#6B5823",
		label: "#F3CF72"
	},
	"Employer answer": {
		surface: "#18232E",
		border: "#2D5982",
		label: "#8BC4F9"
	},
	Requirement: {
		surface: "#162620",
		border: "#25674D",
		label: "#5EE0AA"
	},
	Concern: {
		surface: "#2B1B1D",
		border: "#7A3139",
		label: "#F598A1"
	},
	"Follow-up": {
		surface: "#221D2D",
		border: "#594285",
		label: "#C4AEFA"
	},
	Opportunity: {
		surface: "#162526",
		border: "#266568",
		label: "#6AD8DC"
	}
}, gt = [
	{
		id: "general-prep",
		label: "General Interview Preparation",
		description: "Overview checklist with Knowledge guide docked right"
	},
	{
		id: "live-interview",
		label: "Live Interview",
		description: "Question bank paired with live visual Canvas dock"
	},
	{
		id: "technical-interview",
		label: "Technical Interview",
		description: "Question bank, Resume docked, and floating Portfolio"
	},
	{
		id: "employment-history",
		label: "Employment History",
		description: "Private history records with Awareness source guidance"
	},
	{
		id: "company-research",
		label: "Company Research",
		description: "Knowledge library paired with visual mapping Canvas"
	},
	{
		id: "offer-evaluation",
		label: "Offer Evaluation",
		description: "Weighted alignment scorecard with Notebook docked"
	},
	{
		id: "interview-review",
		label: "Interview Review",
		description: "Post-call debrief alongside private Notebook"
	},
	{
		id: "focus-mode",
		label: "Focus Mode",
		description: "Collapse outer Career Engine rails and inner side panes"
	}
];
function _t(e) {
	let t = Date.now().toString(36), n = (e, n, r, i, a, o, s = 210, c = 112) => ({
		id: `cn-${t}-${e}`,
		kind: n,
		category: r,
		text: i,
		x: a,
		y: o,
		w: s,
		h: c
	});
	if (e === "star-map") {
		let e = n("s", "sticky", "General", "Situation\nScope, team context, and initial constraint.", 36, 48), r = n("t", "sticky", "Requirement", "Task\nYour exact ownership and deliverable.", 280, 48), i = n("a", "sticky", "Opportunity", "Action\nKey decisions, tools, and tradeoffs made.", 36, 200), a = n("r", "sticky", "Employer answer", "Result\nVerified outcome, metrics, and lesson.", 280, 200);
		return {
			notes: [
				e,
				r,
				i,
				a
			],
			links: [
				{
					id: `cl-${t}-1`,
					from: e.id,
					to: r.id
				},
				{
					id: `cl-${t}-2`,
					from: r.id,
					to: i.id
				},
				{
					id: `cl-${t}-3`,
					from: i.id,
					to: a.id
				}
			]
		};
	}
	if (e === "offer-compare") {
		let e = n("f", "frame", "General", "Offer Decision Frame", 24, 24, 520, 320), r = n("c", "sticky", "Requirement", "Compensation & Benefits\nBase, bonus, PTO, health.", 48, 72, 215, 108), i = n("rm", "sticky", "Opportunity", "Remote & Schedule\nHours, flexibility, commute.", 295, 72, 215, 108), a = n("rk", "sticky", "Concern", "Risks & Questions\nExpectations, stability, scope.", 48, 208, 215, 108), o = n("nx", "sticky", "Follow-up", "Negotiation Ask\nPriority point and response date.", 295, 208, 215, 108);
		return {
			notes: [
				e,
				r,
				i,
				a,
				o
			],
			links: [{
				id: `cl-${t}-1`,
				from: a.id,
				to: o.id
			}]
		};
	}
	if (e === "company-research") {
		let e = n("core", "shape", "General", "Target Employer\nCore services & clients", 176, 36, 208, 92), r = n("p", "sticky", "Requirement", "Team Priorities\nActive projects & software stack", 32, 168), i = n("o", "sticky", "Opportunity", "Where I Add Value\nMatched skills & proof pieces", 278, 168), a = n("q", "sticky", "Question", "Smart Questions\n90-day success & workflow gaps", 154, 314, 232, 104);
		return {
			notes: [
				e,
				r,
				i,
				a
			],
			links: [
				{
					id: `cl-${t}-1`,
					from: e.id,
					to: r.id
				},
				{
					id: `cl-${t}-2`,
					from: e.id,
					to: i.id
				},
				{
					id: `cl-${t}-3`,
					from: r.id,
					to: a.id
				},
				{
					id: `cl-${t}-4`,
					from: i.id,
					to: a.id
				}
			]
		};
	}
	let r = n("req", "sticky", "Requirement", "Core Role Requirement\nWhat problem are they hiring to solve?", 36, 40), i = n("q", "sticky", "Question", "Key Question Asked\nCapture phrasing verbatim.", 284, 40), a = n("ans", "sticky", "Employer answer", "Employer Answer\nTeam signal, expectations, stack.", 36, 188), o = n("con", "sticky", "Concern", "Private Concern / Gap\nClarify or verify after call.", 284, 188), s = n("fu", "sticky", "Follow-up", "Follow-Up Action\nThank-you point, artifact, deadline.", 160, 336, 224, 104);
	return {
		notes: [
			r,
			i,
			a,
			o,
			s
		],
		links: [
			{
				id: `cl-${t}-1`,
				from: r.id,
				to: i.id
			},
			{
				id: `cl-${t}-2`,
				from: i.id,
				to: a.id
			},
			{
				id: `cl-${t}-3`,
				from: a.id,
				to: s.id
			},
			{
				id: `cl-${t}-4`,
				from: o.id,
				to: s.id
			}
		]
	};
}
var vt = {
	version: 1,
	places: {
		resume: "closed",
		portfolio: "closed",
		canvas: "dock-right",
		knowledge: "closed",
		notebook: "closed"
	},
	lastOpenPlace: {
		resume: "float",
		portfolio: "float",
		canvas: "dock-right",
		knowledge: "dock-right",
		notebook: "dock-right"
	},
	rects: {
		resume: {
			x: 48,
			y: 40,
			w: 460,
			h: 460
		},
		portfolio: {
			x: 104,
			y: 68,
			w: 480,
			h: 460
		},
		canvas: {
			x: 76,
			y: 48,
			w: 580,
			h: 480
		},
		knowledge: {
			x: 132,
			y: 60,
			w: 480,
			h: 460
		},
		notebook: {
			x: 168,
			y: 88,
			w: 410,
			h: 400
		}
	},
	zOrder: [
		"resume",
		"portfolio",
		"canvas",
		"knowledge",
		"notebook"
	],
	pinned: {
		resume: !1,
		portfolio: !1,
		canvas: !1,
		knowledge: !1,
		notebook: !1
	},
	maximized: null,
	rightTab: "Awareness",
	rightWidth: 380,
	rightMaximized: !1,
	navWidth: 220,
	leftDockWidth: 310,
	bottomDockHeight: 240
}, yt = /^(13\.\d+|02\b)|departure|termination|reputation|unverified|risk|former supervisor|employment history|orc\s*§|fishel|emh&t|weakness|personal challenge/i;
function bt(e) {
	let t = [], n = (e || "").split(/\r?\n/), r = null;
	for (let e = 0; e < n.length; e += 1) {
		let i = n[e], a = /^(#{2,4})\s+(.+)$/.exec(i);
		if (a) {
			r && (r.body = r.body.trim(), t.push(r));
			let e = a[1].length, n = a[2].trim(), i = /^(\d{1,2}(?:\.\d{1,2})?)\s*[—–\-:]/.exec(n), o = i ? i[1] : `S${t.length + 1}`;
			r = {
				id: `sec-${t.length}-${o.replace(/[^a-zA-Z0-9]/g, "_")}`,
				code: o,
				level: e,
				title: n,
				body: "",
				isPrivate: yt.test(n)
			};
		} else r && (r.body += `${i}\n`);
	}
	return r && (r.body = r.body.trim(), t.push(r)), t.length === 0 && e.trim().length > 0 && t.push({
		id: "sec-0-doc",
		code: "01",
		level: 2,
		title: "Document overview",
		body: e.trim(),
		isPrivate: !1
	}), t;
}
function xt(e, t) {
	if (t) return e.find((e) => e.code === t) || e.find((e) => e.title.startsWith(`${t} —`) || e.title.startsWith(`${t} -`));
}
function St(e) {
	let t = [], n = /* @__PURE__ */ new Set();
	for (let r of e) {
		let e = r.body.split(/\r?\n/), i = /^10\./.test(r.code) || /^05$/.test(r.code) || /checklist|readiness|action plan|verify|verification/i.test(r.title);
		for (let a = 0; a < e.length; a += 1) {
			let o = e[a].trim(), s = /^[-*]\s+\[([ xX])\]\s+(.+)$/.exec(o);
			if (s) {
				let e = s[2].replace(/\*\*/g, "").trim(), i = `${r.code}::${e.toLowerCase()}`;
				e.length > 3 && !n.has(i) && (n.add(i), t.push({
					id: `chk-${r.code}-${t.length}`,
					sectionCode: r.code,
					sectionTitle: r.title,
					text: e,
					defaultChecked: s[1].toLowerCase() === "x"
				}));
			} else if (i) {
				let e = /^(?:[-*]|\d+\.)\s+(.+)$/.exec(o);
				if (e) {
					let i = e[1].replace(/\*\*/g, "").replace(/`/g, "").trim(), a = `${r.code}::${i.toLowerCase()}`;
					i.length >= 8 && i.length <= 220 && !n.has(a) && (n.add(a), t.push({
						id: `chk-${r.code}-${t.length}`,
						sectionCode: r.code,
						sectionTitle: r.title,
						text: i,
						defaultChecked: !1
					}));
				}
			}
		}
	}
	return t;
}
function Ct(e) {
	let t = [], n = 0;
	for (let r of e) {
		let e = r.body, i = /^12\./.test(r.code) || /^14\./.test(r.code) || /template|script|message|email|follow-up|resignation|outreach|response|wording/i.test(r.title), a = /```(?:[a-zA-Z0-9_-]*)\n([\s\S]*?)```/g, o;
		for (; (o = a.exec(e)) !== null;) {
			let e = o[1].trim();
			if (e.length >= 30) {
				n += 1;
				let i = /subject:|thank you|follow|resign|notice|dear|hi \[|hello \[/i.test(e) ? "follow-up" : "communication";
				t.push({
					id: `tpl-${r.code}-${n}`,
					sectionCode: r.code,
					sectionTitle: r.title,
					label: `${r.title} · Template ${n}`,
					body: e,
					target: i
				});
			}
		}
		if (i) {
			let i = e.split(/\r?\n/).filter((e) => e.trim().startsWith(">")).map((e) => e.replace(/^\s*>\s?/, "")).join("\n").trim();
			i.length >= 35 ? (n += 1, t.push({
				id: `tpl-q-${r.code}-${n}`,
				sectionCode: r.code,
				sectionTitle: r.title,
				label: `${r.title} · Excerpt`,
				body: i,
				target: /^12\.0[345]|follow|thank|resign/i.test(r.title + " " + r.code) ? "follow-up" : "communication"
			})) : !e.includes("```") && e.length >= 80 && e.length <= 1800 && (n += 1, t.push({
				id: `tpl-s-${r.code}-${n}`,
				sectionCode: r.code,
				sectionTitle: r.title,
				label: r.title,
				body: e,
				target: /^12\.0[345]|^14\.|follow|thank|resign/i.test(r.title + " " + r.code) ? "follow-up" : "communication"
			}));
		}
	}
	return t;
}
function wt(e) {
	if (!e) return !1;
	try {
		let t = new URL(e.trim());
		return t.protocol === "https:" || t.protocol === "http:";
	} catch {
		return !1;
	}
}
// src/interview/seedKnowledge.ts
var Tt = "2026 Job Problem.md", Et = "# 2026 Job Problem\n\n**Status:** Open — working document  \n**Created:** December 10, 2026  \n**Category:** Career, employment and financial stability\n\n## 01 — Problem statement\n\nI need to establish a reliable source of income while transitioning toward a career that aligns with my long-term interests in architecture, design and art. My previous CAD and drafting experience provides a professional foundation, but I want my next career move to support both financial stability and creative development.\n\n## 02 — Current challenges\n\n- Limited transportation restricts access to on-site employment.\n- Remote positions that do not require a completed portfolio are a priority.\n- My design portfolio still requires development and refinement.\n- My architecture education is currently paused.\n- I need to balance immediate employment with long-term career alignment.\n- I need a consistent system for identifying, applying to and following up on suitable positions.\n\n## 03 — Existing strengths\n\n- Professional CAD and drafting experience.\n- Experience with AutoCAD, Civil 3D, Revit and design visualization tools.\n- Architectural education and ongoing independent design projects.\n- Ability to develop technical drawings, digital prototypes and structured design documentation.\n\n## 04 — Employment strategy\n\n| Path | Purpose | Priority |\n| --- | --- | --- |\n| Immediate employment | Establish consistent income | High |\n| Remote CAD and technical drafting | Leverage existing professional experience | High |\n| Architecture and design positions | Build a career aligned with long-term goals | High |\n| Contract and freelance work | Develop additional income opportunities | Medium |\n| Portfolio development | Improve access to design-focused positions | High |\n| Education and skills development | Strengthen future qualifications | Ongoing |\n\n## 05 — Action plan\n\n- [ ] Define minimum acceptable pay and monthly income requirements.\n- [ ] Identify remote positions that do not require a portfolio.\n- [ ] Prepare targeted resumes for technical and design-focused roles.\n- [ ] Create an organized application and follow-up tracker.\n- [ ] Reconnect with relevant recruiters and professional contacts.\n- [ ] Complete priority portfolio revisions.\n- [ ] Identify transferable skills and training gaps.\n- [ ] Review employment progress weekly and adjust the strategy.\n\n## 06 — Application tracker\n\n| Company | Position | Work arrangement | Pay | Date applied | Status | Next action |\n| --- | --- | --- | --- | --- | --- | --- |\n| | | | | | | |\n\n## 07 — Unresolved questions\n\n- What is the minimum income necessary for financial stability?\n- Which positions offer the best balance of accessibility, pay and career development?\n- Which portfolio projects should be completed first?\n- What employment compromises are acceptable temporarily?\n\n## 08 — Progress log\n\n| Date | Update | Decision / next step |\n| --- | --- | --- |\n| 2026-12-10 | Initial problem document created | Review and refine priorities |\n| 2026-12-10 | General remote job checklist added | Assess readiness and mark completed items |\n\n## 09 — Additional notes\n\n<!-- Add employment obstacles, recruiter feedback, personal observations and potential solutions here. -->\n\n## 10 — Remote job: general requirements checklist\n\nThis checklist tracks general remote employment readiness. Items are not universal hiring requirements; portfolios, certifications, websites and specialized equipment depend on the position. Some employers provide equipment.\n\n### 10.01 — Professional documents\n\n- [ ] Updated resume\n- [ ] General cover letter template\n- [ ] Professional references\n- [ ] Employment history\n- [ ] Education history\n- [ ] Certifications and licenses\n- [ ] Professional portfolio (if required)\n- [ ] Work samples (if required)\n- [ ] Salary expectations\n\n### 10.02 — Professional identity\n\n- [ ] Updated LinkedIn profile\n- [ ] Professional email address\n- [ ] Professional profile picture\n- [ ] Professional biography\n- [ ] Personal website (optional)\n- [ ] Consistent professional information across platforms\n\n### 10.03 — Hardware and workspace\n\n- [ ] Reliable computer\n- [ ] Reliable internet connection\n- [ ] Webcam\n- [ ] Microphone or headset\n- [ ] Quiet workspace\n- [ ] Comfortable desk and chair\n- [ ] Adequate lighting\n- [ ] Backup internet connection (optional)\n- [ ] Secondary monitor (optional)\n\n### 10.04 — Software and technical skills\n\n- [ ] Microsoft Office\n- [ ] Google Workspace\n- [ ] Microsoft Teams\n- [ ] Zoom\n- [ ] Slack\n- [ ] PDF editing and management\n- [ ] Cloud file management\n- [ ] Screen-sharing capabilities\n- [ ] Basic computer troubleshooting\n- [ ] Password manager\n- [ ] Multifactor authentication\n\n### 10.05 — Professional skills\n\n- [ ] Written communication\n- [ ] Verbal communication\n- [ ] Time management\n- [ ] Independent problem-solving\n- [ ] Task prioritization\n- [ ] Remote collaboration\n- [ ] Digital organization\n- [ ] Meeting etiquette\n- [ ] Ability to work independently\n\n### 10.06 — Job search infrastructure\n\n- [ ] Job board accounts\n- [ ] Job application tracker\n- [ ] Target company list\n- [ ] Target position list\n- [ ] Job search keywords\n- [ ] Job alerts\n- [ ] Recruiter contact list\n- [ ] Application follow-up system\n- [ ] Resume customization system\n- [ ] Company research system\n\n### 10.07 — Interview preparation\n\n- [ ] Professional introduction\n- [ ] Common interview answers\n- [ ] Employment gap explanation (if applicable)\n- [ ] Previous employment departure explanation\n- [ ] Professional accomplishments\n- [ ] Examples of problem-solving\n- [ ] Salary negotiation preparation\n- [ ] Questions for employers\n- [ ] Interview follow-up templates\n- [ ] Technical assessment preparation\n\n### 10.08 — Employment documentation\n\n- [ ] Government-issued identification\n- [ ] Employment authorization\n- [ ] Documents required for employment eligibility verification\n- [ ] Banking information for direct deposit\n- [ ] Tax documentation\n- [ ] Background check information\n- [ ] Secure document storage\n\nKeep sensitive documents and banking details outside this Markdown file. Provide them only through verified, secure employer onboarding channels when appropriate.\n\n### 10.09 — Employment requirements and preferences\n\n- [ ] Minimum acceptable salary\n- [ ] Preferred salary\n- [ ] Full-time or part-time preference\n- [ ] Contract or permanent employment preference\n- [ ] Working hours availability\n- [ ] Time zone compatibility\n- [ ] State residency eligibility\n- [ ] Benefits requirements\n- [ ] Equipment requirements\n- [ ] Travel restrictions\n- [ ] Fully remote versus hybrid preference\n\n### 10.10 — Financial preparation\n\n- [ ] Monthly living expense calculation\n- [ ] Minimum required monthly income\n- [ ] Emergency budget\n- [ ] Financial runway calculation\n- [ ] Temporary income alternatives\n- [ ] Employment transition budget\n\n### 10.11 — Job search performance tracking\n\n- [ ] Applications submitted\n- [ ] Employer responses\n- [ ] Rejections\n- [ ] Interviews scheduled\n- [ ] Interviews completed\n- [ ] Offers received\n- [ ] Application response rate\n- [ ] Interview conversion rate\n- [ ] Weekly performance review\n- [ ] Employment barriers identified\n\n## 11 — Remote Work: Professional Personality Framework\n\nThe goal is to develop professional habits that demonstrate reliability, independence, communication, and accountability without constant supervision—not to change your entire personality.\n\n### 11.01 — Core personality traits\n\n| Trait | Professional behavior |\n|---|---|\n| Self-discipline | Work effectively without supervision. |\n| Reliability | Consistently deliver what you promise. |\n| Accountability | Take responsibility for your decisions and mistakes. |\n| Independence | Solve problems independently while knowing when to ask for help. |\n| Adaptability | Adjust to changing requirements and priorities. |\n| Patience | Handle delays, feedback, and uncertainty. |\n| Initiative | Identify problems and opportunities proactively. |\n| Integrity | Communicate honestly about progress and limitations. |\n| Curiosity | Continuously develop knowledge and skills. |\n| Consistency | Maintain a dependable standard of performance. |\n\n### 11.02 — Communication personality\n\n- [ ] Communicate clearly and professionally.\n- [ ] Provide progress updates without being asked.\n- [ ] Ask specific and meaningful questions.\n- [ ] Accept constructive criticism.\n- [ ] Communicate disagreements respectfully.\n- [ ] Explain technical information simply.\n- [ ] Listen before responding.\n- [ ] Report problems before they become critical.\n- [ ] Respect other people's time.\n- [ ] Maintain appropriate professional boundaries.\n\n### 11.03 — Emotional management\n\n- [ ] Remain professional under pressure.\n- [ ] Manage frustration constructively.\n- [ ] Separate personal feelings from professional decisions.\n- [ ] Avoid making impulsive decisions.\n- [ ] Handle rejection constructively.\n- [ ] Accept that not every task will be interesting.\n- [ ] Manage uncertainty.\n- [ ] Recognize when assistance is needed.\n- [ ] Maintain healthy work-life boundaries.\n\n### 11.04 — Work ethic\n\n- [ ] Start work on time.\n- [ ] Meet deadlines.\n- [ ] Document completed work.\n- [ ] Verify work before submission.\n- [ ] Maintain organized files.\n- [ ] Follow established procedures.\n- [ ] Manage distractions.\n- [ ] Complete tasks before pursuing unrelated ideas.\n- [ ] Continuously improve workflows.\n- [ ] Maintain quality without unnecessary perfectionism.\n\n### 11.05 — Professional personality balance\n\n| Avoid | Develop instead |\n|---|---|\n| Perfectionism | Quality with efficiency |\n| Overthinking | Structured decision-making |\n| Isolation | Independent work with collaboration |\n| Defensiveness | Constructive discussion |\n| Impulsiveness | Intentional decision-making |\n| Excessive compliance | Professional assertiveness |\n| Overworking | Sustainable productivity |\n| Constant reassurance seeking | Confidence supported by evidence |\n| Rigid thinking | Adaptability |\n| Silent frustration | Professional communication |\n\n### 11.06 — Professional archetypes\n\n| Archetype | Primary strengths | Suitable fields |\n|---|---|---|\n| The Analyst | Logical, observant, precise | Data, research, quality assurance |\n| The Designer | Creative, intentional, detail-oriented | Product design, architecture, CAD |\n| The Operator | Organized, consistent, efficient | Administration, operations |\n| The Engineer | Technical, resourceful, systematic | Engineering, IT, development |\n| The Communicator | Articulate, responsive, empathetic | Customer support, recruiting |\n| The Strategist | Analytical, forward-thinking, decisive | Business, planning, management |\n| The Specialist | Focused, knowledgeable, dependable | Technical documentation, drafting |\n\n### 11.07 — Recommended professional identity\n\n**The Designer + The Engineer + The Analyst**\n\nBased on interests in architecture, design, CAD, software development, and systems building.\n\n| Characteristic | Target |\n|---|---|\n| Creativity | High |\n| Technical competence | High |\n| Attention to detail | High |\n| Communication | Clear and intentional |\n| Independence | High |\n| Adaptability | High |\n| Emotional regulation | Consistent |\n| Professional confidence | Evidence-based |\n| Organization | Systematic |\n| Execution | Results-oriented |\n\nThis is a suggested working style based on career interests, not a psychological assessment or a mandatory hiring standard.\n\n### 11.08 — Professional identity statement\n\n> I am an independent, dependable, technically capable, and design-oriented professional. I approach problems systematically, communicate intentionally, accept constructive feedback, and take responsibility for delivering quality work. I continuously develop my capabilities while maintaining professional consistency and accountability.\n\nThe objective is not to become a different person. It is to develop dependable professional habits that employers can trust to deliver results remotely.\n\n---\n\n## 12 — Professional Communication & Employer Relationship Management\n\nTreat every application, rejection, and recruiter interaction as an opportunity to establish a future employment relationship. Identify what you need to accomplish to become a qualified candidate and create a professional reason to reconnect later.\n\n### 12.01 — Communication objectives\n\n- [ ] Establish a positive professional impression.\n- [ ] Identify missing qualifications.\n- [ ] Understand employer expectations.\n- [ ] Obtain constructive feedback.\n- [ ] Identify necessary technical skills.\n- [ ] Establish a professional contact.\n- [ ] Determine whether future applications are welcomed.\n- [ ] Establish a reasonable timeline for reconnecting.\n- [ ] Leave the professional relationship open.\n- [ ] Demonstrate commitment to professional development.\n\n### 12.02 — Questions to ask employers\n\n| Objective | Question |\n|---|---|\n| Identify weaknesses | Are there any specific qualifications I should work toward? |\n| Identify skill gaps | What technical skills would make me a stronger candidate? |\n| Understand expectations | What distinguishes a successful candidate for this position? |\n| Build experience | What type of professional experience would you recommend developing? |\n| Portfolio development | What types of work samples would demonstrate the required capabilities? |\n| Future employment | Would you encourage me to apply again after developing these qualifications? |\n| Maintain contact | Would it be appropriate to reconnect with you in the future? |\n| Alternative opportunities | Are there other positions within your organization that better align with my current experience? |\n\n### 12.03 — Professional message templates\n\n#### After receiving a rejection\n\nThank you for considering my application. Although I understand that I may not currently meet all the expectations for this position, I remain interested in the opportunity and your organization.\n\nIf possible, I would appreciate any feedback regarding the qualifications, experience, or technical skills I could develop to become a stronger candidate in the future.\n\nI would also appreciate the opportunity to reconnect or apply again once I have strengthened these areas.\n\nThank you for your time and consideration.\n\n#### When interested in a position you are not yet qualified for\n\nI'm very interested in this position and the professional direction it represents. While I recognize that I may need to develop additional qualifications, I would like to better understand what your organization expects from a successful candidate.\n\nAre there specific skills, certifications, experiences, or work samples you would recommend developing before applying?\n\nMy goal is to become a genuinely qualified candidate and potentially pursue this opportunity in the future.\n\n#### Reconnecting after improving your qualifications\n\nI wanted to reconnect following our previous communication regarding employment opportunities within your organization.\n\nSince our last interaction, I have been actively developing my professional qualifications and strengthening the skills relevant to the position.\n\nI would appreciate the opportunity to share my updated qualifications and be considered for any current or future opportunities that align with my experience.\n\nThank you again for your previous time and consideration.\n\n### 12.04 — Employer relationship tracker\n\n| Data field | Purpose |\n|---|---|\n| Company name | Potential employer |\n| Position | Target opportunity |\n| Contact name | Recruiter or hiring manager |\n| Contact information | Future communication |\n| Application date | Employment history |\n| Application outcome | Track decisions |\n| Employer feedback | Identify weaknesses |\n| Missing qualifications | Development requirements |\n| Required software | Technical development |\n| Required experience | Career development |\n| Portfolio requirements | Project development |\n| Reapplication eligibility | Whether future applications are welcomed |\n| Reapplication date | Planned follow-up |\n| Last communication | Relationship management |\n| Qualification progress | Track improvements |\n| Next action | Maintain momentum |\n\n### 12.05 — Employer relationship status\n\n| Status | Meaning |\n|---|---|\n| Identified | Potential employer discovered |\n| Researching | Reviewing employment requirements |\n| Contacted | Initial communication established |\n| Applied | Application submitted |\n| Interviewed | Participated in an interview |\n| Not selected | Application unsuccessful |\n| Feedback requested | Waiting for employer guidance |\n| Development required | Qualifications need improvement |\n| Developing qualifications | Actively addressing skill gaps |\n| Ready to reapply | Identified qualifications addressed |\n| Reapplied | New application submitted |\n| Relationship maintained | Contact remains open |\n| Hired | Employment secured |\n\n### 12.06 — Communication principles\n\n| Avoid saying | Say instead |\n|---|---|\n| Why didn't you hire me? | What could make me a stronger candidate? |\n| I'm not good enough. | I'm currently developing additional qualifications. |\n| Please give me another chance. | I would appreciate future consideration. |\n| I really need a job. | I'm interested in contributing to your organization. |\n| I can do anything. | My experience and capabilities align with these responsibilities. |\n| I don't have experience. | I'm actively developing experience in this area. |\n| I'll apply again someday. | I intend to reconnect after strengthening these qualifications. |\n\n### 12.07 — Continuous employment development cycle\n\n```text\nIdentify Employer\n        ↓\nReview Position Requirements\n        ↓\nApply or Establish Contact\n        ↓\nReceive Employer Response\n        ↓\nRequest Constructive Feedback\n        ↓\nIdentify Qualification Gaps\n        ↓\nDevelop Skills and Experience\n        ↓\nDocument Evidence of Improvement\n        ↓\nReconnect With Employer\n        ↓\nReapply\n```\n\n### 12.08 — Professional philosophy\n\nBuild a **network of potential employers**, rather than a collection of unsuccessful applications.\n\nAn employer that rejects your application in 2026 could become an employer in 2027 if your qualifications improve and a suitable position becomes available.\n\nNot every employer will provide feedback or respond to follow-up messages. When that happens, use the published job requirements to establish your development goals, respect their communication boundaries, and check their reapplication policy before applying again.\n\n---\n\n## 13 — Employment History, Professional Reputation Recovery & Reference Management\n\nThe objective is not to hide employment history but to present it truthfully, rebuild professional credibility, and provide evidence of growth.\n\n### 13.01 — Types of employment checks\n\n| Type | What the employer investigates |\n|---|---|\n| Employment verification | Employment dates and job titles. |\n| Professional reference | Work ethic, performance, skills, and professional behavior. |\n| Rehire eligibility | Whether a previous employer would consider rehiring you. |\n| Background check | Employment history, education, and other relevant records. |\n| Informal reference check | Information obtained through professional contacts. |\n| Technical assessment | Current ability to perform the job. |\n\nOhio Revised Code § 4113.71 generally protects former employers disclosing job performance information, subject to exceptions including knowingly false information, deliberate deception, bad faith, malicious intent, or unlawful discrimination. See the legal resources below.\n\n### 13.02 — Personal employment history audit\n\n| Information | What to investigate |\n|---|---|\n| Reason for leaving | Resignation, termination, layoff, or other circumstances |\n| Professional relationship | Positive, neutral, negative, or unknown |\n| Performance history | Accomplishments and documented problems |\n| Management relationship | Relationship with previous supervisors |\n| Coworker relationships | Potential alternative references |\n| Rehire eligibility | Eligible, ineligible, or unknown |\n| HR reference policy | What information the company normally discloses |\n| Outstanding conflicts | Unresolved professional disagreements |\n| Recovery potential | Whether the relationship can be repaired |\n| Supporting evidence | Documents demonstrating capabilities |\n\nDo not automatically assume that every previous employer will give a negative reference. Find out what can be verified.\n\n### 13.03 — Alternative professional references\n\n| Reference source | What they can demonstrate |\n|---|---|\n| Former coworkers | Collaboration and technical capabilities |\n| Previous project managers | Project execution and reliability |\n| College professors | Academic and technical capabilities |\n| Previous supervisors | Professional performance |\n| Freelance clients | Independent execution |\n| Professional mentors | Professional development |\n| Volunteer coordinators | Reliability and commitment |\n| Business collaborators | Communication and accountability |\n| Contract employers | Recent professional performance |\n\nTarget: establish three to five dependable professional references who have agreed to provide an honest recommendation, subject to each hiring company's requirements.\n\n### 13.04 — Contact previous employers\n\n**Email subject: Employment Verification and Reference Policy Inquiry**\n\nHello,\n\nI am currently preparing for future employment opportunities and organizing my professional employment records.\n\nI wanted to inquire about the company's standard policy regarding employment verification and professional reference requests from prospective employers.\n\nSpecifically, I would appreciate clarification regarding what information is typically disclosed during these requests and whether employment verification should be directed to Human Resources.\n\nThank you for your time and assistance.\n\nBest regards,  \nAlex Morgan\n\nHR may decline to provide specific information.\n\n### 13.05 — Prepare for difficult interview questions\n\n| Avoid | Develop instead |\n|---|---|\n| Blaming previous management | Taking responsibility for your own decisions |\n| Criticizing previous employers | Explaining differences in expectations |\n| Hiding employment problems | Demonstrating professional growth |\n| Overexplaining personal circumstances | Providing relevant professional context |\n| Becoming defensive | Remaining composed and factual |\n| Making unsupported excuses | Providing evidence of improvement |\n| Pretending nothing happened | Acknowledging lessons learned |\n\n**Previous employment explanation — use only if accurate:**\n\n> There were aspects of my previous employment experience that I could have handled more effectively. Since then, I have taken time to evaluate my professional decisions, communication practices, and long-term career direction.\n>\n> I recognize the importance of accountability, consistency, and maintaining positive professional relationships.\n>\n> My focus moving forward is to demonstrate my capabilities through reliable performance, clear communication, and continued professional development. I would welcome the opportunity to demonstrate that growth.\n\n### 13.06 — Request separate employment and reference verification\n\n> I would be happy to provide professional references who can speak directly to my technical abilities, work quality, and professional development.\n>\n> For verification of my previous employment, I would prefer that inquiries be directed through the respective Human Resources departments.\n>\n> I can also provide additional documentation or complete a technical assessment to demonstrate my current qualifications.\n\nThe prospective employer may still require contact with a previous supervisor. This request does not guarantee that they will limit their investigation.\n\n### 13.07 — Professional evidence package\n\n- [ ] Employment verification letters\n- [ ] Previous performance evaluations\n- [ ] Professional recommendation letters\n- [ ] Technical certifications\n- [ ] College transcripts\n- [ ] Completed professional projects\n- [ ] Documented technical assessments\n- [ ] Professional development records\n- [ ] Freelance client testimonials\n- [ ] Documented project accomplishments\n- [ ] Professional communication samples\n- [ ] Personal design projects\n- [ ] Technical software demonstrations\n- [ ] Professional portfolio\n- [ ] Recent employment references\n- [ ] Training completion records\n\nOnly include previous company work that you have permission to disclose.\n\n### 13.08 — Professional reputation recovery plan\n\n| Phase | Objective | Action |\n|---|---|---|\n| 01 | Investigate | Understand previous employment history. |\n| 02 | Accountability | Identify decisions and behaviors to improve. |\n| 03 | Repair | Reconnect with former professional contacts where appropriate. |\n| 04 | Development | Strengthen technical and professional skills. |\n| 05 | Evidence | Document improvements. |\n| 06 | New experience | Complete contract, freelance, or volunteer work. |\n| 07 | References | Establish new professional relationships. |\n| 08 | Employment | Secure a new position. |\n| 09 | Stability | Establish a consistent employment record. |\n| 10 | Advancement | Use recent performance to pursue better opportunities. |\n\n### 13.09 — Legal rights and resources\n\nWhen an employer uses a third-party background screening company, federal law generally requires written permission. Before an adverse decision based on that report, applicants generally have the right to receive a copy and dispute inaccurate information. These specific protections do not necessarily apply to ordinary direct reference calls.\n\n- [Ohio Employment Reference Law — ORC § 4113.71](https://codes.ohio.gov/ohio-revised-code/section-4113.71)\n- [FTC — Employer Background Checks and Your Rights](https://consumer.ftc.gov/articles/employer-background-checks-and-your-rights)\n- [Ohio Legal Help — Employment Law](https://www.ohiolegalhelp.org/topic/employment-law-ohio)\n\nThese resources are carried forward from the preceding discussion; they have not been independently reverified during this document update.\n\n### 13.10 — Personal implementation strategy\n\nConsidering previous experience with Team Fishel and EMH&T and the intended transition toward architecture and design-focused employment, focus on building a newer professional record rather than depending entirely on previous employment relationships.\n\n| Priority | Objective |\n|---|---|\n| High | Determine previous employers' reference policies |\n| High | Identify former coworkers willing to recommend you |\n| High | Prepare truthful explanations for previous departures |\n| High | Establish new professional references |\n| High | Complete independent design and technical projects |\n| High | Pursue short-term remote contracts |\n| Medium | Repair previous professional relationships where appropriate |\n| Medium | Obtain additional technical certifications |\n| Ongoing | Document professional growth and accomplishments |\n\nWhat former employers would actually say remains unknown. This strategy addresses potential risk rather than assuming negative opinions.\n\n**You cannot completely control what previous employers say about you, but you can control how much credible, recent evidence a prospective employer has when evaluating you.**\n\n---\n\n## 14 — Professional Employment Transition Strategy\n\nAccept employment, establish a positive professional record, and pursue better opportunities without unnecessarily damaging professional relationships. Maintain career mobility while being dependable in each position.\n\n### 14.01 — Employment principles\n\n- [ ] Accept positions you can genuinely commit to while employed.\n- [ ] Understand responsibilities before accepting an offer.\n- [ ] Maintain professional performance regardless of long-term plans.\n- [ ] Avoid making promises about how many years you intend to stay.\n- [ ] Continue developing professional qualifications.\n- [ ] Maintain positive relationships with management and coworkers.\n- [ ] Avoid resigning impulsively.\n- [ ] Separate temporary frustration from long-term career decisions.\n- [ ] Protect your professional reputation.\n- [ ] Leave each position in an organized and respectful manner.\n\n### 14.02 — Establish employment expectations\n\n| Employment category | Purpose |\n|---|---|\n| Transitional employment | Establish financial stability while developing qualifications. |\n| Career development employment | Gain experience and technical knowledge. |\n| Contract employment | Complete defined assignments with clear end dates. |\n| Long-term employment | Establish a sustainable professional career. |\n| Strategic employment | Develop experience that supports future career opportunities. |\n| Freelance employment | Generate income and build independent professional references. |\n\nA position does not need to be your permanent career to deserve your professional commitment.\n\n### 14.03 — Employment acceptance checklist\n\n| Requirement | Review |\n|---|---|\n| Compensation | Does it meet my financial needs? |\n| Schedule | Can I consistently meet the working hours? |\n| Responsibilities | Can I competently perform the work? |\n| Employment agreement | Are there contractual obligations? |\n| Notice requirements | Are there agreed resignation procedures? |\n| Training repayment | Could leaving trigger repayment obligations? |\n| Career development | Will this experience improve my qualifications? |\n| Professional relationships | Can I establish useful professional connections? |\n| Career alignment | Does this position support my long-term objectives? |\n| Sustainability | Can I realistically maintain this position? |\n\n### 14.04 — Maintain career mobility\n\n| Activity | Frequency |\n|---|---|\n| Update resume | Monthly |\n| Document accomplishments | Weekly |\n| Develop technical skills | Weekly |\n| Maintain professional network | Monthly |\n| Review employment opportunities | Weekly |\n| Update personal portfolio | Monthly |\n| Review career objectives | Monthly |\n| Evaluate financial stability | Monthly |\n| Maintain professional references | Quarterly |\n| Review current job satisfaction | Monthly |\n\nConduct your job search using personal devices, accounts, and personal time. Respect company confidentiality and employment agreements.\n\n### 14.05 — Professional resignation decision framework\n\nDo not resign simply because another opportunity looks promising.\n\n| Requirement | Recommended status before resigning |\n|---|---|\n| New employment offer | Written and accepted |\n| Compensation | Confirmed |\n| Start date | Confirmed |\n| Background checks | Completed where applicable |\n| Employment contingencies | Satisfied where possible |\n| Financial transition | Prepared |\n| Current contractual obligations | Reviewed |\n| Project handover | Planned |\n| Resignation communication | Prepared |\n| Professional references | Identified |\n\nEven a written offer can sometimes be withdrawn, so consider maintaining a financial buffer.\n\n### 14.06 — Professional departure procedure\n\n| Phase | Action |\n|---|---|\n| 01 — Preparation | Confirm the new opportunity and review existing obligations. |\n| 02 — Notification | Inform your direct supervisor professionally. |\n| 03 — Documentation | Submit a formal resignation letter. |\n| 04 — Notice | Provide reasonable notice where feasible. Two weeks is a common professional convention. |\n| 05 — Transition | Organize outstanding assignments and responsibilities. |\n| 06 — Knowledge transfer | Help coworkers understand unfinished work. |\n| 07 — Documentation | Update project records and procedures. |\n| 08 — Equipment | Return company property and coordinate access removal through approved procedures. |\n| 09 — Relationship | Thank management and coworkers. |\n| 10 — Closure | Confirm final administrative requirements. |\n| 11 — Maintenance | Maintain appropriate professional contact after leaving. |\n\n### 14.07 — Professional communication templates\n\n#### Interview: long-term commitment\n\n> My objective is to establish a productive and mutually beneficial professional relationship. I am committed to performing my responsibilities, contributing to the organization, and continuing to develop professionally.\n>\n> While career opportunities and circumstances can evolve over time, I believe in maintaining accountability, consistency, and professionalism throughout my employment.\n\n#### Supervisor: career transition conversation\n\n> I wanted to speak with you personally before submitting my formal resignation.\n>\n> I have received another professional opportunity that aligns with my long-term career objectives. This decision is not intended to diminish my appreciation for the experience and opportunities I have received here.\n>\n> I would like to ensure that my departure is handled professionally and that I provide as much assistance as reasonably possible during the transition.\n>\n> I am grateful for the opportunity to have worked with the company, and I hope to maintain a positive professional relationship moving forward.\n\n#### Formal resignation letter\n\n**Subject: Formal Notice of Resignation**\n\n> Dear [Manager's Name],\n>\n> Please accept this message as formal notice of my resignation from my position as [Job Title], effective [Last Working Day].\n>\n> After careful consideration, I have decided to pursue another professional opportunity that aligns with my long-term career objectives.\n>\n> I sincerely appreciate the experience, knowledge, and professional opportunities I have gained during my employment.\n>\n> During my remaining time, I will make every reasonable effort to complete outstanding responsibilities, organize project documentation, and assist with an orderly transition.\n>\n> I hope to maintain a positive professional relationship with the organization, and I wish the company and its team continued success.\n>\n> Thank you for your time, guidance, and consideration.\n>\n> Best regards,\n>\n> Alex Morgan\n\n### 14.08 — Project handover documentation\n\n| Information | Description |\n|---|---|\n| Active projects | List of current assignments |\n| Project status | Completion percentage and progress |\n| Outstanding tasks | Remaining responsibilities |\n| Deadlines | Upcoming deliverables |\n| File locations | Approved company file locations |\n| Dependencies | Tasks requiring additional information |\n| Technical issues | Unresolved problems |\n| Procedures | Instructions necessary to continue work |\n| Contacts | Relevant professional contacts |\n| Recommendations | Suggested next steps |\n\nThis is particularly valuable for CAD, engineering, architecture, design, and technical positions because unfinished projects must remain usable by other employees.\n\n### 14.09 — Professional relationship protection\n\n| Avoid | Practice instead |\n|---|---|\n| Leaving during an argument | Make a deliberate career decision |\n| Disappearing without communication | Provide formal notification |\n| Threatening to resign | Discuss concerns constructively |\n| Reducing work quality before leaving | Maintain consistent performance |\n| Criticizing management during departure | Provide factual and constructive feedback |\n| Abandoning projects | Prepare a project handover |\n| Comparing employers negatively | Explain your career direction |\n| Cutting off all communication | Maintain appropriate professional relationships |\n| Making unrealistic commitments | Establish honest expectations |\n| Taking company files | Respect confidentiality and ownership |\n\n### 14.10 — Professional departure success metrics\n\n| Metric | Target |\n|---|---|\n| Formal resignation submitted | Yes |\n| Reasonable notice provided | Where feasible |\n| Outstanding responsibilities documented | 100% |\n| Company property returned | 100% |\n| Professional conflicts addressed | Where appropriate |\n| Professional references established | 1–3 if available |\n| Accomplishments documented | Yes |\n| Future communication welcomed | Preferred |\n| Rehire eligibility | Preferred |\n| Professional relationship preserved | Preferred |\n\nThese are targets, not guarantees. Some employers may react negatively to a resignation regardless of how professionally you handle it.\n\n### 14.11 — Long-term employment philosophy\n\n```text\nSecure Employment\n       ↓\nEstablish Financial Stability\n       ↓\nDemonstrate Professional Reliability\n       ↓\nDevelop Skills and Qualifications\n       ↓\nDocument Accomplishments\n       ↓\nEstablish Professional References\n       ↓\nIdentify Better Opportunities\n       ↓\nSecure a New Position\n       ↓\nExecute a Professional Transition\n       ↓\nMaintain Previous Professional Relationships\n       ↓\nRepeat\n```\n\n### 14.12 — Recommended career strategy\n\n| Employment objective | Purpose |\n|---|---|\n| Financial stability | Secure reliable remote income. |\n| Professional credibility | Establish a positive and recent employment history. |\n| Career alignment | Progress toward architecture, product design, and creative work. |\n\nYour next position does not necessarily need to satisfy all three objectives. However, it should ideally help you move toward them without creating additional professional difficulties.\n\n**You do not owe an employer permanent employment, but you should honor your professional responsibilities while working there.**\n\nThe goal is to leave each company with more experience, stronger qualifications, better references, and an opportunity to return if circumstances change.\n";
// src/core/shared/safeJson.ts
function P(e) {
	if (!e) return null;
	try {
		return JSON.parse(e);
	} catch {
		return null;
	}
}
// src/core/shared/mainUiStorage.ts
var Dt = "xelime-career-workspace-v2", Ot = "career_engine_standalone_store_v1";
function kt(e) {
	if (typeof window > "u") return null;
	try {
		let t = e?.getShellStorageItem?.(Dt);
		if (t) {
			let e = P(t);
			if (e) return e;
		}
		let n = P(window.localStorage.getItem(Ot));
		return n && typeof n["xelime-career-workspace-v2"] == "string" ? P(n[Dt]) : P(window.localStorage.getItem(Dt));
	} catch {
		return null;
	}
}
// src/interview/storage.ts
var At = "career_engine_interview_sessions_v1", jt = "career_engine_interview_layout_v1", Mt = "career_engine_interview_ui_v1", Nt = "career_engine_interview_analytics_v1", Pt = "career_engine_interview_tasks_v1", Ft = "icc-v1", It = "icc-workspace-layout-v2", Lt = "career_engine_canonical_profile_v1", Rt = "career_engine_workspace_v1", zt = "career_launch_system_db_v2", Bt = "career_launch_system_active_role_v1", Vt = "xelime-career-workspace-v2", Ht = "icc-reference-documents", Ut = "documents";
function F(e) {
	return `${e}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}
function Wt(e) {
	let t = (/* @__PURE__ */ new Date()).toISOString();
	return {
		id: F("int"),
		linkedAppId: e?.linkedAppId,
		linkedSource: e?.linkedSource || "manual",
		company: e?.company || "",
		position: e?.position || "",
		location: e?.location || "",
		date: "",
		jobPosting: e?.jobPosting || "",
		mode: "Prepare",
		tab: "Overview",
		selectedQuestionId: N[0].id,
		questions: N.map((e) => ({
			...e,
			answer: ""
		})),
		checks: {},
		knowledgeChecks: {},
		ratings: {},
		requirementsText: "",
		structuredItems: [],
		records: {
			history: "",
			departure: "",
			risks: "",
			references: "",
			verification: "",
			offer: "",
			practice: "",
			improve: "",
			relationship: "",
			quick: "",
			publicPad: ""
		},
		review: "",
		followUp: "",
		framework: "STAR",
		frameworkParts: {},
		pinnedProjectIds: [],
		selectedResumeId: "",
		canvas: {
			notes: [],
			links: [],
			view: {
				x: 0,
				y: 0,
				z: 1
			}
		},
		actionDrafts: [],
		createdAt: t,
		updatedAt: t
	};
}
function Gt() {
	try {
		let e = P(window.localStorage.getItem(Ft));
		if (!e || typeof e != "object") return {
			session: null,
			markdown: null
		};
		let t = Wt({
			company: typeof e.company == "string" ? e.company : "",
			position: typeof e.position == "string" ? e.position : "",
			linkedSource: "migrated"
		});
		if (typeof e.date == "string" && (t.date = e.date), typeof e.requirements == "string" && (t.requirementsText = e.requirements), typeof e.review == "string" && (t.review = e.review), typeof e.follow == "string" && (t.followUp = e.follow), e.checks && typeof e.checks == "object" && (t.checks = e.checks), e.ratings && typeof e.ratings == "object") {
			let n = {};
			for (let [t, r] of Object.entries(e.ratings)) {
				let e = Number(r);
				n[t] = Number.isFinite(e) && e >= 1 && e <= 5 ? e : "";
			}
			t.ratings = n;
		}
		if (e.answers && typeof e.answers == "object") {
			let n = e.answers;
			t.questions = t.questions.map((e, t) => ({
				...e,
				answer: typeof n[String(t)] == "string" ? n[String(t)] : e.answer
			}));
		}
		if (e.records && typeof e.records == "object") {
			let n = e.records;
			t.records = {
				history: String(n.history || ""),
				departure: String(n.departure || ""),
				risks: String(n.risks || ""),
				references: String(n.references || ""),
				verification: String(n.verification || ""),
				offer: String(n.offer || ""),
				practice: String(n.practice || ""),
				improve: String(n.improve || ""),
				relationship: String(n.relationship || ""),
				quick: String(n.quick || ""),
				publicPad: ""
			};
		}
		if (e.parts && typeof e.parts == "object" && (t.frameworkParts = e.parts), e.canvas && typeof e.canvas == "object") {
			let n = e.canvas;
			Array.isArray(n.notes) && (t.canvas.notes = n.notes.filter((e) => !!(e && typeof e == "object")).map((e, t) => ({
				id: typeof e.id == "string" ? e.id : `mig-n-${t}`,
				kind: e.kind === "text" || e.kind === "shape" || e.kind === "frame" ? e.kind : "sticky",
				category: typeof e.category == "string" && [
					"General",
					"Question",
					"Employer answer",
					"Requirement",
					"Concern",
					"Follow-up",
					"Opportunity"
				].includes(e.category) ? e.category : "General",
				text: typeof e.text == "string" ? e.text : "",
				x: Number.isFinite(Number(e.x)) ? Number(e.x) : 40 + t * 32,
				y: Number.isFinite(Number(e.y)) ? Number(e.y) : 40 + t * 32,
				w: Number.isFinite(Number(e.w)) ? Math.max(120, Number(e.w)) : 208,
				h: Number.isFinite(Number(e.h)) ? Math.max(64, Number(e.h)) : 112
			}))), Array.isArray(n.links) && (t.canvas.links = n.links.filter((e) => !!(e && typeof e == "object")).map((e, t) => ({
				id: typeof e.id == "string" ? e.id : `mig-l-${t}`,
				from: String(e.from || ""),
				to: String(e.to || "")
			})).filter((e) => e.from && e.to));
		}
		let n = !!(t.company || t.position || t.requirementsText || t.review || t.followUp) || t.questions.some((e) => e.answer.trim().length > 0) || t.canvas.notes.length > 0 || Object.values(t.records).some((e) => e.trim().length > 0), r = typeof e.md == "string" && e.md.trim().length > 50 ? e.md : null;
		return {
			session: n ? t : null,
			markdown: r
		};
	} catch {
		return {
			session: null,
			markdown: null
		};
	}
}
function Kt(e) {
	let t = P(typeof window < "u" ? window.localStorage.getItem(At) : null);
	if (t && t.version === 1 && Array.isArray(t.sessions) && t.sessions.length > 0) {
		let e = t.sessions.some((e) => e.id === t.activeSessionId);
		return {
			...t,
			activeSessionId: e ? t.activeSessionId : t.sessions[0].id,
			knowledgeTitle: t.knowledgeTitle || "2026 Job Problem.md",
			knowledgeMarkdown: typeof t.knowledgeMarkdown == "string" && t.knowledgeMarkdown.trim().length > 0 ? t.knowledgeMarkdown : Et,
			knowledgeVersions: Array.isArray(t.knowledgeVersions) ? t.knowledgeVersions : [],
			references: Array.isArray(t.references) ? t.references : [],
			employerSafeDefault: t.employerSafeDefault !== !1
		};
	}
	let n = typeof window < "u" ? Gt() : {
		session: null,
		markdown: null
	}, r = n.session || Wt({
		company: e.companyName,
		position: e.jobTitle,
		location: e.location,
		jobPosting: e.jobPosting,
		linkedSource: "target-settings"
	}), i = n.markdown || "# 2026 Job Problem\n\n**Status:** Open — working document  \n**Created:** December 10, 2026  \n**Category:** Career, employment and financial stability\n\n## 01 — Problem statement\n\nI need to establish a reliable source of income while transitioning toward a career that aligns with my long-term interests in architecture, design and art. My previous CAD and drafting experience provides a professional foundation, but I want my next career move to support both financial stability and creative development.\n\n## 02 — Current challenges\n\n- Limited transportation restricts access to on-site employment.\n- Remote positions that do not require a completed portfolio are a priority.\n- My design portfolio still requires development and refinement.\n- My architecture education is currently paused.\n- I need to balance immediate employment with long-term career alignment.\n- I need a consistent system for identifying, applying to and following up on suitable positions.\n\n## 03 — Existing strengths\n\n- Professional CAD and drafting experience.\n- Experience with AutoCAD, Civil 3D, Revit and design visualization tools.\n- Architectural education and ongoing independent design projects.\n- Ability to develop technical drawings, digital prototypes and structured design documentation.\n\n## 04 — Employment strategy\n\n| Path | Purpose | Priority |\n| --- | --- | --- |\n| Immediate employment | Establish consistent income | High |\n| Remote CAD and technical drafting | Leverage existing professional experience | High |\n| Architecture and design positions | Build a career aligned with long-term goals | High |\n| Contract and freelance work | Develop additional income opportunities | Medium |\n| Portfolio development | Improve access to design-focused positions | High |\n| Education and skills development | Strengthen future qualifications | Ongoing |\n\n## 05 — Action plan\n\n- [ ] Define minimum acceptable pay and monthly income requirements.\n- [ ] Identify remote positions that do not require a portfolio.\n- [ ] Prepare targeted resumes for technical and design-focused roles.\n- [ ] Create an organized application and follow-up tracker.\n- [ ] Reconnect with relevant recruiters and professional contacts.\n- [ ] Complete priority portfolio revisions.\n- [ ] Identify transferable skills and training gaps.\n- [ ] Review employment progress weekly and adjust the strategy.\n\n## 06 — Application tracker\n\n| Company | Position | Work arrangement | Pay | Date applied | Status | Next action |\n| --- | --- | --- | --- | --- | --- | --- |\n| | | | | | | |\n\n## 07 — Unresolved questions\n\n- What is the minimum income necessary for financial stability?\n- Which positions offer the best balance of accessibility, pay and career development?\n- Which portfolio projects should be completed first?\n- What employment compromises are acceptable temporarily?\n\n## 08 — Progress log\n\n| Date | Update | Decision / next step |\n| --- | --- | --- |\n| 2026-12-10 | Initial problem document created | Review and refine priorities |\n| 2026-12-10 | General remote job checklist added | Assess readiness and mark completed items |\n\n## 09 — Additional notes\n\n<!-- Add employment obstacles, recruiter feedback, personal observations and potential solutions here. -->\n\n## 10 — Remote job: general requirements checklist\n\nThis checklist tracks general remote employment readiness. Items are not universal hiring requirements; portfolios, certifications, websites and specialized equipment depend on the position. Some employers provide equipment.\n\n### 10.01 — Professional documents\n\n- [ ] Updated resume\n- [ ] General cover letter template\n- [ ] Professional references\n- [ ] Employment history\n- [ ] Education history\n- [ ] Certifications and licenses\n- [ ] Professional portfolio (if required)\n- [ ] Work samples (if required)\n- [ ] Salary expectations\n\n### 10.02 — Professional identity\n\n- [ ] Updated LinkedIn profile\n- [ ] Professional email address\n- [ ] Professional profile picture\n- [ ] Professional biography\n- [ ] Personal website (optional)\n- [ ] Consistent professional information across platforms\n\n### 10.03 — Hardware and workspace\n\n- [ ] Reliable computer\n- [ ] Reliable internet connection\n- [ ] Webcam\n- [ ] Microphone or headset\n- [ ] Quiet workspace\n- [ ] Comfortable desk and chair\n- [ ] Adequate lighting\n- [ ] Backup internet connection (optional)\n- [ ] Secondary monitor (optional)\n\n### 10.04 — Software and technical skills\n\n- [ ] Microsoft Office\n- [ ] Google Workspace\n- [ ] Microsoft Teams\n- [ ] Zoom\n- [ ] Slack\n- [ ] PDF editing and management\n- [ ] Cloud file management\n- [ ] Screen-sharing capabilities\n- [ ] Basic computer troubleshooting\n- [ ] Password manager\n- [ ] Multifactor authentication\n\n### 10.05 — Professional skills\n\n- [ ] Written communication\n- [ ] Verbal communication\n- [ ] Time management\n- [ ] Independent problem-solving\n- [ ] Task prioritization\n- [ ] Remote collaboration\n- [ ] Digital organization\n- [ ] Meeting etiquette\n- [ ] Ability to work independently\n\n### 10.06 — Job search infrastructure\n\n- [ ] Job board accounts\n- [ ] Job application tracker\n- [ ] Target company list\n- [ ] Target position list\n- [ ] Job search keywords\n- [ ] Job alerts\n- [ ] Recruiter contact list\n- [ ] Application follow-up system\n- [ ] Resume customization system\n- [ ] Company research system\n\n### 10.07 — Interview preparation\n\n- [ ] Professional introduction\n- [ ] Common interview answers\n- [ ] Employment gap explanation (if applicable)\n- [ ] Previous employment departure explanation\n- [ ] Professional accomplishments\n- [ ] Examples of problem-solving\n- [ ] Salary negotiation preparation\n- [ ] Questions for employers\n- [ ] Interview follow-up templates\n- [ ] Technical assessment preparation\n\n### 10.08 — Employment documentation\n\n- [ ] Government-issued identification\n- [ ] Employment authorization\n- [ ] Documents required for employment eligibility verification\n- [ ] Banking information for direct deposit\n- [ ] Tax documentation\n- [ ] Background check information\n- [ ] Secure document storage\n\nKeep sensitive documents and banking details outside this Markdown file. Provide them only through verified, secure employer onboarding channels when appropriate.\n\n### 10.09 — Employment requirements and preferences\n\n- [ ] Minimum acceptable salary\n- [ ] Preferred salary\n- [ ] Full-time or part-time preference\n- [ ] Contract or permanent employment preference\n- [ ] Working hours availability\n- [ ] Time zone compatibility\n- [ ] State residency eligibility\n- [ ] Benefits requirements\n- [ ] Equipment requirements\n- [ ] Travel restrictions\n- [ ] Fully remote versus hybrid preference\n\n### 10.10 — Financial preparation\n\n- [ ] Monthly living expense calculation\n- [ ] Minimum required monthly income\n- [ ] Emergency budget\n- [ ] Financial runway calculation\n- [ ] Temporary income alternatives\n- [ ] Employment transition budget\n\n### 10.11 — Job search performance tracking\n\n- [ ] Applications submitted\n- [ ] Employer responses\n- [ ] Rejections\n- [ ] Interviews scheduled\n- [ ] Interviews completed\n- [ ] Offers received\n- [ ] Application response rate\n- [ ] Interview conversion rate\n- [ ] Weekly performance review\n- [ ] Employment barriers identified\n\n## 11 — Remote Work: Professional Personality Framework\n\nThe goal is to develop professional habits that demonstrate reliability, independence, communication, and accountability without constant supervision—not to change your entire personality.\n\n### 11.01 — Core personality traits\n\n| Trait | Professional behavior |\n|---|---|\n| Self-discipline | Work effectively without supervision. |\n| Reliability | Consistently deliver what you promise. |\n| Accountability | Take responsibility for your decisions and mistakes. |\n| Independence | Solve problems independently while knowing when to ask for help. |\n| Adaptability | Adjust to changing requirements and priorities. |\n| Patience | Handle delays, feedback, and uncertainty. |\n| Initiative | Identify problems and opportunities proactively. |\n| Integrity | Communicate honestly about progress and limitations. |\n| Curiosity | Continuously develop knowledge and skills. |\n| Consistency | Maintain a dependable standard of performance. |\n\n### 11.02 — Communication personality\n\n- [ ] Communicate clearly and professionally.\n- [ ] Provide progress updates without being asked.\n- [ ] Ask specific and meaningful questions.\n- [ ] Accept constructive criticism.\n- [ ] Communicate disagreements respectfully.\n- [ ] Explain technical information simply.\n- [ ] Listen before responding.\n- [ ] Report problems before they become critical.\n- [ ] Respect other people's time.\n- [ ] Maintain appropriate professional boundaries.\n\n### 11.03 — Emotional management\n\n- [ ] Remain professional under pressure.\n- [ ] Manage frustration constructively.\n- [ ] Separate personal feelings from professional decisions.\n- [ ] Avoid making impulsive decisions.\n- [ ] Handle rejection constructively.\n- [ ] Accept that not every task will be interesting.\n- [ ] Manage uncertainty.\n- [ ] Recognize when assistance is needed.\n- [ ] Maintain healthy work-life boundaries.\n\n### 11.04 — Work ethic\n\n- [ ] Start work on time.\n- [ ] Meet deadlines.\n- [ ] Document completed work.\n- [ ] Verify work before submission.\n- [ ] Maintain organized files.\n- [ ] Follow established procedures.\n- [ ] Manage distractions.\n- [ ] Complete tasks before pursuing unrelated ideas.\n- [ ] Continuously improve workflows.\n- [ ] Maintain quality without unnecessary perfectionism.\n\n### 11.05 — Professional personality balance\n\n| Avoid | Develop instead |\n|---|---|\n| Perfectionism | Quality with efficiency |\n| Overthinking | Structured decision-making |\n| Isolation | Independent work with collaboration |\n| Defensiveness | Constructive discussion |\n| Impulsiveness | Intentional decision-making |\n| Excessive compliance | Professional assertiveness |\n| Overworking | Sustainable productivity |\n| Constant reassurance seeking | Confidence supported by evidence |\n| Rigid thinking | Adaptability |\n| Silent frustration | Professional communication |\n\n### 11.06 — Professional archetypes\n\n| Archetype | Primary strengths | Suitable fields |\n|---|---|---|\n| The Analyst | Logical, observant, precise | Data, research, quality assurance |\n| The Designer | Creative, intentional, detail-oriented | Product design, architecture, CAD |\n| The Operator | Organized, consistent, efficient | Administration, operations |\n| The Engineer | Technical, resourceful, systematic | Engineering, IT, development |\n| The Communicator | Articulate, responsive, empathetic | Customer support, recruiting |\n| The Strategist | Analytical, forward-thinking, decisive | Business, planning, management |\n| The Specialist | Focused, knowledgeable, dependable | Technical documentation, drafting |\n\n### 11.07 — Recommended professional identity\n\n**The Designer + The Engineer + The Analyst**\n\nBased on interests in architecture, design, CAD, software development, and systems building.\n\n| Characteristic | Target |\n|---|---|\n| Creativity | High |\n| Technical competence | High |\n| Attention to detail | High |\n| Communication | Clear and intentional |\n| Independence | High |\n| Adaptability | High |\n| Emotional regulation | Consistent |\n| Professional confidence | Evidence-based |\n| Organization | Systematic |\n| Execution | Results-oriented |\n\nThis is a suggested working style based on career interests, not a psychological assessment or a mandatory hiring standard.\n\n### 11.08 — Professional identity statement\n\n> I am an independent, dependable, technically capable, and design-oriented professional. I approach problems systematically, communicate intentionally, accept constructive feedback, and take responsibility for delivering quality work. I continuously develop my capabilities while maintaining professional consistency and accountability.\n\nThe objective is not to become a different person. It is to develop dependable professional habits that employers can trust to deliver results remotely.\n\n---\n\n## 12 — Professional Communication & Employer Relationship Management\n\nTreat every application, rejection, and recruiter interaction as an opportunity to establish a future employment relationship. Identify what you need to accomplish to become a qualified candidate and create a professional reason to reconnect later.\n\n### 12.01 — Communication objectives\n\n- [ ] Establish a positive professional impression.\n- [ ] Identify missing qualifications.\n- [ ] Understand employer expectations.\n- [ ] Obtain constructive feedback.\n- [ ] Identify necessary technical skills.\n- [ ] Establish a professional contact.\n- [ ] Determine whether future applications are welcomed.\n- [ ] Establish a reasonable timeline for reconnecting.\n- [ ] Leave the professional relationship open.\n- [ ] Demonstrate commitment to professional development.\n\n### 12.02 — Questions to ask employers\n\n| Objective | Question |\n|---|---|\n| Identify weaknesses | Are there any specific qualifications I should work toward? |\n| Identify skill gaps | What technical skills would make me a stronger candidate? |\n| Understand expectations | What distinguishes a successful candidate for this position? |\n| Build experience | What type of professional experience would you recommend developing? |\n| Portfolio development | What types of work samples would demonstrate the required capabilities? |\n| Future employment | Would you encourage me to apply again after developing these qualifications? |\n| Maintain contact | Would it be appropriate to reconnect with you in the future? |\n| Alternative opportunities | Are there other positions within your organization that better align with my current experience? |\n\n### 12.03 — Professional message templates\n\n#### After receiving a rejection\n\nThank you for considering my application. Although I understand that I may not currently meet all the expectations for this position, I remain interested in the opportunity and your organization.\n\nIf possible, I would appreciate any feedback regarding the qualifications, experience, or technical skills I could develop to become a stronger candidate in the future.\n\nI would also appreciate the opportunity to reconnect or apply again once I have strengthened these areas.\n\nThank you for your time and consideration.\n\n#### When interested in a position you are not yet qualified for\n\nI'm very interested in this position and the professional direction it represents. While I recognize that I may need to develop additional qualifications, I would like to better understand what your organization expects from a successful candidate.\n\nAre there specific skills, certifications, experiences, or work samples you would recommend developing before applying?\n\nMy goal is to become a genuinely qualified candidate and potentially pursue this opportunity in the future.\n\n#### Reconnecting after improving your qualifications\n\nI wanted to reconnect following our previous communication regarding employment opportunities within your organization.\n\nSince our last interaction, I have been actively developing my professional qualifications and strengthening the skills relevant to the position.\n\nI would appreciate the opportunity to share my updated qualifications and be considered for any current or future opportunities that align with my experience.\n\nThank you again for your previous time and consideration.\n\n### 12.04 — Employer relationship tracker\n\n| Data field | Purpose |\n|---|---|\n| Company name | Potential employer |\n| Position | Target opportunity |\n| Contact name | Recruiter or hiring manager |\n| Contact information | Future communication |\n| Application date | Employment history |\n| Application outcome | Track decisions |\n| Employer feedback | Identify weaknesses |\n| Missing qualifications | Development requirements |\n| Required software | Technical development |\n| Required experience | Career development |\n| Portfolio requirements | Project development |\n| Reapplication eligibility | Whether future applications are welcomed |\n| Reapplication date | Planned follow-up |\n| Last communication | Relationship management |\n| Qualification progress | Track improvements |\n| Next action | Maintain momentum |\n\n### 12.05 — Employer relationship status\n\n| Status | Meaning |\n|---|---|\n| Identified | Potential employer discovered |\n| Researching | Reviewing employment requirements |\n| Contacted | Initial communication established |\n| Applied | Application submitted |\n| Interviewed | Participated in an interview |\n| Not selected | Application unsuccessful |\n| Feedback requested | Waiting for employer guidance |\n| Development required | Qualifications need improvement |\n| Developing qualifications | Actively addressing skill gaps |\n| Ready to reapply | Identified qualifications addressed |\n| Reapplied | New application submitted |\n| Relationship maintained | Contact remains open |\n| Hired | Employment secured |\n\n### 12.06 — Communication principles\n\n| Avoid saying | Say instead |\n|---|---|\n| Why didn't you hire me? | What could make me a stronger candidate? |\n| I'm not good enough. | I'm currently developing additional qualifications. |\n| Please give me another chance. | I would appreciate future consideration. |\n| I really need a job. | I'm interested in contributing to your organization. |\n| I can do anything. | My experience and capabilities align with these responsibilities. |\n| I don't have experience. | I'm actively developing experience in this area. |\n| I'll apply again someday. | I intend to reconnect after strengthening these qualifications. |\n\n### 12.07 — Continuous employment development cycle\n\n```text\nIdentify Employer\n        ↓\nReview Position Requirements\n        ↓\nApply or Establish Contact\n        ↓\nReceive Employer Response\n        ↓\nRequest Constructive Feedback\n        ↓\nIdentify Qualification Gaps\n        ↓\nDevelop Skills and Experience\n        ↓\nDocument Evidence of Improvement\n        ↓\nReconnect With Employer\n        ↓\nReapply\n```\n\n### 12.08 — Professional philosophy\n\nBuild a **network of potential employers**, rather than a collection of unsuccessful applications.\n\nAn employer that rejects your application in 2026 could become an employer in 2027 if your qualifications improve and a suitable position becomes available.\n\nNot every employer will provide feedback or respond to follow-up messages. When that happens, use the published job requirements to establish your development goals, respect their communication boundaries, and check their reapplication policy before applying again.\n\n---\n\n## 13 — Employment History, Professional Reputation Recovery & Reference Management\n\nThe objective is not to hide employment history but to present it truthfully, rebuild professional credibility, and provide evidence of growth.\n\n### 13.01 — Types of employment checks\n\n| Type | What the employer investigates |\n|---|---|\n| Employment verification | Employment dates and job titles. |\n| Professional reference | Work ethic, performance, skills, and professional behavior. |\n| Rehire eligibility | Whether a previous employer would consider rehiring you. |\n| Background check | Employment history, education, and other relevant records. |\n| Informal reference check | Information obtained through professional contacts. |\n| Technical assessment | Current ability to perform the job. |\n\nOhio Revised Code § 4113.71 generally protects former employers disclosing job performance information, subject to exceptions including knowingly false information, deliberate deception, bad faith, malicious intent, or unlawful discrimination. See the legal resources below.\n\n### 13.02 — Personal employment history audit\n\n| Information | What to investigate |\n|---|---|\n| Reason for leaving | Resignation, termination, layoff, or other circumstances |\n| Professional relationship | Positive, neutral, negative, or unknown |\n| Performance history | Accomplishments and documented problems |\n| Management relationship | Relationship with previous supervisors |\n| Coworker relationships | Potential alternative references |\n| Rehire eligibility | Eligible, ineligible, or unknown |\n| HR reference policy | What information the company normally discloses |\n| Outstanding conflicts | Unresolved professional disagreements |\n| Recovery potential | Whether the relationship can be repaired |\n| Supporting evidence | Documents demonstrating capabilities |\n\nDo not automatically assume that every previous employer will give a negative reference. Find out what can be verified.\n\n### 13.03 — Alternative professional references\n\n| Reference source | What they can demonstrate |\n|---|---|\n| Former coworkers | Collaboration and technical capabilities |\n| Previous project managers | Project execution and reliability |\n| College professors | Academic and technical capabilities |\n| Previous supervisors | Professional performance |\n| Freelance clients | Independent execution |\n| Professional mentors | Professional development |\n| Volunteer coordinators | Reliability and commitment |\n| Business collaborators | Communication and accountability |\n| Contract employers | Recent professional performance |\n\nTarget: establish three to five dependable professional references who have agreed to provide an honest recommendation, subject to each hiring company's requirements.\n\n### 13.04 — Contact previous employers\n\n**Email subject: Employment Verification and Reference Policy Inquiry**\n\nHello,\n\nI am currently preparing for future employment opportunities and organizing my professional employment records.\n\nI wanted to inquire about the company's standard policy regarding employment verification and professional reference requests from prospective employers.\n\nSpecifically, I would appreciate clarification regarding what information is typically disclosed during these requests and whether employment verification should be directed to Human Resources.\n\nThank you for your time and assistance.\n\nBest regards,  \nAlex Morgan\n\nHR may decline to provide specific information.\n\n### 13.05 — Prepare for difficult interview questions\n\n| Avoid | Develop instead |\n|---|---|\n| Blaming previous management | Taking responsibility for your own decisions |\n| Criticizing previous employers | Explaining differences in expectations |\n| Hiding employment problems | Demonstrating professional growth |\n| Overexplaining personal circumstances | Providing relevant professional context |\n| Becoming defensive | Remaining composed and factual |\n| Making unsupported excuses | Providing evidence of improvement |\n| Pretending nothing happened | Acknowledging lessons learned |\n\n**Previous employment explanation — use only if accurate:**\n\n> There were aspects of my previous employment experience that I could have handled more effectively. Since then, I have taken time to evaluate my professional decisions, communication practices, and long-term career direction.\n>\n> I recognize the importance of accountability, consistency, and maintaining positive professional relationships.\n>\n> My focus moving forward is to demonstrate my capabilities through reliable performance, clear communication, and continued professional development. I would welcome the opportunity to demonstrate that growth.\n\n### 13.06 — Request separate employment and reference verification\n\n> I would be happy to provide professional references who can speak directly to my technical abilities, work quality, and professional development.\n>\n> For verification of my previous employment, I would prefer that inquiries be directed through the respective Human Resources departments.\n>\n> I can also provide additional documentation or complete a technical assessment to demonstrate my current qualifications.\n\nThe prospective employer may still require contact with a previous supervisor. This request does not guarantee that they will limit their investigation.\n\n### 13.07 — Professional evidence package\n\n- [ ] Employment verification letters\n- [ ] Previous performance evaluations\n- [ ] Professional recommendation letters\n- [ ] Technical certifications\n- [ ] College transcripts\n- [ ] Completed professional projects\n- [ ] Documented technical assessments\n- [ ] Professional development records\n- [ ] Freelance client testimonials\n- [ ] Documented project accomplishments\n- [ ] Professional communication samples\n- [ ] Personal design projects\n- [ ] Technical software demonstrations\n- [ ] Professional portfolio\n- [ ] Recent employment references\n- [ ] Training completion records\n\nOnly include previous company work that you have permission to disclose.\n\n### 13.08 — Professional reputation recovery plan\n\n| Phase | Objective | Action |\n|---|---|---|\n| 01 | Investigate | Understand previous employment history. |\n| 02 | Accountability | Identify decisions and behaviors to improve. |\n| 03 | Repair | Reconnect with former professional contacts where appropriate. |\n| 04 | Development | Strengthen technical and professional skills. |\n| 05 | Evidence | Document improvements. |\n| 06 | New experience | Complete contract, freelance, or volunteer work. |\n| 07 | References | Establish new professional relationships. |\n| 08 | Employment | Secure a new position. |\n| 09 | Stability | Establish a consistent employment record. |\n| 10 | Advancement | Use recent performance to pursue better opportunities. |\n\n### 13.09 — Legal rights and resources\n\nWhen an employer uses a third-party background screening company, federal law generally requires written permission. Before an adverse decision based on that report, applicants generally have the right to receive a copy and dispute inaccurate information. These specific protections do not necessarily apply to ordinary direct reference calls.\n\n- [Ohio Employment Reference Law — ORC § 4113.71](https://codes.ohio.gov/ohio-revised-code/section-4113.71)\n- [FTC — Employer Background Checks and Your Rights](https://consumer.ftc.gov/articles/employer-background-checks-and-your-rights)\n- [Ohio Legal Help — Employment Law](https://www.ohiolegalhelp.org/topic/employment-law-ohio)\n\nThese resources are carried forward from the preceding discussion; they have not been independently reverified during this document update.\n\n### 13.10 — Personal implementation strategy\n\nConsidering previous experience with Team Fishel and EMH&T and the intended transition toward architecture and design-focused employment, focus on building a newer professional record rather than depending entirely on previous employment relationships.\n\n| Priority | Objective |\n|---|---|\n| High | Determine previous employers' reference policies |\n| High | Identify former coworkers willing to recommend you |\n| High | Prepare truthful explanations for previous departures |\n| High | Establish new professional references |\n| High | Complete independent design and technical projects |\n| High | Pursue short-term remote contracts |\n| Medium | Repair previous professional relationships where appropriate |\n| Medium | Obtain additional technical certifications |\n| Ongoing | Document professional growth and accomplishments |\n\nWhat former employers would actually say remains unknown. This strategy addresses potential risk rather than assuming negative opinions.\n\n**You cannot completely control what previous employers say about you, but you can control how much credible, recent evidence a prospective employer has when evaluating you.**\n\n---\n\n## 14 — Professional Employment Transition Strategy\n\nAccept employment, establish a positive professional record, and pursue better opportunities without unnecessarily damaging professional relationships. Maintain career mobility while being dependable in each position.\n\n### 14.01 — Employment principles\n\n- [ ] Accept positions you can genuinely commit to while employed.\n- [ ] Understand responsibilities before accepting an offer.\n- [ ] Maintain professional performance regardless of long-term plans.\n- [ ] Avoid making promises about how many years you intend to stay.\n- [ ] Continue developing professional qualifications.\n- [ ] Maintain positive relationships with management and coworkers.\n- [ ] Avoid resigning impulsively.\n- [ ] Separate temporary frustration from long-term career decisions.\n- [ ] Protect your professional reputation.\n- [ ] Leave each position in an organized and respectful manner.\n\n### 14.02 — Establish employment expectations\n\n| Employment category | Purpose |\n|---|---|\n| Transitional employment | Establish financial stability while developing qualifications. |\n| Career development employment | Gain experience and technical knowledge. |\n| Contract employment | Complete defined assignments with clear end dates. |\n| Long-term employment | Establish a sustainable professional career. |\n| Strategic employment | Develop experience that supports future career opportunities. |\n| Freelance employment | Generate income and build independent professional references. |\n\nA position does not need to be your permanent career to deserve your professional commitment.\n\n### 14.03 — Employment acceptance checklist\n\n| Requirement | Review |\n|---|---|\n| Compensation | Does it meet my financial needs? |\n| Schedule | Can I consistently meet the working hours? |\n| Responsibilities | Can I competently perform the work? |\n| Employment agreement | Are there contractual obligations? |\n| Notice requirements | Are there agreed resignation procedures? |\n| Training repayment | Could leaving trigger repayment obligations? |\n| Career development | Will this experience improve my qualifications? |\n| Professional relationships | Can I establish useful professional connections? |\n| Career alignment | Does this position support my long-term objectives? |\n| Sustainability | Can I realistically maintain this position? |\n\n### 14.04 — Maintain career mobility\n\n| Activity | Frequency |\n|---|---|\n| Update resume | Monthly |\n| Document accomplishments | Weekly |\n| Develop technical skills | Weekly |\n| Maintain professional network | Monthly |\n| Review employment opportunities | Weekly |\n| Update personal portfolio | Monthly |\n| Review career objectives | Monthly |\n| Evaluate financial stability | Monthly |\n| Maintain professional references | Quarterly |\n| Review current job satisfaction | Monthly |\n\nConduct your job search using personal devices, accounts, and personal time. Respect company confidentiality and employment agreements.\n\n### 14.05 — Professional resignation decision framework\n\nDo not resign simply because another opportunity looks promising.\n\n| Requirement | Recommended status before resigning |\n|---|---|\n| New employment offer | Written and accepted |\n| Compensation | Confirmed |\n| Start date | Confirmed |\n| Background checks | Completed where applicable |\n| Employment contingencies | Satisfied where possible |\n| Financial transition | Prepared |\n| Current contractual obligations | Reviewed |\n| Project handover | Planned |\n| Resignation communication | Prepared |\n| Professional references | Identified |\n\nEven a written offer can sometimes be withdrawn, so consider maintaining a financial buffer.\n\n### 14.06 — Professional departure procedure\n\n| Phase | Action |\n|---|---|\n| 01 — Preparation | Confirm the new opportunity and review existing obligations. |\n| 02 — Notification | Inform your direct supervisor professionally. |\n| 03 — Documentation | Submit a formal resignation letter. |\n| 04 — Notice | Provide reasonable notice where feasible. Two weeks is a common professional convention. |\n| 05 — Transition | Organize outstanding assignments and responsibilities. |\n| 06 — Knowledge transfer | Help coworkers understand unfinished work. |\n| 07 — Documentation | Update project records and procedures. |\n| 08 — Equipment | Return company property and coordinate access removal through approved procedures. |\n| 09 — Relationship | Thank management and coworkers. |\n| 10 — Closure | Confirm final administrative requirements. |\n| 11 — Maintenance | Maintain appropriate professional contact after leaving. |\n\n### 14.07 — Professional communication templates\n\n#### Interview: long-term commitment\n\n> My objective is to establish a productive and mutually beneficial professional relationship. I am committed to performing my responsibilities, contributing to the organization, and continuing to develop professionally.\n>\n> While career opportunities and circumstances can evolve over time, I believe in maintaining accountability, consistency, and professionalism throughout my employment.\n\n#### Supervisor: career transition conversation\n\n> I wanted to speak with you personally before submitting my formal resignation.\n>\n> I have received another professional opportunity that aligns with my long-term career objectives. This decision is not intended to diminish my appreciation for the experience and opportunities I have received here.\n>\n> I would like to ensure that my departure is handled professionally and that I provide as much assistance as reasonably possible during the transition.\n>\n> I am grateful for the opportunity to have worked with the company, and I hope to maintain a positive professional relationship moving forward.\n\n#### Formal resignation letter\n\n**Subject: Formal Notice of Resignation**\n\n> Dear [Manager's Name],\n>\n> Please accept this message as formal notice of my resignation from my position as [Job Title], effective [Last Working Day].\n>\n> After careful consideration, I have decided to pursue another professional opportunity that aligns with my long-term career objectives.\n>\n> I sincerely appreciate the experience, knowledge, and professional opportunities I have gained during my employment.\n>\n> During my remaining time, I will make every reasonable effort to complete outstanding responsibilities, organize project documentation, and assist with an orderly transition.\n>\n> I hope to maintain a positive professional relationship with the organization, and I wish the company and its team continued success.\n>\n> Thank you for your time, guidance, and consideration.\n>\n> Best regards,\n>\n> Alex Morgan\n\n### 14.08 — Project handover documentation\n\n| Information | Description |\n|---|---|\n| Active projects | List of current assignments |\n| Project status | Completion percentage and progress |\n| Outstanding tasks | Remaining responsibilities |\n| Deadlines | Upcoming deliverables |\n| File locations | Approved company file locations |\n| Dependencies | Tasks requiring additional information |\n| Technical issues | Unresolved problems |\n| Procedures | Instructions necessary to continue work |\n| Contacts | Relevant professional contacts |\n| Recommendations | Suggested next steps |\n\nThis is particularly valuable for CAD, engineering, architecture, design, and technical positions because unfinished projects must remain usable by other employees.\n\n### 14.09 — Professional relationship protection\n\n| Avoid | Practice instead |\n|---|---|\n| Leaving during an argument | Make a deliberate career decision |\n| Disappearing without communication | Provide formal notification |\n| Threatening to resign | Discuss concerns constructively |\n| Reducing work quality before leaving | Maintain consistent performance |\n| Criticizing management during departure | Provide factual and constructive feedback |\n| Abandoning projects | Prepare a project handover |\n| Comparing employers negatively | Explain your career direction |\n| Cutting off all communication | Maintain appropriate professional relationships |\n| Making unrealistic commitments | Establish honest expectations |\n| Taking company files | Respect confidentiality and ownership |\n\n### 14.10 — Professional departure success metrics\n\n| Metric | Target |\n|---|---|\n| Formal resignation submitted | Yes |\n| Reasonable notice provided | Where feasible |\n| Outstanding responsibilities documented | 100% |\n| Company property returned | 100% |\n| Professional conflicts addressed | Where appropriate |\n| Professional references established | 1–3 if available |\n| Accomplishments documented | Yes |\n| Future communication welcomed | Preferred |\n| Rehire eligibility | Preferred |\n| Professional relationship preserved | Preferred |\n\nThese are targets, not guarantees. Some employers may react negatively to a resignation regardless of how professionally you handle it.\n\n### 14.11 — Long-term employment philosophy\n\n```text\nSecure Employment\n       ↓\nEstablish Financial Stability\n       ↓\nDemonstrate Professional Reliability\n       ↓\nDevelop Skills and Qualifications\n       ↓\nDocument Accomplishments\n       ↓\nEstablish Professional References\n       ↓\nIdentify Better Opportunities\n       ↓\nSecure a New Position\n       ↓\nExecute a Professional Transition\n       ↓\nMaintain Previous Professional Relationships\n       ↓\nRepeat\n```\n\n### 14.12 — Recommended career strategy\n\n| Employment objective | Purpose |\n|---|---|\n| Financial stability | Secure reliable remote income. |\n| Professional credibility | Establish a positive and recent employment history. |\n| Career alignment | Progress toward architecture, product design, and creative work. |\n\nYour next position does not necessarily need to satisfy all three objectives. However, it should ideally help you move toward them without creating additional professional difficulties.\n\n**You do not owe an employer permanent employment, but you should honor your professional responsibilities while working there.**\n\nThe goal is to leave each company with more experience, stronger qualifications, better references, and an opportunity to return if circumstances change.\n";
	return {
		version: 1,
		activeSessionId: r.id,
		sessions: [r],
		knowledgeTitle: Tt,
		knowledgeMarkdown: i,
		knowledgeVersions: [{
			id: "ver-initial-seed",
			label: "Initial baseline · 2026 Job Problem.md",
			savedAt: (/* @__PURE__ */ new Date()).toISOString(),
			sectionCount: (i.match(/^#{2,4} /gm) || []).length,
			charCount: i.length,
			content: i
		}],
		references: [],
		employerSafeDefault: !0,
		migratedLegacyIcc: !!(n.session || n.markdown)
	};
}
function qt(e) {
	let t = ct.filter((t, n) => !!e.checks[`p${n}`]).length, n = ct.length, r = Math.round(t / Math.max(1, n) * 100), i = e.questions.filter((e) => e.answer.trim().length > 0).length, a = e.questions.length, o = st.filter(({ key: t }) => {
		let n = e.ratings[t];
		return typeof n == "number" && n >= 1 && n <= 5;
	});
	return {
		prepDone: t,
		prepTotal: n,
		prepPct: r,
		answeredCount: i,
		questionTotal: a,
		fitPct: o.length === st.length ? Math.round(st.reduce((t, { key: n, weight: r }) => t + Number(e.ratings[n]) * r / 5, 0)) : null,
		ratedCount: o.length
	};
}
function Jt(e, t) {
	let n = e.sessions.find((t) => t.id === e.activeSessionId) || e.sessions[0], r = e.sessions.map(qt), i = r.length ? Math.round(r.reduce((e, t) => e + t.prepPct, 0) / r.length) : 0, a = r.map((e) => e.fitPct).filter((e) => e !== null), o = a.length ? Math.round(a.reduce((e, t) => e + t, 0) / a.length) : null, s = r.reduce((e, t) => e + t.answeredCount, 0), c = e.sessions.reduce((e, t) => e + t.structuredItems.filter((e) => e.category === "task" && e.syncedToWorkspace).length, 0), l = {
		sessionCount: e.sessions.length,
		averagePreparationPct: i,
		averageFitScorePct: o,
		totalAnsweredQuestions: s,
		totalTasksSynced: c,
		activeCompany: n?.company || "",
		activePosition: n?.position || "",
		updatedAt: (/* @__PURE__ */ new Date()).toISOString()
	};
	try {
		return window.localStorage.setItem(At, JSON.stringify(e)), window.localStorage.setItem(Nt, JSON.stringify(l)), t?.onAnalyticsUpdated?.(l), window.dispatchEvent(new CustomEvent("ce:interview-analytics-updated", { detail: l })), {
			ok: !0,
			analytics: l
		};
	} catch {
		return {
			ok: !1,
			analytics: l
		};
	}
}
function I() {
	let e = P(typeof window < "u" ? window.localStorage.getItem(jt) : null);
	if (e && e.version === 1) return {
		...vt,
		...e,
		places: {
			...vt.places,
			...e.places || {}
		},
		lastOpenPlace: {
			...vt.lastOpenPlace,
			...e.lastOpenPlace || {}
		},
		rects: {
			...vt.rects,
			...e.rects || {}
		},
		pinned: {
			...vt.pinned,
			...e.pinned || {}
		},
		zOrder: Array.isArray(e.zOrder) && e.zOrder.length === 5 ? e.zOrder : vt.zOrder
	};
	let t = P(typeof window < "u" ? window.localStorage.getItem(It) : null);
	return {
		...vt,
		rightWidth: t?.width && t.width >= 280 && t.width <= 620 ? t.width : vt.rightWidth
	};
}
function Yt(e) {
	try {
		window.localStorage.setItem(jt, JSON.stringify(e));
	} catch {}
}
function Xt() {
	let e = P(typeof window < "u" ? window.localStorage.getItem(Mt) : null);
	return {
		navCollapsed: !!e?.navCollapsed,
		rightCollapsed: !!e?.rightCollapsed,
		focusMode: !1,
		groups: e?.groups && typeof e.groups == "object" ? e.groups : {},
		cards: e?.cards && typeof e.cards == "object" ? e.cards : {}
	};
}
function Zt(e) {
	try {
		window.localStorage.setItem(Mt, JSON.stringify(e));
	} catch {}
}
function Qt(e, t, n) {
	try {
		let r = P(window.localStorage.getItem("career_engine_interview_tasks_v1")) || [], i = {
			id: t.id,
			title: t.text,
			context: n,
			done: !!t.done,
			source: "Interview Workspace",
			createdAt: t.createdAt
		}, a = [i, ...r.filter((e) => e.id !== t.id)];
		window.localStorage.setItem(Pt, JSON.stringify(a));
		let o = kt(e);
		if (o) {
			let r = Array.isArray(o.learning) ? o.learning : [];
			if (!r.some((e) => e.id === `int-task-${t.id}`)) {
				let i = {
					...o,
					learning: [{
						id: `int-task-${t.id}`,
						title: t.text,
						topic: n || "Interview Prep",
						status: t.done ? "Completed" : "In Progress",
						notes: "Added from Interview Workspace",
						updatedAt: (/* @__PURE__ */ new Date()).toISOString()
					}, ...r]
				}, a = JSON.stringify(i);
				e ? e.setShellStorageItem(Vt, a) : window.localStorage.setItem(Vt, a);
			}
		}
		return window.dispatchEvent(new CustomEvent("ce:interview-task-synced", { detail: i })), !0;
	} catch {
		return !1;
	}
}
function $t(e) {
	let t = [], n = [], r = /* @__PURE__ */ new Map(), i = [], a = "Alex Morgan", o = "CAD / BIM & Creative Technology", s = "Columbus, OH", c = "", l = (e) => {
		let t = e.name.trim();
		if (!t) return;
		let n = t.toLowerCase(), i = r.get(n);
		(!i || e.verified && !i.verified) && r.set(n, {
			...e,
			name: t
		});
	}, u = P(window.localStorage.getItem(Lt));
	if (u) {
		let e = u.identity;
		e && (typeof e.fullName == "string" && e.fullName.trim() && (a = e.fullName.trim()), typeof e.headline == "string" && e.headline.trim() && (o = e.headline.trim()), typeof e.location == "string" && e.location.trim() && (s = e.location.trim()));
		let r = Array.isArray(u.skills) ? u.skills : [], i = [];
		for (let e of r) if (e && typeof e == "object") {
			let t = e, n = String(t.name || t.label || "").trim();
			n && (i.push(n), l({
				name: n,
				category: String(t.category || t.domain || "General"),
				level: String(t.level || t.status || "Active"),
				verified: t.verified === !0 || t.status === "verified"
			}));
		}
		let c = (Array.isArray(u.workExperience) ? u.workExperience : []).filter((e) => !!(e && typeof e == "object")).map((e) => ({
			role: String(e.role || e.title || "Role"),
			company: String(e.company || e.organization || ""),
			period: String(e.period || [e.startDate, e.endDate].filter(Boolean).join(" – ")),
			bullets: Array.isArray(e.bullets) ? e.bullets.map((e) => String(e)).filter(Boolean) : typeof e.summary == "string" && e.summary ? [e.summary] : []
		}));
		(c.length > 0 || i.length > 0) && t.push({
			id: "canonical-master-profile",
			title: `${a} · Canonical Master Profile`,
			source: "Canonical Profile",
			headline: o,
			summary: String(e && e.summary || u.summary || ""),
			skills: i,
			experience: c
		});
		let d = Array.isArray(u.posts) ? u.posts : [];
		for (let e of d) {
			if (!e || typeof e != "object") continue;
			let t = e;
			(t.type === "case-study" || t.type === "project") && n.push({
				id: `cp-${String(t.id || n.length)}`,
				title: String(t.title || "Featured work"),
				category: String(t.category || "Case study"),
				summary: String(t.body || t.summary || ""),
				tools: Array.isArray(t.tags) ? t.tags.map(String) : [],
				outcome: String(t.impact || ""),
				url: String(t.url || ""),
				source: "Canonical Profile"
			});
		}
	}
	let d = P(window.localStorage.getItem(Rt));
	if (d) {
		let e = Array.isArray(d.resumes) ? d.resumes : [];
		for (let n of e) {
			if (!n || typeof n != "object") continue;
			let e = n, r = e.content || e.data || e, i = Array.isArray(r.experience) ? r.experience : [], a = Array.isArray(r.skills) ? r.skills : [], s = [];
			for (let e of a) if (typeof e == "string") s.push(e);
			else if (e && typeof e == "object") {
				let t = e;
				typeof t.name == "string" && s.push(t.name), Array.isArray(t.items) && s.push(...t.items.map(String));
			}
			t.push({
				id: `cd-${String(e.id || t.length)}`,
				title: String(e.title || e.name || "Career Doc Resume"),
				source: "Career Doc",
				headline: String(r.personalInfo?.title || o),
				summary: String(r.summary || ""),
				skills: Array.from(new Set(s.filter(Boolean))),
				experience: i.filter((e) => !!(e && typeof e == "object")).map((e) => ({
					role: String(e.position || e.role || e.title || "Role"),
					company: String(e.company || ""),
					period: String(e.period || [e.startDate, e.endDate].filter(Boolean).join(" – ")),
					bullets: Array.isArray(e.highlights) ? e.highlights.map(String).filter(Boolean) : Array.isArray(e.bullets) ? e.bullets.map(String).filter(Boolean) : typeof e.description == "string" && e.description ? [e.description] : []
				})),
				updatedAt: typeof e.updatedAt == "string" ? e.updatedAt : void 0
			});
		}
	}
	let f = P(window.localStorage.getItem(zt)), p = window.localStorage.getItem(Bt) || "";
	if (p && (c = p), f) {
		let e = Array.isArray(f.skills) ? f.skills : Array.isArray(f.nodes) ? f.nodes : [];
		for (let t of e) {
			if (!t || typeof t != "object") continue;
			let e = t, n = String(e.name || e.label || e.title || "").trim();
			n && l({
				name: n,
				category: String(e.domain || e.category || "Technical"),
				level: String(e.level || e.proficiency || e.status || "Tracked"),
				verified: e.verified === !0 || e.status === "verified" || e.status === "mastered" || Number(e.level) >= 3
			});
		}
	}
	let m = kt(e);
	if (m) {
		let e = Array.isArray(m.projects) ? m.projects : [];
		for (let t of e) {
			if (!t || typeof t != "object") continue;
			let e = t;
			n.push({
				id: `mu-p-${String(e.id || n.length)}`,
				title: String(e.title || e.name || "Portfolio project"),
				category: String(e.category || e.type || e.role || "Project"),
				summary: String(e.summary || e.description || ""),
				tools: Array.isArray(e.tools) ? e.tools.map(String) : Array.isArray(e.tags) ? e.tags.map(String) : typeof e.stack == "string" ? e.stack.split(",").map((e) => e.trim()).filter(Boolean) : [],
				outcome: String(e.outcome || e.impact || e.metrics || ""),
				url: String(e.url || e.link || e.demoUrl || ""),
				source: "Main UI"
			});
		}
		let r = Array.isArray(m.resumes) ? m.resumes : [];
		for (let e of r) {
			if (!e || typeof e != "object") continue;
			let n = e;
			t.push({
				id: `mu-r-${String(n.id || t.length)}`,
				title: String(n.title || n.name || "Workspace Resume"),
				source: "Main UI",
				headline: String(n.targetRole || n.focus || o),
				summary: String(n.summary || n.notes || ""),
				skills: Array.isArray(n.skills) ? n.skills.map(String) : [],
				experience: [],
				updatedAt: typeof n.updatedAt == "string" ? n.updatedAt : void 0
			});
		}
		let a = Array.isArray(m.applications) ? m.applications : [];
		for (let e of a) {
			if (!e || typeof e != "object") continue;
			let t = e;
			i.push({
				id: String(t.id || `app-${i.length}`),
				company: String(t.company || t.organization || "Employer"),
				position: String(t.role || t.title || t.position || "Role"),
				location: String(t.location || ""),
				status: String(t.status || t.stage || "Applied"),
				description: String(t.description || t.notes || ""),
				kind: "application"
			});
		}
		let s = Array.isArray(m.opportunities) ? m.opportunities : [];
		for (let e of s) {
			if (!e || typeof e != "object") continue;
			let t = e;
			i.push({
				id: String(t.id || `opp-${i.length}`),
				company: String(t.company || t.organization || "Employer"),
				position: String(t.role || t.title || t.position || "Opportunity"),
				location: String(t.location || ""),
				status: String(t.status || t.priority || "Saved"),
				description: String(t.description || t.notes || ""),
				kind: "opportunity"
			});
		}
		let c = Array.isArray(m.skills) ? m.skills : [];
		for (let e of c) if (typeof e == "string") l({
			name: e,
			category: "Workspace",
			level: "Listed",
			verified: !1
		});
		else if (e && typeof e == "object") {
			let t = e;
			l({
				name: String(t.name || t.title || ""),
				category: String(t.category || "Workspace"),
				level: String(t.level || "Listed"),
				verified: t.verified === !0
			});
		}
	}
	let h = j(We());
	return {
		candidateName: a,
		headline: o,
		location: s,
		activeTargetRole: c,
		resumes: t,
		projects: n,
		skills: Array.from(r.values()),
		opportunities: i,
		aiProviderName: h.providerName,
		aiModelName: h.modelName
	};
}
var en = /* @__PURE__ */ "AutoCAD,Revit,BIM,Civil 3D,MicroStation,GIS,ArcGIS,QGIS,CAD,Blueprint,OSP,Fiber,Utilities,Drafting,Blender,SketchUp,Rhino,Three.js,Unreal Engine,Adobe Illustrator,Photoshop,InDesign,Figma,UI/UX,Pre-press,Print production,React,TypeScript,JavaScript,HTML,CSS,SQL,Excel,Navisworks,Bluebeam,QA/QC,Documentation,Remote,Customer support,Project coordination".split(",");
function tn(e, t) {
	let n = e.toLowerCase();
	if (!n.trim()) return {
		matched: [],
		gaps: []
	};
	let r = /* @__PURE__ */ new Set(), i = new Set(t.map((e) => e.name.toLowerCase()));
	for (let e of t) {
		let t = e.name.trim().toLowerCase();
		t.length >= 2 && n.includes(t) && r.add(e.name);
	}
	let a = /* @__PURE__ */ new Set();
	for (let e of en) {
		let t = e.toLowerCase();
		n.includes(t) && (i.has(t) || Array.from(i).some((e) => e.includes(t) || t.includes(e)) ? r.add(e) : a.add(e));
	}
	return {
		matched: Array.from(r),
		gaps: Array.from(a)
	};
}
function nn(e, t) {
	let n = qt(e), r = [
		`# ${e.position || "Interview Role"}${e.company ? ` — ${e.company}` : ""}`,
		t === "employer-safe" ? "_Export boundary: Employer-safe (private reflections, employment history risks, and internal concerns excluded)_" : "_Export boundary: Internal backup (includes private notes, concerns, and self-review)_",
		"",
		`- **Company:** ${e.company || "Not specified"}`,
		`- **Position:** ${e.position || "Not specified"}`,
		`- **Location:** ${e.location || "Not specified"}`,
		`- **Interview date:** ${e.date || "Not scheduled"}`,
		`- **Preparation:** ${n.prepDone}/${n.prepTotal} (${n.prepPct}%)`,
		`- **Answers prepared:** ${n.answeredCount}/${n.questionTotal}`,
		...t === "internal-backup" && n.fitPct !== null ? [`- **Weighted employer fit:** ${n.fitPct}%`] : [],
		""
	], i = e.structuredItems.filter((e) => e.category === "requirement");
	if (e.requirementsText.trim() || i.length > 0) {
		r.push("## Role Requirements"), e.requirementsText.trim() && r.push(e.requirementsText.trim());
		for (let e of i) r.push(`- ${e.text}`);
		r.push("");
	}
	let a = e.questions.filter((e) => e.answer.trim().length > 0 && (t === "internal-backup" || !e.isPrivate));
	if (a.length > 0) {
		r.push("## Prepared Talking Points");
		for (let e of a) r.push(`### ${e.question}`), r.push(e.answer.trim()), r.push("");
	}
	e.followUp.trim() && (r.push("## Follow-Up Draft"), r.push(e.followUp.trim()), r.push(""));
	let o = e.structuredItems.filter((e) => e.category === "follow-up" && (t === "internal-backup" || !e.isPrivate));
	if (o.length > 0) {
		r.push("## Questions & Follow-Ups");
		for (let e of o) r.push(`- ${e.text}`);
		r.push("");
	}
	if (e.records.publicPad.trim() && (r.push("## Shared Discussion Notes"), r.push(e.records.publicPad.trim()), r.push("")), t === "internal-backup") {
		let t = e.structuredItems.filter((e) => e.category === "employer-response"), n = e.structuredItems.filter((e) => e.category === "gap"), i = e.structuredItems.filter((e) => e.category === "concern"), a = e.structuredItems.filter((e) => e.category === "opportunity"), o = e.structuredItems.filter((e) => e.category === "task");
		t.length && (r.push("## Employer Responses"), t.forEach((e) => r.push(`- ${e.text}`)), r.push("")), a.length && (r.push("## Opportunities & Signals"), a.forEach((e) => r.push(`- ${e.text}`)), r.push("")), n.length && (r.push("## Qualification Gaps (Private)"), n.forEach((e) => r.push(`- ${e.text}`)), r.push("")), i.length && (r.push("## Professional Concerns (Private)"), i.forEach((e) => r.push(`- ${e.text}`)), r.push("")), o.length && (r.push("## Actionable Tasks"), o.forEach((e) => r.push(`- [${e.done ? "x" : " "}] ${e.text}`)), r.push("")), (e.records.history || e.records.departure || e.records.risks) && (r.push("## Employment History (Private)"), e.records.history && r.push(`### Verified record\n${e.records.history}`), e.records.departure && r.push(`### Departure explanation\n${e.records.departure}`), e.records.risks && r.push(`### Unverified concerns / checks\n${e.records.risks}`), r.push("")), (e.review.trim() || e.records.improve.trim()) && (r.push("## Interview Review (Private)"), e.review.trim() && r.push(e.review.trim()), e.records.improve.trim() && r.push(`### Development plan\n${e.records.improve.trim()}`), r.push("")), e.records.quick.trim() && (r.push("## Private Notebook"), r.push(e.records.quick.trim()), r.push("")), e.canvas.notes.length > 0 && (r.push("## Canvas Notes (Private)"), e.canvas.notes.forEach((e) => r.push(`- **${e.category}** (${e.kind}): ${e.text.replace(/\n+/g, " ")}`)), r.push(""));
	}
	return r.join("\n").trim() + "\n";
}
function rn(e, t) {
	return JSON.stringify(t === "internal-backup" ? {
		exportBoundary: "internal-backup",
		session: e
	} : {
		exportBoundary: "employer-safe",
		company: e.company,
		position: e.position,
		location: e.location,
		date: e.date,
		requirements: e.structuredItems.filter((e) => e.category === "requirement" && !e.isPrivate).map((e) => e.text),
		talkingPoints: e.questions.filter((e) => !e.isPrivate && e.answer.trim().length > 0).map((e) => ({
			question: e.question,
			answer: e.answer
		})),
		followUpQuestions: e.structuredItems.filter((e) => e.category === "follow-up" && !e.isPrivate).map((e) => e.text),
		followUpDraft: e.followUp,
		sharedNotes: e.records.publicPad
	}, null, 2);
}
function an(e, t, n = "text/markdown") {
	let r = new Blob([t], { type: `${n};charset=utf-8` }), i = URL.createObjectURL(r), a = document.createElement("a");
	a.href = i, a.download = e, document.body.appendChild(a), a.click(), a.remove(), window.setTimeout(() => URL.revokeObjectURL(i), 1e3);
}
function on() {
	return new Promise((e, t) => {
		let n = window.indexedDB.open(Ht, 1);
		n.onupgradeneeded = () => {
			let e = n.result;
			e.objectStoreNames.contains(Ut) || e.createObjectStore(Ut, { keyPath: "slot" });
		}, n.onsuccess = () => e(n.result), n.onerror = () => t(n.error || /* @__PURE__ */ Error("IndexedDB unavailable"));
	});
}
async function sn(e) {
	try {
		let t = await on();
		return await new Promise((n) => {
			let r = t.transaction(Ut, "readonly").objectStore(Ut).get(e);
			r.onsuccess = () => {
				let e = r.result;
				n(e && e.blob ? e : null);
			}, r.onerror = () => n(null);
		});
	} catch {
		return null;
	}
}
async function cn(e, t) {
	let n = {
		slot: e,
		name: t.name,
		type: t.type || "application/octet-stream",
		size: t.size,
		updatedAt: (/* @__PURE__ */ new Date()).toISOString(),
		blob: t
	}, r = await on();
	return await new Promise((e, t) => {
		let i = r.transaction(Ut, "readwrite");
		i.objectStore(Ut).put(n), i.oncomplete = () => e(), i.onerror = () => t(i.error || /* @__PURE__ */ Error("Could not save document"));
	}), n;
}
async function ln(e) {
	try {
		let t = await on();
		await new Promise((n) => {
			let r = t.transaction(Ut, "readwrite");
			r.objectStore(Ut).delete(e), r.oncomplete = () => n(), r.onerror = () => n();
		});
	} catch {}
}
// src/interview/actionRunner.ts
function un(e) {
	let t = e.split(/\r?\n/).map((e) => e.replace(/^[\s•\-*▪◦\d.)]+/, "").trim()).filter((e) => e.length >= 16 && e.length <= 180), n = t.filter((e) => /experience|proficien|knowledge|ability|skill|degree|certif|years|manage|design|draft|coordinate|communicat|support|cad|revit|bim|remote|tool|software/i.test(e)), r = (n.length >= 3 ? n : t).slice(0, 8);
	return Array.from(new Set(r));
}
function dn(e, t, n, r) {
	let i = t.company || "Target Employer", a = t.position || "Target Role", o = [t.jobPosting, t.requirementsText].filter(Boolean).join("\n"), { matched: s, gaps: c } = tn(o, n.skills), l = un(o), u = n.resumes.find((e) => e.id === t.selectedResumeId) || n.resumes[0], d = s.length > 0 ? s.slice(0, 6) : n.skills.slice(0, 6).map((e) => e.name), f = u?.experience?.[0]?.bullets?.[0] || "", p = qt(t);
	switch (e) {
		case "analyze-requirements": {
			let t = l.length > 0 ? l : [
				`Deliver day-to-day ${a} work accurately on schedule.`,
				"Collaborate clearly with reviewers, coordinators, and teammates.",
				"Document revisions cleanly and apply QA/QC checklists prior to handoff."
			], n = [
				`### Requirement breakdown — ${a} at ${i}`,
				"",
				l.length > 0 ? `Extracted **${t.length}** concrete expectations from the job specification.` : "No full job description is pasted in Target Settings yet — seeded baseline criteria below.",
				"",
				...t.map((e) => `- ${e}`),
				"",
				`**Matched profile skills (${s.length}):** ${s.length ? s.join(", ") : "Paste the job posting in Target Settings to calculate live matches."}`,
				`**Unmatched keywords (${c.length}):** ${c.length ? c.join(", ") : "None flagged against tracked skills."}`
			].join("\n");
			return {
				actionId: e,
				title: "Job requirements analysis",
				summary: `${t.length} requirements parsed · ${s.length} skill matches · ${c.length} potential gaps`,
				markdown: n,
				targetTab: "Overview",
				applyPayload: {
					requirements: t,
					gaps: c
				}
			};
		}
		case "generate-questions": {
			let t = [
				{
					question: `How would you approach the first 30 days as a ${a} at ${i}?`,
					sourceCode: "14.03",
					hint: "Emphasize learning existing standards, clarifying QA expectations, and shipping clean early wins."
				},
				...s[0] ? [{
					question: `Walk through a concrete deliverable where you relied on ${s[0]}.`,
					sourceCode: "11.02",
					hint: "Name the constraint, workflow steps, checks you ran, and the final deliverable."
				}] : [],
				...c[0] ? [{
					question: `This role mentions ${c[0]}. What is your current exposure and ramp plan?`,
					sourceCode: "12.02",
					hint: "State your actual level honestly, bridge from an adjacent tool, and outline a concrete first-week study plan."
				}] : [],
				{
					question: "How do you catch drawing, layout, or handoff errors before submitting work to a reviewer?",
					sourceCode: "10.07",
					hint: "Describe your personal checklist, naming conventions, and verification pass."
				}
			];
			return {
				actionId: e,
				title: "Role-specific interview questions",
				summary: `${t.length} tailored questions ready to add to your Q&A bank`,
				markdown: t.map((e, t) => `${t + 1}. **${e.question}** _(MD ${e.sourceCode})_\n   ${e.hint}`).join("\n\n"),
				targetTab: "Question & answer bank",
				applyPayload: { questions: t }
			};
		}
		case "build-responses": {
			let n = t.questions.find((e) => e.id === t.selectedQuestionId) || t.questions[0], r = d.length ? d.slice(0, 3).join(", ") : "technical drafting and structured documentation", o = f ? `For example, in a recent role I handled: ${f}` : "I can share a specific project example showing how I structured deliverables, communicated early on blockers, and met quality standards.", s = [
				`In my recent background centered on ${r}, I focus on clear scope verification, organized files, and dependable handoffs.`,
				o,
				`For the ${a} team at ${i}, I would apply that same steady execution while keeping concise status updates visible.`
			].join(" ");
			return {
				actionId: e,
				title: "Draft talking points",
				summary: `Structured draft for “${n.question}” grounded in your profile`,
				markdown: `**Question:** ${n.question}\n\n${s}\n\n_Review every claim and replace placeholders with your exact verified experience before using._`,
				targetTab: "Question & answer bank",
				applyPayload: { selectedAnswer: {
					questionId: n.id,
					answer: s
				} }
			};
		}
		case "review-history": {
			let t = xt(r, "13.05"), n = t ? t.body.split(/\r?\n/).slice(0, 6).join("\n") : "";
			return {
				actionId: e,
				title: "Employment history review checklist",
				summary: "Private factual framing aligned with guide section 13.05",
				markdown: [
					"### Private employment history check (excluded from employer exports)",
					"",
					"1. **Verify exact dates and titles** across resume, application form, and spoken explanation.",
					"2. **Keep departure statements to 2–3 neutral sentences:** factual context, ownership of what you learned, and concrete habits you practice today.",
					"3. **Separate assumptions from verified facts:** log anything uncertain under *Unverified concerns / verification plan* rather than speculating aloud.",
					n ? `\n#### Reference excerpt (MD 13.05)\n${n}` : ""
				].filter(Boolean).join("\n"),
				targetTab: "Employment history",
				applyPayload: { historyNote: "Checklist: confirm exact dates/titles, keep departure framing factual and under 3 sentences, and avoid speculating on unverified details." }
			};
		}
		case "prepare-references": {
			let t = xt(r, "13.06"), n = "I am happy to provide professional references who can speak directly to my day-to-day work quality, reliability, and collaboration. For formal date and title verification with prior employers, HR handles standard verification requests.";
			return {
				actionId: e,
				title: "Reference & verification wording",
				summary: "Calm, accurate framing aligned with guide section 13.06",
				markdown: [
					"### Suggested wording when asked about supervisors or references",
					"",
					`> ${n}`,
					"",
					"- Confirm permission and brief each reference with the exact job title and 2 priorities before sharing contact info.",
					t ? `- Linked guide reference: **${t.title}**.` : ""
				].filter(Boolean).join("\n"),
				targetTab: "References",
				applyPayload: { referenceNote: n }
			};
		}
		case "identify-gaps": {
			let t = c.length > 0 ? c.map((e) => `Bridge ${e}: state current exposure honestly and map an adjacent tool workflow.`) : ["No missing technical keywords detected yet — paste the full job specification in Target Settings for a sharper gap check."];
			return {
				actionId: e,
				title: "Qualification gap comparison",
				summary: `${c.length} gap signals found against ${n.skills.length} tracked skills`,
				markdown: [
					`### Skills Graph comparison — ${a}`,
					"",
					`**Verified / matched strengths:** ${s.length ? s.join(", ") : "None matched yet"}`,
					"",
					"**Gaps & ramp angles:**",
					...t.map((e) => `- ${e}`)
				].join("\n"),
				targetTab: "Overview",
				applyPayload: { gaps: c.length ? c : [] }
			};
		}
		case "generate-followup": {
			let r = t.structuredItems.find((e) => e.category === "requirement")?.text, o = [
				`Subject: Thank you — ${a} interview (${n.candidateName})`,
				"",
				"Hi [Interviewer Name],",
				"",
				`Thank you for taking time to speak with me today about the ${a} position at ${i}. I appreciated learning more about your team's workflow and what matters most in the first few months.`,
				r ? `\nOur conversation reinforced my interest in supporting ${r.charAt(0).toLowerCase() + r.slice(1)}` : "\nI left the conversation genuinely excited about contributing organized execution and reliable follow-through to your team.",
				"",
				"Please let me know if I can share any additional work samples or information as you move forward with next steps.",
				"",
				"Best regards,",
				n.candidateName
			].join("\n");
			return {
				actionId: e,
				title: "Employer-safe follow-up draft",
				summary: "Thank-you message stripped of all private notes",
				markdown: o,
				targetTab: "Follow-up",
				applyPayload: { followUpDraft: o }
			};
		}
		case "evaluate-alignment": {
			let n = st.filter(({ key: e }) => typeof t.ratings[e] != "number"), r = st.map(({ key: e, weight: n }) => {
				let r = t.ratings[e];
				return `- **${e}** (${n}%): ${typeof r == "number" ? `${r}/5` : "Not rated yet"}`;
			});
			return {
				actionId: e,
				title: "Career alignment summary",
				summary: p.fitPct === null ? `${8 - n.length}/8 criteria rated — score remaining items to calculate fit` : `Weighted employer fit: ${p.fitPct}% (all 8 criteria rated)`,
				markdown: [
					`### Weighted evaluation — ${i}`,
					"",
					...r,
					"",
					p.fitPct === null ? `**Remaining to clarify in the interview:** ${n.map((e) => e.key).join(", ")}.` : `**Calculated fit score:** ${p.fitPct}%`
				].join("\n"),
				targetTab: "Career alignment"
			};
		}
		case "create-tasks": {
			let r = [];
			return c.length > 0 && r.push(`Review quick fundamentals and terminology for ${c.slice(0, 2).join(" and ")}`), p.answeredCount < 5 && r.push(`Finish talking points for core interview questions (${i})`), t.followUp.trim() || r.push(`Customize and schedule thank-you follow-up for ${a} at ${i}`), t.pinnedProjectIds.length === 0 && n.projects.length > 0 && r.push(`Pin 2 relevant portfolio projects for ${i} interview walkthrough`), r.length === 0 && r.push(`Run one timed 10-minute rehearsal in Practice mode for ${a}`), {
				actionId: e,
				title: "Suggested development & prep tasks",
				summary: `${r.length} actionable tasks ready to sync to Career Engine`,
				markdown: r.map((e) => `- [ ] ${e}`).join("\n"),
				targetTab: "Interview review",
				applyPayload: { tasks: r }
			};
		}
		case "generate-report": return {
			actionId: e,
			title: "Interview summary report (employer-safe)",
			summary: "Compiled snapshot excluding private history risks and concerns",
			markdown: nn(t, "employer-safe"),
			targetTab: "Interview review"
		};
		default: return {
			actionId: e,
			title: "Session update",
			summary: "Completed successfully.",
			markdown: ""
		};
	}
}
async function fn(e, t, n, r) {
	let i = dn(e, t, n, r);
	if (e !== "save-session" && e !== "export-notes" && e !== "generate-report") {
		let e = [
			`Candidate: ${n.candidateName} (${n.headline})`,
			`Company: ${t.company || "Not specified"}`,
			`Position: ${t.position || "Not specified"}`,
			`Location: ${t.location || "Not specified"}`,
			`Tracked skills: ${n.skills.slice(0, 20).map((e) => e.name).join(", ") || "None listed"}`,
			t.jobPosting ? `Job posting excerpt:\n${t.jobPosting.slice(0, 1800)}` : ""
		].filter(Boolean).join("\n"), r = await tt("You are a grounded, factual career interview preparation assistant. Never fabricate employers, dates, or achievements. Keep drafts concise, professional, and structured in plain Markdown.", `Task: ${i.title}\n\n${e}\n\nBaseline structure to improve using only facts above:\n${i.markdown}`);
		if (r) return {
			id: F("act"),
			...i,
			markdown: r.text,
			source: "ai",
			providerLabel: r.providerLabel,
			createdAt: (/* @__PURE__ */ new Date()).toISOString()
		};
	}
	return {
		id: F("act"),
		...i,
		source: "local",
		providerLabel: "Structured local draft",
		createdAt: (/* @__PURE__ */ new Date()).toISOString()
	};
}
// ../../node_modules/react/cjs/react-jsx-runtime.production.js
var pn = /* @__PURE__ */ o(((e) => {
	var t = Symbol.for("react.transitional.element"), n = Symbol.for("react.fragment");
	function r(e, n, r) {
		var i = null;
		if (r !== void 0 && (i = "" + r), n.key !== void 0 && (i = "" + n.key), "key" in n) for (var a in r = {}, n) a !== "key" && (r[a] = n[a]);
		else r = n;
		return n = r.ref, {
			$$typeof: t,
			type: e,
			key: i,
			ref: n === void 0 ? null : n,
			props: r
		};
	}
	e.Fragment = n, e.jsx = r, e.jsxs = r;
})), L = (/* @__PURE__ */ o(((e, t) => {
	t.exports = pn();
})))(), mn = [
	{
		id: "requirement",
		label: "Employer requirement",
		hint: "Overview"
	},
	{
		id: "question",
		label: "Interview question",
		hint: "Q&A bank"
	},
	{
		id: "employer-response",
		label: "Employer response",
		hint: "Review"
	},
	{
		id: "gap",
		label: "Qualification gap",
		hint: "Private"
	},
	{
		id: "concern",
		label: "Professional concern",
		hint: "Private"
	},
	{
		id: "opportunity",
		label: "Career opportunity",
		hint: "Overview"
	},
	{
		id: "follow-up",
		label: "Follow-up question",
		hint: "Follow-up"
	},
	{
		id: "task",
		label: "Actionable task",
		hint: "Synced"
	}
], hn = ({ canvas: e, sessionLabel: t, onChange: n, onConvertNote: r, onNotify: i }) => {
	let a = (0, x.useRef)(null), o = (0, x.useRef)(e);
	o.current = e;
	let [s, c] = (0, x.useState)("select"), [l, u] = (0, x.useState)("General"), [d, f] = (0, x.useState)(null), [p, m] = (0, x.useState)(null), [h, g] = (0, x.useState)(!1), [_, v] = (0, x.useState)(!1), [y, b] = (0, x.useState)(!1), ee = (0, x.useRef)(null), te = (0, x.useMemo)(() => e.notes.find((e) => e.id === d) || null, [e.notes, d]), ne = (0, x.useMemo)(() => [...e.notes].sort((e, t) => e.kind === "frame" && t.kind !== "frame" ? -1 : +(e.kind !== "frame" && t.kind === "frame")), [e.notes]), S = (0, x.useCallback)((e) => {
		let t = o.current;
		n({
			...t,
			view: {
				x: e.x ?? t.view.x,
				y: e.y ?? t.view.y,
				z: Math.max(.35, Math.min(2, Number((e.z ?? t.view.z).toFixed(2))))
			}
		});
	}, [n]), C = (0, x.useCallback)(() => {
		let e = o.current, t = a.current;
		if (!t || e.notes.length === 0) {
			S({
				x: 0,
				y: 0,
				z: 1
			});
			return;
		}
		let n = t.getBoundingClientRect(), r = 1e400, i = 1e400, s = -1e400, c = -1e400;
		for (let t of e.notes) r = Math.min(r, t.x), i = Math.min(i, t.y), s = Math.max(s, t.x + t.w), c = Math.max(c, t.y + t.h);
		let l = Math.max(120, s - r + 96), u = Math.max(120, c - i + 96), d = Math.max(180, n.width - 52), f = Math.max(140, n.height - 44), p = Math.max(.35, Math.min(1.25, Math.min(d / l, f / u))), m = Math.round((d - (s - r) * p) / 2 - r * p + 42), h = Math.round((f - (c - i) * p) / 2 - i * p + 12);
		S({
			x: m,
			y: h,
			z: p
		});
	}, [S]), ie = (0, x.useCallback)((e) => {
		let t = o.current, r = a.current?.getBoundingClientRect(), i = t.notes.length % 7 * 24, s = r ? (r.width * .45 - t.view.x) / t.view.z : 120, u = r ? (r.height * .35 - t.view.y) / t.view.z : 90, d = {
			sticky: {
				w: 208,
				h: 112,
				text: ""
			},
			text: {
				w: 196,
				h: 64,
				text: "Label or quick note"
			},
			shape: {
				w: 196,
				h: 88,
				text: "Step or concept"
			},
			frame: {
				w: 380,
				h: 240,
				text: "Group frame"
			}
		}[e], p = {
			id: F("cn"),
			kind: e,
			category: l,
			text: d.text,
			x: Math.round(s - d.w / 2 + i),
			y: Math.round(u - d.h / 2 + i),
			w: d.w,
			h: d.h
		};
		n({
			...t,
			notes: [...t.notes, p]
		}), f(p.id), c("select");
	}, [l, n]), ae = (0, x.useCallback)((e, t) => {
		let r = o.current;
		n({
			...r,
			notes: r.notes.map((n) => n.id === e ? {
				...n,
				...t
			} : n)
		});
	}, [n]), oe = (0, x.useCallback)(() => {
		if (!d) return;
		let e = o.current;
		n({
			...e,
			notes: e.notes.filter((e) => e.id !== d),
			links: e.links.filter((e) => e.from !== d && e.to !== d)
		}), f(null), m((e) => e === d ? null : e), v(!1);
	}, [n, d]), se = (e) => {
		u(e), d && ae(d, { category: e });
	}, ue = (t) => {
		if (s === "connect") {
			if (!p) {
				m(t), f(t);
				return;
			}
			if (p === t) {
				m(null);
				return;
			}
			let e = o.current, r = e.links.find((e) => e.from === p && e.to === t || e.from === t && e.to === p), i = r ? e.links.filter((e) => e.id !== r.id) : [...e.links, {
				id: F("cl"),
				from: p,
				to: t
			}];
			n({
				...e,
				links: i
			}), m(null), f(t);
			return;
		}
		f(t);
		let r = e.notes.find((e) => e.id === t);
		r && u(r.category);
	}, de = (e, t) => {
		let r = o.current, a = _t(e), s = r.notes.reduce((e, t) => Math.max(e, t.y + t.h), 0), c = r.notes.length > 0 ? s + 56 : 0, l = a.notes.map((e) => ({
			...e,
			y: e.y + c
		}));
		n({
			...r,
			notes: [...r.notes, ...l],
			links: [...r.links, ...a.links]
		}), g(!1), i("success", `Inserted ${t} template.`), window.requestAnimationFrame(() => C());
	}, fe = () => {
		let e = o.current, n = new Map(e.notes.map((e) => [e.id, e])), r = [
			`# Interview Canvas — ${t || "Session"}`,
			`_Private visual notes · ${e.notes.length} items · ${e.links.length} links_`,
			""
		];
		for (let t of mt) {
			let n = e.notes.filter((e) => e.category === t);
			if (n.length !== 0) {
				r.push(`## ${t}`);
				for (let e of n) r.push(`- (${e.kind}) ${e.text.replace(/\r?\n+/g, " ").trim() || "Untitled note"}`);
				r.push("");
			}
		}
		if (e.links.length > 0) {
			r.push("## Connections");
			for (let t of e.links) {
				let e = n.get(t.from)?.text.split("\n")[0] || t.from, i = n.get(t.to)?.text.split("\n")[0] || t.to;
				r.push(`- ${e} → ${i}`);
			}
			r.push("");
		}
		an("interview-canvas-notes.md", r.join("\n")), g(!1), i("success", "Exported canvas notes as Markdown.");
	};
	(0, x.useEffect)(() => {
		let e = (e) => {
			let t = ee.current;
			if (!t) return;
			let r = o.current;
			if (t.type === "pan") n({
				...r,
				view: {
					...r.view,
					x: Math.round(t.origX + (e.clientX - t.startX)),
					y: Math.round(t.origY + (e.clientY - t.startY))
				}
			});
			else if (t.type === "node") {
				let i = (e.clientX - t.startX) / r.view.z, a = (e.clientY - t.startY) / r.view.z;
				n({
					...r,
					notes: r.notes.map((e) => e.id === t.id ? {
						...e,
						x: Math.round(t.origX + i),
						y: Math.round(t.origY + a)
					} : e)
				});
			} else if (t.type === "resize") {
				let i = (e.clientX - t.startX) / r.view.z, a = (e.clientY - t.startY) / r.view.z;
				n({
					...r,
					notes: r.notes.map((e) => e.id === t.id ? {
						...e,
						w: Math.max(132, Math.round(t.origW + i)),
						h: Math.max(54, Math.round(t.origH + a))
					} : e)
				});
			}
		}, t = () => {
			ee.current = null;
		};
		return window.addEventListener("pointermove", e), window.addEventListener("pointerup", t), () => {
			window.removeEventListener("pointermove", e), window.removeEventListener("pointerup", t);
		};
	}, [n]);
	let he = (t) => {
		let n = t.target;
		n.closest("[data-canvas-node]") || n.closest("[data-canvas-chrome]") || (g(!1), v(!1), b(!1), f(null), (s === "pan" || t.button === 1 || t.button === 0) && (ee.current = {
			type: "pan",
			startX: t.clientX,
			startY: t.clientY,
			origX: e.view.x,
			origY: e.view.y
		}));
	}, ge = (t) => {
		if (t.ctrlKey || t.metaKey) {
			t.preventDefault();
			let n = t.deltaY < 0 ? .1 : -.1;
			S({ z: e.view.z + n });
		}
	}, ye = (0, x.useMemo)(() => new Map(e.notes.map((e) => [e.id, e])), [e.notes]);
	return /* @__PURE__ */ (0, L.jsxs)("div", {
		className: "flex flex-col h-full min-h-[260px] bg-[#121417] text-[#ECEFF4] select-none",
		children: [/* @__PURE__ */ (0, L.jsxs)("div", {
			className: "flex items-center justify-between gap-2 px-2.5 py-1.5 border-b border-[#2B3038] bg-[#181B20] shrink-0",
			children: [/* @__PURE__ */ (0, L.jsxs)("div", {
				className: "flex items-center gap-1.5 min-w-0",
				children: [/* @__PURE__ */ (0, L.jsx)("select", {
					"aria-label": "Note category",
					value: l,
					onChange: (e) => se(e.target.value),
					className: "h-7 px-2 rounded bg-[#22262C] border border-[#323842] text-[12px] text-[#ECEFF4] focus-visible:outline-none focus-visible:border-[#10B981]",
					children: mt.map((e) => /* @__PURE__ */ (0, L.jsx)("option", {
						value: e,
						children: e
					}, e))
				}), /* @__PURE__ */ (0, L.jsxs)("div", {
					className: "relative",
					children: [/* @__PURE__ */ (0, L.jsxs)("button", {
						type: "button",
						disabled: !te,
						onClick: () => {
							v((e) => !e), g(!1);
						},
						className: "h-7 px-2 rounded bg-[#22262C] hover:bg-[#2A2F38] disabled:opacity-40 disabled:pointer-events-none border border-[#323842] text-[11.5px] text-[#DCE1E9] flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer",
						title: "Convert selected note into a structured interview record",
						children: [/* @__PURE__ */ (0, L.jsx)(re, { className: "w-3.5 h-3.5 text-[#34D399]" }), /* @__PURE__ */ (0, L.jsx)("span", { children: "Convert to" })]
					}), _ && te && /* @__PURE__ */ (0, L.jsxs)("div", {
						className: "absolute left-0 top-8 z-40 w-56 rounded-md bg-[#1B1E23] border border-[#343B46] shadow-xl py-1",
						children: [/* @__PURE__ */ (0, L.jsx)("div", {
							className: "px-2.5 py-1 text-[11px] text-[#8892A2] border-b border-[#2B3038]",
							children: "Promote note into record"
						}), mn.map((e) => /* @__PURE__ */ (0, L.jsxs)("button", {
							type: "button",
							onClick: () => {
								r(te, e.id), v(!1);
							},
							className: "w-full px-2.5 py-1.5 text-left text-[12px] text-[#ECEFF4] hover:bg-[#262B33] flex items-center justify-between gap-2 cursor-pointer",
							children: [/* @__PURE__ */ (0, L.jsx)("span", {
								className: "truncate",
								children: e.label
							}), /* @__PURE__ */ (0, L.jsx)("span", {
								className: "text-[11px] text-[#7F8998] shrink-0",
								children: e.hint
							})]
						}, e.id))]
					})]
				})]
			}), /* @__PURE__ */ (0, L.jsxs)("div", {
				className: "flex items-center gap-1.5 relative shrink-0",
				children: [
					s === "connect" && /* @__PURE__ */ (0, L.jsx)("span", {
						className: "text-[11px] text-[#34D399] whitespace-nowrap",
						children: p ? "Click second note" : "Pick start note"
					}),
					/* @__PURE__ */ (0, L.jsxs)("button", {
						type: "button",
						onClick: () => {
							g((e) => !e), v(!1);
						},
						"aria-label": "Canvas options",
						className: "h-7 px-2 rounded bg-[#22262C] hover:bg-[#2A2F38] border border-[#323842] text-[11.5px] text-[#DCE1E9] flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer",
						children: [/* @__PURE__ */ (0, L.jsx)(le, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, L.jsx)("span", { children: "Templates" })]
					}),
					h && /* @__PURE__ */ (0, L.jsxs)("div", {
						className: "absolute right-0 top-8 z-40 w-56 rounded-md bg-[#1B1E23] border border-[#343B46] shadow-xl py-1",
						children: [
							/* @__PURE__ */ (0, L.jsx)("div", {
								className: "px-2.5 py-1 text-[11px] text-[#8892A2] border-b border-[#2B3038]",
								children: "Insert diagram template"
							}),
							/* @__PURE__ */ (0, L.jsx)("button", {
								type: "button",
								onClick: () => de("breakdown", "Interview breakdown"),
								className: "w-full px-2.5 py-1.5 text-left text-[12px] text-[#ECEFF4] hover:bg-[#262B33] cursor-pointer",
								children: "Interview breakdown"
							}),
							/* @__PURE__ */ (0, L.jsx)("button", {
								type: "button",
								onClick: () => de("star-map", "STAR story map"),
								className: "w-full px-2.5 py-1.5 text-left text-[12px] text-[#ECEFF4] hover:bg-[#262B33] cursor-pointer",
								children: "STAR story map"
							}),
							/* @__PURE__ */ (0, L.jsx)("button", {
								type: "button",
								onClick: () => de("company-research", "Company research"),
								className: "w-full px-2.5 py-1.5 text-left text-[12px] text-[#ECEFF4] hover:bg-[#262B33] cursor-pointer",
								children: "Company research map"
							}),
							/* @__PURE__ */ (0, L.jsx)("button", {
								type: "button",
								onClick: () => de("offer-compare", "Offer comparison"),
								className: "w-full px-2.5 py-1.5 text-left text-[12px] text-[#ECEFF4] hover:bg-[#262B33] cursor-pointer",
								children: "Offer decision frame"
							}),
							/* @__PURE__ */ (0, L.jsx)("div", { className: "my-1 border-t border-[#2B3038]" }),
							/* @__PURE__ */ (0, L.jsxs)("button", {
								type: "button",
								onClick: fe,
								className: "w-full px-2.5 py-1.5 text-left text-[12px] text-[#ECEFF4] hover:bg-[#262B33] flex items-center gap-2 cursor-pointer",
								children: [/* @__PURE__ */ (0, L.jsx)(ce, { className: "w-3.5 h-3.5 text-[#9AA4B2]" }), /* @__PURE__ */ (0, L.jsx)("span", { children: "Export Markdown" })]
							}),
							/* @__PURE__ */ (0, L.jsx)("button", {
								type: "button",
								onClick: () => {
									S({
										x: 0,
										y: 0,
										z: 1
									}), g(!1);
								},
								className: "w-full px-2.5 py-1.5 text-left text-[12px] text-[#ECEFF4] hover:bg-[#262B33] cursor-pointer",
								children: "Reset view"
							}),
							e.notes.length > 0 && /* @__PURE__ */ (0, L.jsxs)(L.Fragment, { children: [/* @__PURE__ */ (0, L.jsx)("div", { className: "my-1 border-t border-[#2B3038]" }), y ? /* @__PURE__ */ (0, L.jsxs)("div", {
								className: "px-2.5 py-1.5 flex items-center justify-between gap-2 bg-[#2B1B1D]",
								children: [/* @__PURE__ */ (0, L.jsx)("span", {
									className: "text-[11px] text-[#F598A1]",
									children: "Remove all?"
								}), /* @__PURE__ */ (0, L.jsxs)("div", {
									className: "flex items-center gap-1",
									children: [/* @__PURE__ */ (0, L.jsx)("button", {
										type: "button",
										onClick: () => {
											n({
												notes: [],
												links: [],
												view: {
													x: 0,
													y: 0,
													z: 1
												}
											}), f(null), m(null), b(!1), g(!1);
										},
										className: "px-2 py-0.5 rounded bg-[#7A3139] text-[11px] text-white cursor-pointer",
										children: "Clear"
									}), /* @__PURE__ */ (0, L.jsx)("button", {
										type: "button",
										onClick: () => b(!1),
										className: "px-1.5 py-0.5 text-[11px] text-[#CBD2DC] cursor-pointer",
										children: "Cancel"
									})]
								})]
							}) : /* @__PURE__ */ (0, L.jsx)("button", {
								type: "button",
								onClick: () => b(!0),
								className: "w-full px-2.5 py-1.5 text-left text-[12px] text-[#F598A1] hover:bg-[#2B1B1D] cursor-pointer",
								children: "Clear canvas…"
							})] })
						]
					})
				]
			})]
		}), /* @__PURE__ */ (0, L.jsxs)("div", {
			ref: a,
			onPointerDown: he,
			onWheel: ge,
			className: `relative flex-1 overflow-hidden iw-canvas-dots ${s === "pan" ? "cursor-grab active:cursor-grabbing" : "cursor-default"}`,
			children: [
				/* @__PURE__ */ (0, L.jsxs)("div", {
					"data-canvas-chrome": !0,
					role: "toolbar",
					"aria-label": "Canvas drawing tools",
					className: "absolute left-2.5 top-2.5 z-20 flex flex-col gap-1 p-1 rounded-md bg-[#1B1E23]/95 border border-[#2F3540]",
					children: [
						/* @__PURE__ */ (0, L.jsx)("button", {
							type: "button",
							title: "Select and move",
							"aria-label": "Select and move",
							onClick: () => {
								c("select"), m(null);
							},
							className: `w-7 h-7 rounded flex items-center justify-center cursor-pointer transition-colors ${s === "select" ? "bg-[#10B981]/20 text-[#34D399]" : "text-[#A6AFBC] hover:bg-[#262B33] hover:text-white"}`,
							children: /* @__PURE__ */ (0, L.jsx)(xe, { className: "w-3.5 h-3.5" })
						}),
						/* @__PURE__ */ (0, L.jsx)("button", {
							type: "button",
							title: "Pan canvas",
							"aria-label": "Pan canvas",
							onClick: () => {
								c("pan"), m(null);
							},
							className: `w-7 h-7 rounded flex items-center justify-center cursor-pointer transition-colors ${s === "pan" ? "bg-[#10B981]/20 text-[#34D399]" : "text-[#A6AFBC] hover:bg-[#262B33] hover:text-white"}`,
							children: /* @__PURE__ */ (0, L.jsx)(me, { className: "w-3.5 h-3.5" })
						}),
						/* @__PURE__ */ (0, L.jsx)("div", { className: "h-px bg-[#2B3038] my-0.5" }),
						/* @__PURE__ */ (0, L.jsx)("button", {
							type: "button",
							title: "Add sticky note",
							"aria-label": "Add sticky note",
							onClick: () => ie("sticky"),
							className: "w-7 h-7 rounded flex items-center justify-center text-[#A6AFBC] hover:bg-[#262B33] hover:text-white cursor-pointer",
							children: /* @__PURE__ */ (0, L.jsx)(Fe, { className: "w-3.5 h-3.5" })
						}),
						/* @__PURE__ */ (0, L.jsx)("button", {
							type: "button",
							title: "Add plain text",
							"aria-label": "Add plain text",
							onClick: () => ie("text"),
							className: "w-7 h-7 rounded flex items-center justify-center text-[#A6AFBC] hover:bg-[#262B33] hover:text-white cursor-pointer",
							children: /* @__PURE__ */ (0, L.jsx)(Le, { className: "w-3.5 h-3.5" })
						}),
						/* @__PURE__ */ (0, L.jsx)("button", {
							type: "button",
							title: "Add diagram shape",
							"aria-label": "Add diagram shape",
							onClick: () => ie("shape"),
							className: "w-7 h-7 rounded flex items-center justify-center text-[#A6AFBC] hover:bg-[#262B33] hover:text-white cursor-pointer",
							children: /* @__PURE__ */ (0, L.jsx)(Pe, { className: "w-3.5 h-3.5" })
						}),
						/* @__PURE__ */ (0, L.jsx)("button", {
							type: "button",
							title: "Add dashed frame",
							"aria-label": "Add dashed frame",
							onClick: () => ie("frame"),
							className: "w-7 h-7 rounded flex items-center justify-center text-[#A6AFBC] hover:bg-[#262B33] hover:text-white cursor-pointer",
							children: /* @__PURE__ */ (0, L.jsx)(pe, { className: "w-3.5 h-3.5" })
						}),
						/* @__PURE__ */ (0, L.jsx)("div", { className: "h-px bg-[#2B3038] my-0.5" }),
						/* @__PURE__ */ (0, L.jsx)("button", {
							type: "button",
							title: "Connect two notes",
							"aria-label": "Connect two notes",
							onClick: () => {
								c((e) => e === "connect" ? "select" : "connect"), m(null);
							},
							className: `w-7 h-7 rounded flex items-center justify-center cursor-pointer transition-colors ${s === "connect" ? "bg-[#10B981]/20 text-[#34D399]" : "text-[#A6AFBC] hover:bg-[#262B33] hover:text-white"}`,
							children: /* @__PURE__ */ (0, L.jsx)(_e, { className: "w-3.5 h-3.5" })
						}),
						/* @__PURE__ */ (0, L.jsx)("button", {
							type: "button",
							title: "Delete selected item",
							"aria-label": "Delete selected item",
							disabled: !d,
							onClick: oe,
							className: "w-7 h-7 rounded flex items-center justify-center text-[#A6AFBC] hover:bg-[#2B1B1D] hover:text-[#F598A1] disabled:opacity-35 disabled:pointer-events-none cursor-pointer",
							children: /* @__PURE__ */ (0, L.jsx)(Ie, { className: "w-3.5 h-3.5" })
						})
					]
				}),
				e.notes.length === 0 && /* @__PURE__ */ (0, L.jsxs)("div", {
					"data-canvas-chrome": !0,
					className: "absolute inset-0 flex flex-col items-center justify-center text-center px-6 pointer-events-none",
					children: [
						/* @__PURE__ */ (0, L.jsx)("p", {
							className: "text-[13px] font-medium text-[#D2D8E0]",
							children: "Visual interview canvas"
						}),
						/* @__PURE__ */ (0, L.jsx)("p", {
							className: "text-[12px] text-[#7F8998] mt-1 max-w-[260px]",
							children: "Map requirements, live answers, and follow-ups, then convert any note into a session record."
						}),
						/* @__PURE__ */ (0, L.jsxs)("div", {
							className: "flex items-center gap-2 mt-3 pointer-events-auto",
							children: [/* @__PURE__ */ (0, L.jsx)("button", {
								type: "button",
								onClick: () => ie("sticky"),
								className: "px-3 py-1.5 rounded bg-[#2563EB] hover:bg-[#3B82F6] text-[12px] font-medium text-white cursor-pointer whitespace-nowrap",
								children: "Add sticky note"
							}), /* @__PURE__ */ (0, L.jsx)("button", {
								type: "button",
								onClick: () => de("breakdown", "Interview breakdown"),
								className: "px-3 py-1.5 rounded bg-[#22262C] hover:bg-[#2B3038] border border-[#343B46] text-[12px] text-[#DCE1E9] cursor-pointer whitespace-nowrap",
								children: "Load breakdown"
							})]
						})
					]
				}),
				/* @__PURE__ */ (0, L.jsxs)("div", {
					style: {
						transform: `translate(${e.view.x}px, ${e.view.y}px) scale(${e.view.z})`,
						transformOrigin: "0 0"
					},
					className: "absolute inset-0",
					children: [/* @__PURE__ */ (0, L.jsxs)("svg", {
						className: "absolute overflow-visible pointer-events-none",
						width: "1",
						height: "1",
						"aria-hidden": "true",
						children: [/* @__PURE__ */ (0, L.jsx)("defs", { children: /* @__PURE__ */ (0, L.jsx)("marker", {
							id: "iw-arrow",
							markerWidth: "8",
							markerHeight: "8",
							refX: "7",
							refY: "3.5",
							orient: "auto",
							children: /* @__PURE__ */ (0, L.jsx)("path", {
								d: "M0,0 L7,3.5 L0,7 Z",
								fill: "#5D6778"
							})
						}) }), e.links.map((e) => {
							let t = ye.get(e.from), n = ye.get(e.to);
							if (!t || !n) return null;
							let r = t.x + t.w / 2, i = t.y + t.h / 2, a = n.x + n.w / 2, o = n.y + n.h / 2;
							return /* @__PURE__ */ (0, L.jsx)("line", {
								x1: r,
								y1: i,
								x2: a,
								y2: o,
								stroke: "#5D6778",
								strokeWidth: 1.6,
								markerEnd: "url(#iw-arrow)"
							}, e.id);
						})]
					}), ne.map((e) => {
						let t = ht[e.category] || ht.General, n = e.id === d, r = e.id === p, i = e.kind === "frame", a = e.kind === "text";
						return /* @__PURE__ */ (0, L.jsxs)("div", {
							"data-canvas-node": !0,
							onPointerDown: (t) => {
								t.stopPropagation(), ue(e.id), s !== "connect" && t.target.tagName !== "TEXTAREA" && (ee.current = {
									type: "node",
									id: e.id,
									startX: t.clientX,
									startY: t.clientY,
									origX: e.x,
									origY: e.y
								});
							},
							style: {
								left: e.x,
								top: e.y,
								width: e.w,
								height: e.h,
								backgroundColor: i ? "rgba(27,30,35,0.42)" : a ? "transparent" : t.surface,
								borderColor: r ? "#10B981" : n ? "#60A5FA" : a ? "transparent" : t.border,
								borderStyle: i ? "dashed" : "solid"
							},
							className: `absolute flex flex-col border ${e.kind === "shape" ? "rounded-xl" : "rounded-md"} ${n ? "ring-1 ring-[#60A5FA]/60" : ""}`,
							children: [
								/* @__PURE__ */ (0, L.jsxs)("div", {
									onPointerDown: (t) => {
										t.stopPropagation(), ue(e.id), s !== "connect" && (ee.current = {
											type: "node",
											id: e.id,
											startX: t.clientX,
											startY: t.clientY,
											origX: e.x,
											origY: e.y
										});
									},
									className: "flex items-center justify-between px-2 py-1 cursor-move shrink-0",
									children: [/* @__PURE__ */ (0, L.jsx)("span", {
										style: { color: t.label },
										className: "text-[10.5px] font-medium truncate",
										children: i ? "Frame" : e.category
									}), e.category === "Concern" && /* @__PURE__ */ (0, L.jsx)("span", {
										className: "text-[10px] text-[#F598A1]/80 shrink-0",
										children: "Private"
									})]
								}),
								/* @__PURE__ */ (0, L.jsx)("textarea", {
									value: e.text,
									onFocus: () => ue(e.id),
									onChange: (t) => ae(e.id, { text: t.target.value }),
									placeholder: i ? "Frame title…" : "Type note…",
									className: `flex-1 w-full resize-none bg-transparent px-2 pb-2 text-[12px] leading-[1.45] text-[#ECEFF4] placeholder:text-[#6B7482] focus:outline-none select-text ${i ? "max-h-7 font-semibold" : ""}`
								}),
								n && /* @__PURE__ */ (0, L.jsx)("div", {
									title: "Drag to resize",
									onPointerDown: (t) => {
										t.stopPropagation(), ee.current = {
											type: "resize",
											id: e.id,
											startX: t.clientX,
											startY: t.clientY,
											origW: e.w,
											origH: e.h
										};
									},
									className: "absolute right-0 bottom-0 w-3.5 h-3.5 cursor-nwse-resize",
									children: /* @__PURE__ */ (0, L.jsx)("svg", {
										viewBox: "0 0 12 12",
										className: "w-3 h-3 text-[#7F8998]",
										children: /* @__PURE__ */ (0, L.jsx)("path", {
											d: "M10 2L2 10M10 6L6 10",
											stroke: "currentColor",
											strokeWidth: "1.2"
										})
									})
								})
							]
						}, e.id);
					})]
				}),
				/* @__PURE__ */ (0, L.jsxs)("div", {
					"data-canvas-chrome": !0,
					className: "absolute left-2.5 bottom-2 z-20 text-[11px] text-[#7F8998] iw-mono tabular-nums pointer-events-none",
					children: [
						e.notes.length,
						" notes · ",
						e.links.length,
						" links"
					]
				}),
				/* @__PURE__ */ (0, L.jsxs)("div", {
					"data-canvas-chrome": !0,
					className: "absolute right-2.5 bottom-2 z-20 flex items-center gap-0.5 p-0.5 rounded bg-[#1B1E23]/95 border border-[#2F3540]",
					children: [
						/* @__PURE__ */ (0, L.jsx)("button", {
							type: "button",
							"aria-label": "Zoom out",
							onClick: () => S({ z: e.view.z - .15 }),
							className: "w-6 h-6 rounded flex items-center justify-center text-[#A6AFBC] hover:bg-[#262B33] hover:text-white cursor-pointer",
							children: /* @__PURE__ */ (0, L.jsx)(be, { className: "w-3 h-3" })
						}),
						/* @__PURE__ */ (0, L.jsxs)("span", {
							className: "px-1.5 text-[11px] text-[#DCE1E9] iw-mono tabular-nums",
							children: [Math.round(e.view.z * 100), "%"]
						}),
						/* @__PURE__ */ (0, L.jsx)("button", {
							type: "button",
							"aria-label": "Zoom in",
							onClick: () => S({ z: e.view.z + .15 }),
							className: "w-6 h-6 rounded flex items-center justify-center text-[#A6AFBC] hover:bg-[#262B33] hover:text-white cursor-pointer",
							children: /* @__PURE__ */ (0, L.jsx)(je, { className: "w-3 h-3" })
						}),
						/* @__PURE__ */ (0, L.jsxs)("button", {
							type: "button",
							"aria-label": "Fit to notes",
							title: "Fit to notes",
							onClick: C,
							className: "h-6 px-1.5 rounded flex items-center gap-1 text-[11px] text-[#A6AFBC] hover:bg-[#262B33] hover:text-white cursor-pointer",
							children: [/* @__PURE__ */ (0, L.jsx)(ve, { className: "w-3 h-3" }), /* @__PURE__ */ (0, L.jsx)("span", { children: "Fit" })]
						})
					]
				})
			]
		})]
	});
}, gn = ({ slot: e, onNotify: t }) => {
	let n = (0, x.useRef)(null), [r, i] = (0, x.useState)(null), [a, o] = (0, x.useState)(null), [s, c] = (0, x.useState)(null), [l, u] = (0, x.useState)(!1), d = async () => {
		let t = await sn(e);
		i(t);
	};
	(0, x.useEffect)(() => {
		d();
	}, [e]), (0, x.useEffect)(() => {
		if (!r) {
			o(null), c(null);
			return;
		}
		if (r.type.startsWith("text/") || /\.(md|txt|json)$/i.test(r.name)) {
			o(null);
			let e = !1;
			return r.blob.text().then((t) => {
				e || c(t);
			}), () => {
				e = !0;
			};
		}
		c(null);
		let e = URL.createObjectURL(r.blob);
		return o(e), () => URL.revokeObjectURL(e);
	}, [r]);
	let f = async (n) => {
		let r = n.target.files?.[0];
		if (n.target.value = "", r) try {
			let n = await cn(e, r);
			i(n), u(!1), t("success", `Attached private reference “${r.name}”.`);
		} catch {
			t("error", "Could not store attachment in browser storage.");
		}
	}, p = async () => {
		await ln(e), i(null), u(!1), t("info", `Removed attached ${e} file.`);
	};
	return /* @__PURE__ */ (0, L.jsxs)("div", {
		className: "pt-3 mt-3 border-t border-[#2B3038]",
		children: [
			/* @__PURE__ */ (0, L.jsxs)("div", {
				className: "flex items-center justify-between gap-2",
				children: [/* @__PURE__ */ (0, L.jsxs)("div", {
					className: "min-w-0",
					children: [/* @__PURE__ */ (0, L.jsx)("div", {
						className: "text-[12px] font-medium text-[#DCE1E9]",
						children: "Local private file attachment"
					}), /* @__PURE__ */ (0, L.jsx)("div", {
						className: "text-[11px] text-[#7F8998] truncate",
						children: r ? `${r.name} · ${((e) => e < 1024 ? `${e} B` : e < 1048576 ? `${(e / 1024).toFixed(1)} KB` : `${(e / 1048576).toFixed(1)} MB`)(r.size)}` : "Stored offline in IndexedDB only"
					})]
				}), /* @__PURE__ */ (0, L.jsxs)("div", {
					className: "flex items-center gap-1.5 shrink-0",
					children: [
						/* @__PURE__ */ (0, L.jsx)("input", {
							ref: n,
							type: "file",
							className: "hidden",
							accept: ".pdf,.png,.jpg,.jpeg,.webp,.txt,.md",
							onChange: (e) => void f(e)
						}),
						/* @__PURE__ */ (0, L.jsxs)("button", {
							type: "button",
							onClick: () => n.current?.click(),
							className: "h-7 px-2.5 rounded bg-[#22262C] hover:bg-[#2B3038] border border-[#343B46] text-[11.5px] text-[#ECEFF4] flex items-center gap-1 cursor-pointer whitespace-nowrap",
							children: [/* @__PURE__ */ (0, L.jsx)(Re, { className: "w-3 h-3" }), /* @__PURE__ */ (0, L.jsx)("span", { children: r ? "Replace" : "Attach file" })]
						}),
						r && !l && /* @__PURE__ */ (0, L.jsx)("button", {
							type: "button",
							onClick: () => u(!0),
							"aria-label": "Remove local attachment",
							className: "h-7 w-7 rounded bg-[#22262C] hover:bg-[#2B1B1D] border border-[#343B46] text-[#A6AFBC] hover:text-[#F598A1] flex items-center justify-center cursor-pointer",
							children: /* @__PURE__ */ (0, L.jsx)(Ie, { className: "w-3.5 h-3.5" })
						}),
						r && l && /* @__PURE__ */ (0, L.jsxs)("div", {
							className: "flex items-center gap-1",
							children: [/* @__PURE__ */ (0, L.jsx)("button", {
								type: "button",
								onClick: () => void p(),
								className: "h-7 px-2 rounded bg-[#7A3139] text-[11px] text-white cursor-pointer",
								children: "Remove"
							}), /* @__PURE__ */ (0, L.jsx)("button", {
								type: "button",
								onClick: () => u(!1),
								className: "h-7 px-1.5 text-[11px] text-[#A6AFBC] cursor-pointer",
								children: "Cancel"
							})]
						})
					]
				})]
			}),
			r && s !== null && /* @__PURE__ */ (0, L.jsx)("pre", {
				className: "mt-2.5 p-2.5 rounded bg-[#141619] border border-[#2B3038] text-[11.5px] leading-[1.55] text-[#D2D8E0] whitespace-pre-wrap max-h-60 overflow-y-auto iw-mono",
				children: s
			}),
			r && a && r.type.startsWith("image/") && /* @__PURE__ */ (0, L.jsx)("img", {
				src: a,
				alt: r.name,
				className: "mt-2.5 w-full rounded border border-[#2B3038] bg-[#141619] object-contain max-h-72"
			}),
			r && a && r.type === "application/pdf" && /* @__PURE__ */ (0, L.jsx)("object", {
				data: a,
				type: "application/pdf",
				className: "mt-2.5 w-full h-72 rounded border border-[#2B3038] bg-[#141619]",
				children: /* @__PURE__ */ (0, L.jsxs)("div", {
					className: "p-3 text-[12px] text-[#9AA4B2]",
					children: [
						"PDF attached (",
						r.name,
						"). Inline PDF preview is not supported in this browser mode."
					]
				})
			})
		]
	});
}, _n = ({ snapshot: e, selectedResumeId: t, onSelectResume: n, onOpenCareerDoc: r, onCopy: i, onNotify: a }) => {
	let o = e.resumes.find((e) => e.id === t) || e.resumes[0] || null, [s, c] = (0, x.useState)(null), l = (e, t) => {
		i(t, "Copied accomplishment bullet."), c(e), window.setTimeout(() => c((t) => t === e ? null : t), 1400);
	};
	return /* @__PURE__ */ (0, L.jsxs)("div", {
		className: "p-3.5 overflow-y-auto h-full text-[13px] text-[#DCE1E9]",
		children: [
			/* @__PURE__ */ (0, L.jsxs)("div", {
				className: "flex items-center justify-between gap-2 pb-2.5 border-b border-[#2B3038]",
				children: [e.resumes.length > 0 ? /* @__PURE__ */ (0, L.jsx)("select", {
					"aria-label": "Select tailored resume",
					value: o?.id || "",
					onChange: (e) => n(e.target.value),
					className: "flex-1 min-w-0 h-8 px-2.5 rounded bg-[#22262C] border border-[#323842] text-[12px] text-[#ECEFF4] focus-visible:outline-none focus-visible:border-[#10B981]",
					children: e.resumes.map((e) => /* @__PURE__ */ (0, L.jsxs)("option", {
						value: e.id,
						children: [
							e.title,
							" (",
							e.source,
							")"
						]
					}, e.id))
				}) : /* @__PURE__ */ (0, L.jsx)("span", {
					className: "text-[12px] text-[#9AA4B2]",
					children: "No synced resumes found yet"
				}), /* @__PURE__ */ (0, L.jsx)("button", {
					type: "button",
					onClick: r,
					className: "h-8 px-2.5 rounded bg-[#22262C] hover:bg-[#2B3038] border border-[#343B46] text-[11.5px] text-[#ECEFF4] whitespace-nowrap shrink-0 cursor-pointer",
					children: "Open Career Doc"
				})]
			}),
			o ? /* @__PURE__ */ (0, L.jsxs)("div", {
				className: "mt-3 space-y-4",
				children: [
					/* @__PURE__ */ (0, L.jsxs)("div", { children: [
						/* @__PURE__ */ (0, L.jsx)("h4", {
							className: "text-[15px] font-semibold text-[#ECEFF4]",
							children: o.title
						}),
						/* @__PURE__ */ (0, L.jsxs)("p", {
							className: "text-[12px] text-[#8E98A8] mt-0.5",
							children: [
								o.source,
								" · ",
								o.headline
							]
						}),
						o.summary && /* @__PURE__ */ (0, L.jsx)("p", {
							className: "text-[12.5px] leading-[1.6] text-[#C5CCD6] mt-2",
							children: o.summary
						})
					] }),
					o.skills.length > 0 && /* @__PURE__ */ (0, L.jsxs)("div", {
						className: "pt-3 border-t border-[#2B3038]",
						children: [/* @__PURE__ */ (0, L.jsxs)("div", {
							className: "text-[12px] font-medium text-[#ECEFF4] mb-1",
							children: [
								"Listed skills (",
								o.skills.length,
								")"
							]
						}), /* @__PURE__ */ (0, L.jsx)("p", {
							className: "text-[12px] leading-[1.6] text-[#A6AFBC]",
							children: o.skills.join(" · ")
						})]
					}),
					o.experience.length > 0 && /* @__PURE__ */ (0, L.jsxs)("div", {
						className: "pt-3 border-t border-[#2B3038] space-y-3",
						children: [/* @__PURE__ */ (0, L.jsx)("div", {
							className: "text-[12px] font-medium text-[#ECEFF4]",
							children: "Experience highlights"
						}), o.experience.map((e, t) => /* @__PURE__ */ (0, L.jsxs)("div", {
							className: "space-y-1.5",
							children: [
								/* @__PURE__ */ (0, L.jsxs)("div", {
									className: "flex items-baseline justify-between gap-2",
									children: [/* @__PURE__ */ (0, L.jsx)("span", {
										className: "font-semibold text-[13px] text-[#ECEFF4]",
										children: e.role
									}), e.period && /* @__PURE__ */ (0, L.jsx)("span", {
										className: "text-[11px] text-[#7F8998] iw-mono tabular-nums shrink-0",
										children: e.period
									})]
								}),
								e.company && /* @__PURE__ */ (0, L.jsx)("div", {
									className: "text-[12px] text-[#9AA4B2]",
									children: e.company
								}),
								/* @__PURE__ */ (0, L.jsx)("ul", {
									className: "space-y-1.5 pt-0.5",
									children: e.bullets.map((e, n) => {
										let r = `${t}-${n}`;
										return /* @__PURE__ */ (0, L.jsxs)("li", {
											className: "group flex items-start justify-between gap-2 text-[12px] leading-[1.5] text-[#C5CCD6]",
											children: [/* @__PURE__ */ (0, L.jsxs)("span", { children: ["• ", e] }), /* @__PURE__ */ (0, L.jsx)("button", {
												type: "button",
												onClick: () => l(r, e),
												title: "Copy bullet",
												className: "opacity-60 group-hover:opacity-100 p-1 text-[#9AA4B2] hover:text-[#34D399] shrink-0 cursor-pointer",
												children: s === r ? /* @__PURE__ */ (0, L.jsx)(C, { className: "w-3 h-3 text-[#34D399]" }) : /* @__PURE__ */ (0, L.jsx)(se, { className: "w-3 h-3" })
											})]
										}, r);
									})
								})
							]
						}, `${e.company}-${t}`))]
					})
				]
			}) : /* @__PURE__ */ (0, L.jsxs)("div", {
				className: "py-6 text-[12.5px] text-[#9AA4B2]",
				children: [
					"Save a resume inside ",
					/* @__PURE__ */ (0, L.jsx)("strong", {
						className: "text-[#ECEFF4]",
						children: "Career Doc"
					}),
					" or complete",
					" ",
					/* @__PURE__ */ (0, L.jsx)("strong", {
						className: "text-[#ECEFF4]",
						children: "Profile"
					}),
					" to view it live here, or attach a local reference file below."
				]
			}),
			/* @__PURE__ */ (0, L.jsx)(gn, {
				slot: "resume",
				onNotify: a
			})
		]
	});
}, vn = ({ snapshot: e, pinnedIds: t, onTogglePin: n, onOpenPortfolioTab: r, onCopy: i, onNotify: a }) => {
	let o = (0, x.useMemo)(() => {
		let n = new Set(t);
		return [...e.projects].sort((e, t) => Number(n.has(t.id)) - Number(n.has(e.id)));
	}, [t, e.projects]);
	return /* @__PURE__ */ (0, L.jsxs)("div", {
		className: "p-3.5 overflow-y-auto h-full text-[13px] text-[#DCE1E9]",
		children: [
			/* @__PURE__ */ (0, L.jsxs)("div", {
				className: "flex items-center justify-between gap-2 pb-2.5 border-b border-[#2B3038]",
				children: [/* @__PURE__ */ (0, L.jsxs)("span", {
					className: "text-[12px] text-[#9AA4B2] iw-mono tabular-nums",
					children: [
						e.projects.length,
						" synced projects · ",
						t.length,
						" pinned"
					]
				}), /* @__PURE__ */ (0, L.jsx)("button", {
					type: "button",
					onClick: r,
					className: "h-7 px-2.5 rounded bg-[#22262C] hover:bg-[#2B3038] border border-[#343B46] text-[11.5px] text-[#ECEFF4] whitespace-nowrap shrink-0 cursor-pointer",
					children: "Open Portfolio Site"
				})]
			}),
			o.length > 0 ? /* @__PURE__ */ (0, L.jsx)("div", {
				className: "divide-y divide-[#2B3038] mt-1",
				children: o.map((e) => {
					let r = t.includes(e.id);
					return /* @__PURE__ */ (0, L.jsxs)("div", {
						className: "py-3 space-y-1.5",
						children: [
							/* @__PURE__ */ (0, L.jsxs)("div", {
								className: "flex items-start justify-between gap-2",
								children: [/* @__PURE__ */ (0, L.jsxs)("div", {
									className: "min-w-0",
									children: [/* @__PURE__ */ (0, L.jsx)("h4", {
										className: "text-[13.5px] font-semibold text-[#ECEFF4] truncate",
										children: e.title
									}), /* @__PURE__ */ (0, L.jsxs)("div", {
										className: "text-[11.5px] text-[#8E98A8]",
										children: [
											e.category,
											" · ",
											e.source,
											r ? " · Pinned for call" : ""
										]
									})]
								}), /* @__PURE__ */ (0, L.jsxs)("div", {
									className: "flex items-center gap-1 shrink-0",
									children: [/* @__PURE__ */ (0, L.jsx)("button", {
										type: "button",
										onClick: () => n(e.id),
										title: r ? "Unpin project" : "Pin for this interview",
										className: `p-1.5 rounded cursor-pointer ${r ? "text-[#34D399] bg-[#10B981]/15" : "text-[#8E98A8] hover:text-white hover:bg-[#262B33]"}`,
										children: /* @__PURE__ */ (0, L.jsx)(ke, { className: "w-3.5 h-3.5" })
									}), /* @__PURE__ */ (0, L.jsx)("button", {
										type: "button",
										onClick: () => i(`${e.title}: ${e.summary}${e.outcome ? ` Outcome: ${e.outcome}` : ""}`, "Copied project talking point."),
										title: "Copy project summary",
										className: "p-1.5 rounded text-[#8E98A8] hover:text-white hover:bg-[#262B33] cursor-pointer",
										children: /* @__PURE__ */ (0, L.jsx)(se, { className: "w-3.5 h-3.5" })
									})]
								})]
							}),
							e.summary && /* @__PURE__ */ (0, L.jsx)("p", {
								className: "text-[12px] leading-[1.55] text-[#C5CCD6]",
								children: e.summary
							}),
							e.outcome && /* @__PURE__ */ (0, L.jsxs)("p", {
								className: "text-[12px] text-[#34D399]",
								children: ["Outcome: ", e.outcome]
							}),
							/* @__PURE__ */ (0, L.jsxs)("div", {
								className: "flex items-center justify-between gap-2 text-[11.5px] text-[#7F8998]",
								children: [/* @__PURE__ */ (0, L.jsx)("span", {
									className: "truncate",
									children: e.tools.join(" · ")
								}), wt(e.url) && /* @__PURE__ */ (0, L.jsxs)("a", {
									href: e.url,
									target: "_blank",
									rel: "noopener noreferrer",
									className: "text-[#60A5FA] hover:underline inline-flex items-center gap-1 shrink-0",
									children: [/* @__PURE__ */ (0, L.jsx)("span", { children: "Link" }), /* @__PURE__ */ (0, L.jsx)(ue, { className: "w-3 h-3" })]
								})]
							})
						]
					}, e.id);
				})
			}) : /* @__PURE__ */ (0, L.jsxs)("div", {
				className: "py-6 text-[12.5px] text-[#9AA4B2]",
				children: [
					"Add projects inside ",
					/* @__PURE__ */ (0, L.jsx)("strong", {
						className: "text-[#ECEFF4]",
						children: "Main UI → Portfolio"
					}),
					" to pin live proof points here, or attach a local PDF/image showcase below."
				]
			}),
			/* @__PURE__ */ (0, L.jsx)(gn, {
				slot: "portfolio",
				onNotify: a
			})
		]
	});
}, yn = ({ sections: e, initialCode: t, onOpenFullLibrary: n, onInsertFollowUp: r }) => {
	let [i, a] = (0, x.useState)(""), [o, s] = (0, x.useState)(""), c = (0, x.useMemo)(() => {
		let t = i.trim().toLowerCase();
		return t ? e.filter((e) => `${e.title} ${e.body}`.toLowerCase().includes(t)) : e;
	}, [i, e]), l = (0, x.useMemo)(() => {
		if (o) {
			let e = c.find((e) => e.id === o);
			if (e) return e;
		}
		if (t) {
			let e = c.find((e) => e.code === t);
			if (e) return e;
		}
		return c[0] || null;
	}, [
		o,
		c,
		t
	]);
	return /* @__PURE__ */ (0, L.jsxs)("div", {
		className: "flex flex-col h-full text-[12.5px] text-[#DCE1E9]",
		children: [
			/* @__PURE__ */ (0, L.jsxs)("div", {
				className: "flex items-center gap-2 p-2.5 border-b border-[#2B3038] bg-[#181B20] shrink-0",
				children: [/* @__PURE__ */ (0, L.jsxs)("div", {
					className: "relative flex-1 min-w-0",
					children: [/* @__PURE__ */ (0, L.jsx)(Me, { className: "w-3.5 h-3.5 text-[#7F8998] absolute left-2.5 top-1/2 -translate-y-1/2" }), /* @__PURE__ */ (0, L.jsx)("input", {
						type: "text",
						value: i,
						onChange: (e) => a(e.target.value),
						placeholder: "Search guide sections…",
						className: "w-full h-7 pl-8 pr-2 rounded bg-[#22262C] border border-[#323842] text-[12px] text-[#ECEFF4] placeholder:text-[#707A89] focus-visible:outline-none focus-visible:border-[#10B981]"
					})]
				}), /* @__PURE__ */ (0, L.jsx)("button", {
					type: "button",
					onClick: n,
					className: "h-7 px-2 rounded bg-[#22262C] hover:bg-[#2B3038] border border-[#343B46] text-[11.5px] text-[#DCE1E9] whitespace-nowrap shrink-0 cursor-pointer",
					children: "Full view"
				})]
			}),
			/* @__PURE__ */ (0, L.jsx)("div", {
				className: "px-2.5 py-2 border-b border-[#2B3038] shrink-0",
				children: /* @__PURE__ */ (0, L.jsx)("select", {
					"aria-label": "Choose knowledge section",
					value: l?.id || "",
					onChange: (e) => s(e.target.value),
					className: "w-full h-8 px-2 rounded bg-[#22262C] border border-[#323842] text-[12px] text-[#ECEFF4] focus-visible:outline-none focus-visible:border-[#10B981]",
					children: c.map((e) => /* @__PURE__ */ (0, L.jsx)("option", {
						value: e.id,
						children: e.title
					}, e.id))
				})
			}),
			/* @__PURE__ */ (0, L.jsx)("div", {
				className: "flex-1 overflow-y-auto p-3.5",
				children: l ? /* @__PURE__ */ (0, L.jsxs)("div", {
					className: "space-y-2.5",
					children: [/* @__PURE__ */ (0, L.jsxs)("div", {
						className: "flex items-start justify-between gap-2",
						children: [/* @__PURE__ */ (0, L.jsxs)("div", { children: [/* @__PURE__ */ (0, L.jsx)("h4", {
							className: "text-[14px] font-semibold text-[#ECEFF4]",
							children: l.title
						}), /* @__PURE__ */ (0, L.jsxs)("div", {
							className: "text-[11px] text-[#7F8998] mt-0.5",
							children: [
								"Section ",
								l.code,
								l.isPrivate ? " · Private context" : " · Reference guidance"
							]
						})] }), !l.isPrivate && /* @__PURE__ */ (0, L.jsx)("button", {
							type: "button",
							onClick: () => r(l.body),
							className: "h-7 px-2 rounded bg-[#22262C] hover:bg-[#2B3038] border border-[#343B46] text-[11px] text-[#34D399] whitespace-nowrap shrink-0 cursor-pointer",
							children: "Use in Follow-up"
						})]
					}), /* @__PURE__ */ (0, L.jsx)("div", {
						className: "text-[12.5px] leading-[1.6] text-[#C5CCD6] whitespace-pre-wrap",
						children: l.body
					})]
				}) : /* @__PURE__ */ (0, L.jsxs)("p", {
					className: "text-[#8E98A8]",
					children: [
						"No sections match “",
						i,
						"”."
					]
				})
			})
		]
	});
}, bn = ({ session: e, onUpdateRecord: t, onSendToCanvas: n, onAddTask: r, onCopy: i }) => {
	let [a, o] = (0, x.useState)("quick"), s = e.records[a] || "", c = s.trim() ? s.trim().split(/\s+/).length : 0;
	return /* @__PURE__ */ (0, L.jsxs)("div", {
		className: "flex flex-col h-full text-[12.5px]",
		children: [
			/* @__PURE__ */ (0, L.jsxs)("div", {
				className: "flex items-center justify-between gap-2 px-2.5 py-1.5 border-b border-[#2B3038] bg-[#181B20] shrink-0",
				children: [/* @__PURE__ */ (0, L.jsxs)("div", {
					className: "flex items-center gap-1 p-0.5 rounded bg-[#141619] border border-[#2B3038]",
					children: [/* @__PURE__ */ (0, L.jsx)("button", {
						type: "button",
						onClick: () => o("quick"),
						className: `px-2 py-1 rounded text-[11.5px] cursor-pointer whitespace-nowrap ${a === "quick" ? "bg-[#252A32] text-[#ECEFF4] font-medium" : "text-[#8E98A8]"}`,
						children: "Private scratchpad"
					}), /* @__PURE__ */ (0, L.jsx)("button", {
						type: "button",
						onClick: () => o("publicPad"),
						className: `px-2 py-1 rounded text-[11.5px] cursor-pointer whitespace-nowrap ${a === "publicPad" ? "bg-[#252A32] text-[#ECEFF4] font-medium" : "text-[#8E98A8]"}`,
						children: "Employer-safe notes"
					})]
				}), /* @__PURE__ */ (0, L.jsxs)("button", {
					type: "button",
					onClick: () => i(s, `Copied ${a === "quick" ? "private" : "employer-safe"} notes.`),
					disabled: !s.trim(),
					className: "h-7 px-2 rounded text-[11px] text-[#A6AFBC] hover:text-white hover:bg-[#262B33] disabled:opacity-40 flex items-center gap-1 cursor-pointer",
					children: [/* @__PURE__ */ (0, L.jsx)(se, { className: "w-3 h-3" }), /* @__PURE__ */ (0, L.jsx)("span", { children: "Copy" })]
				})]
			}),
			/* @__PURE__ */ (0, L.jsx)("textarea", {
				value: s,
				onChange: (e) => t(a, e.target.value),
				placeholder: a === "quick" ? "Private scratchpad — excluded from employer-safe exports…" : "Clean discussion points safe to include in employer summaries…",
				className: "flex-1 w-full resize-none bg-[#141619] p-3.5 text-[13px] leading-[1.6] text-[#ECEFF4] placeholder:text-[#66707F] focus:outline-none"
			}),
			/* @__PURE__ */ (0, L.jsxs)("div", {
				className: "flex items-center justify-between gap-2 px-3 py-1.5 border-t border-[#2B3038] bg-[#181B20] text-[11px] text-[#7F8998] shrink-0",
				children: [/* @__PURE__ */ (0, L.jsxs)("span", {
					className: "iw-mono tabular-nums",
					children: [
						c,
						" words · ",
						a === "quick" ? "Private" : "Employer-safe"
					]
				}), /* @__PURE__ */ (0, L.jsxs)("div", {
					className: "flex items-center gap-1.5",
					children: [/* @__PURE__ */ (0, L.jsxs)("button", {
						type: "button",
						disabled: !s.trim(),
						onClick: () => {
							r((s.trim().split(/\r?\n/).slice(-1)[0] || s.trim()).slice(0, 180));
						},
						className: "px-2 py-0.5 rounded bg-[#22262C] hover:bg-[#2B3038] text-[#DCE1E9] disabled:opacity-40 inline-flex items-center gap-1 cursor-pointer",
						children: [/* @__PURE__ */ (0, L.jsx)(je, { className: "w-3 h-3 text-[#34D399]" }), /* @__PURE__ */ (0, L.jsx)("span", { children: "Last line → Task" })]
					}), /* @__PURE__ */ (0, L.jsx)("button", {
						type: "button",
						disabled: !s.trim(),
						onClick: () => n(s.trim().slice(0, 260), a === "quick"),
						className: "px-2 py-0.5 rounded bg-[#22262C] hover:bg-[#2B3038] text-[#DCE1E9] disabled:opacity-40 cursor-pointer",
						children: "→ Canvas"
					})]
				})]
			})
		]
	});
}, R = ({ id: e, title: t, meta: n, isPrivate: r, collapsed: i, onToggle: a, actions: o, children: s, wide: c }) => /* @__PURE__ */ (0, L.jsxs)("section", {
	className: `rounded-md bg-[#1B1E23] border border-[#2B3038] ${c ? "xl:col-span-2" : ""}`,
	children: [/* @__PURE__ */ (0, L.jsxs)("div", {
		className: "flex items-center justify-between gap-3 px-4 py-3 border-b border-[#252A32]",
		children: [/* @__PURE__ */ (0, L.jsxs)("button", {
			type: "button",
			onClick: () => a(e),
			"aria-expanded": !i,
			className: "flex items-center gap-2 text-left min-w-0 cursor-pointer group",
			children: [i ? /* @__PURE__ */ (0, L.jsx)(oe, { className: "w-4 h-4 text-[#7F8998] shrink-0 group-hover:text-white" }) : /* @__PURE__ */ (0, L.jsx)(ie, { className: "w-4 h-4 text-[#7F8998] shrink-0 group-hover:text-white" }), /* @__PURE__ */ (0, L.jsxs)("div", {
				className: "min-w-0",
				children: [/* @__PURE__ */ (0, L.jsx)("h3", {
					className: "text-[14px] font-semibold text-[#ECEFF4] truncate",
					children: t
				}), (n || r) && /* @__PURE__ */ (0, L.jsxs)("p", {
					className: "text-[11.5px] text-[#7F8998] truncate mt-0.5",
					children: [
						n,
						n && r ? " · " : "",
						r && /* @__PURE__ */ (0, L.jsx)("span", {
							className: "text-[#F598A1]",
							children: "Private · excluded from employer exports"
						})
					]
				})]
			})]
		}), o && /* @__PURE__ */ (0, L.jsx)("div", {
			className: "flex items-center gap-1.5 shrink-0",
			children: o
		})]
	}), !i && /* @__PURE__ */ (0, L.jsx)("div", {
		className: "p-4",
		children: s
	})]
}), xn = ({ session: e, snapshot: t, sections: n, checklists: r, templates: i, knowledgeTitle: a, knowledgeVersions: o, references: s, collapsedCards: c, onToggleCard: l, onUpdateSession: u, onAddStructuredItem: d, onToggleTaskDone: f, onRemoveStructuredItem: p, onSyncTaskNow: m, onImportKnowledge: h, onSaveKnowledgeSnapshot: g, onRestoreKnowledgeVersion: _, onDeleteKnowledgeVersion: v, onInsertTemplate: y, onAddReference: b, onUpdateReferenceStatus: ee, onRemoveReference: te, onCopy: ne, onExportEmployerSafe: S, onOpenWindow: re, onOpenJobSession: ie }) => {
	let ae = (0, x.useRef)(null), [oe, le] = (0, x.useState)(""), [ue, pe] = (0, x.useState)(""), [me, ge] = (0, x.useState)(!1), [_e, ve] = (0, x.useState)(!1), [ye, be] = (0, x.useState)(!0), [xe, Se] = (0, x.useState)(!1), [Ce, we] = (0, x.useState)(0), [Te, Ee] = (0, x.useState)(!1), [w, T] = (0, x.useState)(""), [Oe, ke] = (0, x.useState)(""), [Ne, Pe] = (0, x.useState)(!1), [Fe, Le] = (0, x.useState)(""), [D, O] = (0, x.useState)(""), [k, Be] = (0, x.useState)(""), [Ve, He] = (0, x.useState)(""), [Ue, A] = (0, x.useState)(""), [We, Ge] = (0, x.useState)(""), [Ke, qe] = (0, x.useState)("Pending"), [j, M] = (0, x.useState)(""), [Je, Ye] = (0, x.useState)("sections"), [Xe, Ze] = (0, x.useState)(0), [Qe, $e] = (0, x.useState)(null), [et, tt] = (0, x.useState)(""), [N, nt] = (0, x.useState)(null);
	(0, x.useEffect)(() => {
		if (!Te) return;
		let e = window.setInterval(() => we((e) => e + 1), 1e3);
		return () => window.clearInterval(e);
	}, [Te]);
	let rt = (e) => `${Math.floor(e / 60).toString().padStart(2, "0")}:${(e % 60).toString().padStart(2, "0")}`, it = e.questions.find((t) => t.id === e.selectedQuestionId) || e.questions[0], at = (0, x.useMemo)(() => qt(e), [e]), ot = (0, x.useMemo)(() => tn([
		e.jobPosting,
		e.requirementsText,
		...e.structuredItems.filter((e) => e.category === "requirement").map((e) => e.text)
	].join("\n"), t.skills), [
		e.jobPosting,
		e.requirementsText,
		e.structuredItems,
		t.skills
	]), ut = (0, x.useMemo)(() => {
		let e = j.trim().toLowerCase();
		return e ? n.filter((t) => `${t.title} ${t.body}`.toLowerCase().includes(e)) : n;
	}, [j, n]), dt = Math.max(1, Math.ceil(ut.length / 8)), ft = Math.min(Xe, dt - 1), pt = ut.slice(ft * 8, ft * 8 + 8), mt = (0, x.useMemo)(() => {
		let e = j.trim().toLowerCase();
		return e ? r.filter((t) => `${t.sectionTitle} ${t.text}`.toLowerCase().includes(e)) : r;
	}, [j, r]), ht = (0, x.useMemo)(() => {
		let e = j.trim().toLowerCase();
		return e ? i.filter((t) => `${t.label} ${t.body}`.toLowerCase().includes(e)) : i;
	}, [j, i]), gt = (e, t) => {
		u((n) => ({
			...n,
			records: {
				...n.records,
				[e]: t
			}
		}));
	}, _t = (e, t) => {
		u((n) => ({
			...n,
			questions: n.questions.map((n) => n.id === e ? {
				...n,
				answer: t
			} : n)
		}));
	}, vt = (e) => {
		u((t) => ({
			...t,
			questions: t.questions.map((t) => t.id === e ? {
				...t,
				isPrivate: !t.isPrivate
			} : t)
		}));
	}, yt = (e) => {
		e.preventDefault();
		let t = ue.trim();
		if (!t) return;
		let n = `q-custom-${Date.now().toString(36)}`;
		u((e) => ({
			...e,
			selectedQuestionId: n,
			questions: [...e.questions, {
				id: n,
				question: t,
				sourceCode: "12.02",
				hint: "Custom question added for this interview session.",
				answer: "",
				isCustom: !0,
				isPrivate: me
			}]
		})), pe(""), ge(!1), ve(!1);
	}, bt = (e) => {
		u((t) => {
			let n = t.questions.filter((t) => t.id !== e);
			return {
				...t,
				questions: n,
				selectedQuestionId: t.selectedQuestionId === e ? n[0]?.id || "" : t.selectedQuestionId
			};
		});
	}, St = (t) => e.structuredItems.filter((e) => e.category === t), Ct = (0, x.useMemo)(() => lt[e.framework].map((t) => (e.frameworkParts[`${e.framework}-${t}`] || "").trim()).filter(Boolean).join(" "), [e.framework, e.frameworkParts]), wt = async (e) => {
		let t = e.target.files?.[0];
		if (e.target.value = "", !t) return;
		let n = await t.text();
		h(t.name, n);
	}, Tt = (e) => {
		e.preventDefault(), Fe.trim() && (b({
			name: Fe.trim(),
			role: D.trim(),
			company: k.trim(),
			relationship: Ve.trim(),
			contact: Ue.trim(),
			scope: We.trim(),
			consentStatus: Ke,
			notes: ""
		}), Le(""), O(""), Be(""), He(""), A(""), Ge(""), qe("Pending"), Pe(!1));
	};
	if (e.tab === "Overview") {
		let n = St("requirement"), r = St("gap"), i = St("opportunity"), a = St("concern");
		return /* @__PURE__ */ (0, L.jsxs)("div", {
			className: "grid grid-cols-1 xl:grid-cols-2 gap-4",
			children: [
				/* @__PURE__ */ (0, L.jsx)(R, {
					id: "ov-prep",
					title: "Preparation checklist",
					meta: `${at.prepDone} of ${at.prepTotal} completed`,
					collapsed: !!c["ov-prep"],
					onToggle: l,
					children: /* @__PURE__ */ (0, L.jsx)("div", {
						className: "divide-y divide-[#252A32]",
						children: ct.map((t, n) => {
							let r = !!e.checks[`p${n}`];
							return /* @__PURE__ */ (0, L.jsxs)("label", {
								className: "flex items-center gap-3 py-2 text-[13px] cursor-pointer hover:text-white transition-colors",
								children: [/* @__PURE__ */ (0, L.jsx)("input", {
									type: "checkbox",
									checked: r,
									onChange: (e) => u((t) => ({
										...t,
										checks: {
											...t.checks,
											[`p${n}`]: e.target.checked
										}
									})),
									className: "w-4 h-4 rounded accent-[#10B981] cursor-pointer"
								}), /* @__PURE__ */ (0, L.jsx)("span", {
									className: r ? "line-through text-[#7F8998]" : "text-[#DCE1E9]",
									children: t
								})]
							}, t);
						})
					})
				}),
				/* @__PURE__ */ (0, L.jsx)(R, {
					id: "ov-skills",
					title: "Requirements & Skills Graph overlap",
					meta: `${ot.matched.length} matched · ${ot.gaps.length} potential gaps`,
					collapsed: !!c["ov-skills"],
					onToggle: l,
					actions: /* @__PURE__ */ (0, L.jsx)("button", {
						type: "button",
						onClick: () => re("resume"),
						className: "h-7 px-2.5 rounded bg-[#22262C] hover:bg-[#2B3038] border border-[#343B46] text-[11.5px] text-[#DCE1E9] cursor-pointer whitespace-nowrap",
						children: "Open Resume"
					}),
					children: /* @__PURE__ */ (0, L.jsxs)("div", {
						className: "space-y-3 text-[12.5px]",
						children: [
							/* @__PURE__ */ (0, L.jsxs)("div", { children: [/* @__PURE__ */ (0, L.jsx)("div", {
								className: "text-[12px] font-medium text-[#34D399]",
								children: "Matched tracked skills"
							}), /* @__PURE__ */ (0, L.jsx)("p", {
								className: "text-[#C5CCD6] mt-1 leading-[1.55]",
								children: ot.matched.length > 0 ? ot.matched.join(" · ") : "Paste a job description in Target Settings or add requirements below to compute matches against your Skills Graph."
							})] }),
							/* @__PURE__ */ (0, L.jsxs)("div", {
								className: "pt-2.5 border-t border-[#252A32]",
								children: [/* @__PURE__ */ (0, L.jsx)("div", {
									className: "text-[12px] font-medium text-[#F59E0B]",
									children: "Keywords to verify or ramp"
								}), /* @__PURE__ */ (0, L.jsx)("p", {
									className: "text-[#C5CCD6] mt-1 leading-[1.55]",
									children: ot.gaps.length > 0 ? ot.gaps.join(" · ") : "No unmatched keywords flagged yet."
								})]
							}),
							/* @__PURE__ */ (0, L.jsxs)("div", {
								className: "pt-2.5 border-t border-[#252A32]",
								children: [/* @__PURE__ */ (0, L.jsxs)("form", {
									onSubmit: (e) => {
										e.preventDefault(), oe.trim() && (d("requirement", oe.trim()), le(""));
									},
									className: "flex gap-2",
									children: [/* @__PURE__ */ (0, L.jsx)("input", {
										type: "text",
										value: oe,
										onChange: (e) => le(e.target.value),
										placeholder: "Capture a key role requirement…",
										className: "flex-1 min-w-0 h-8 px-2.5 rounded bg-[#141619] border border-[#2F3540] text-[12.5px] text-[#ECEFF4] placeholder:text-[#66707F] focus-visible:outline-none focus-visible:border-[#10B981]"
									}), /* @__PURE__ */ (0, L.jsx)("button", {
										type: "submit",
										className: "h-8 px-3 rounded bg-[#22262C] hover:bg-[#2B3038] border border-[#343B46] text-[12px] text-[#ECEFF4] cursor-pointer whitespace-nowrap",
										children: "Add"
									})]
								}), n.length > 0 && /* @__PURE__ */ (0, L.jsx)("ul", {
									className: "mt-2.5 divide-y divide-[#252A32]",
									children: n.map((e) => /* @__PURE__ */ (0, L.jsxs)("li", {
										className: "flex items-start justify-between gap-2 py-1.5 text-[12.5px] text-[#DCE1E9]",
										children: [/* @__PURE__ */ (0, L.jsx)("span", { children: e.text }), /* @__PURE__ */ (0, L.jsx)("button", {
											type: "button",
											onClick: () => p(e.id),
											"aria-label": "Remove requirement",
											className: "text-[#7F8998] hover:text-[#F598A1] p-0.5 cursor-pointer shrink-0",
											children: /* @__PURE__ */ (0, L.jsx)(ze, { className: "w-3.5 h-3.5" })
										})]
									}, e.id))
								})]
							})
						]
					})
				}),
				/* @__PURE__ */ (0, L.jsx)(R, {
					id: "ov-notes",
					title: "Role notes & priorities",
					meta: "Synced to this interview session",
					collapsed: !!c["ov-notes"],
					onToggle: l,
					actions: /* @__PURE__ */ (0, L.jsx)("button", {
						type: "button",
						onClick: () => re("canvas"),
						className: "h-7 px-2.5 rounded bg-[#22262C] hover:bg-[#2B3038] border border-[#343B46] text-[11.5px] text-[#34D399] cursor-pointer whitespace-nowrap",
						children: "Open Canvas"
					}),
					children: /* @__PURE__ */ (0, L.jsx)("textarea", {
						value: e.requirementsText,
						onChange: (e) => u((t) => ({
							...t,
							requirementsText: e.target.value
						})),
						placeholder: "Summarize must-have skills, team scope, software stack, and key points to verify during the interview…",
						className: "w-full min-h-[140px] rounded bg-[#141619] border border-[#2F3540] p-3 text-[13px] leading-[1.6] text-[#ECEFF4] placeholder:text-[#66707F] focus-visible:outline-none focus-visible:border-[#10B981]"
					})
				}),
				/* @__PURE__ */ (0, L.jsx)(R, {
					id: "ov-signals",
					title: "Captured signals & open items",
					meta: `${i.length} opportunities · ${r.length} gaps · ${a.length} concerns`,
					collapsed: !!c["ov-signals"],
					onToggle: l,
					children: i.length + r.length + a.length === 0 ? /* @__PURE__ */ (0, L.jsxs)("p", {
						className: "text-[12.5px] text-[#8E98A8] leading-[1.6]",
						children: [
							"Convert sticky notes on the visual Canvas or run",
							" ",
							/* @__PURE__ */ (0, L.jsx)("strong", {
								className: "text-[#DCE1E9]",
								children: "Identify qualification gaps"
							}),
							" in the right Action Desk to collect structured opportunities, gaps, and private concerns here."
						]
					}) : /* @__PURE__ */ (0, L.jsx)("div", {
						className: "divide-y divide-[#252A32]",
						children: [
							...i,
							...r,
							...a
						].map((e) => /* @__PURE__ */ (0, L.jsxs)("div", {
							className: "py-2 flex items-start justify-between gap-2 text-[12.5px]",
							children: [/* @__PURE__ */ (0, L.jsxs)("div", {
								className: "min-w-0",
								children: [/* @__PURE__ */ (0, L.jsx)("div", {
									className: `text-[11px] font-medium ${e.category === "opportunity" ? "text-[#34D399]" : e.category === "gap" ? "text-[#F59E0B]" : "text-[#F598A1]"}`,
									children: e.category === "opportunity" ? "Opportunity" : e.category === "gap" ? "Qualification gap · Private" : "Concern · Private"
								}), /* @__PURE__ */ (0, L.jsx)("p", {
									className: "text-[#DCE1E9] mt-0.5",
									children: e.text
								})]
							}), /* @__PURE__ */ (0, L.jsx)("button", {
								type: "button",
								onClick: () => p(e.id),
								"aria-label": "Remove item",
								className: "text-[#7F8998] hover:text-[#F598A1] p-0.5 cursor-pointer shrink-0",
								children: /* @__PURE__ */ (0, L.jsx)(ze, { className: "w-3.5 h-3.5" })
							})]
						}, e.id))
					})
				}),
				t.opportunities.length > 0 && /* @__PURE__ */ (0, L.jsx)(R, {
					id: "ov-linked-opps",
					title: "Start or switch from Career Engine applications",
					meta: `${t.opportunities.length} tracked records`,
					collapsed: !!c["ov-linked-opps"],
					onToggle: l,
					wide: !0,
					children: /* @__PURE__ */ (0, L.jsx)("div", {
						className: "divide-y divide-[#252A32]",
						children: t.opportunities.slice(0, 6).map((e) => /* @__PURE__ */ (0, L.jsxs)("div", {
							className: "py-2.5 flex items-center justify-between gap-3",
							children: [/* @__PURE__ */ (0, L.jsxs)("div", {
								className: "min-w-0",
								children: [/* @__PURE__ */ (0, L.jsxs)("div", {
									className: "text-[13px] font-medium text-[#ECEFF4] truncate",
									children: [
										e.position,
										" — ",
										e.company
									]
								}), /* @__PURE__ */ (0, L.jsxs)("div", {
									className: "text-[11.5px] text-[#7F8998] truncate",
									children: [
										e.kind === "application" ? "Application" : "Opportunity",
										" · ",
										e.status,
										e.location ? ` · ${e.location}` : ""
									]
								})]
							}), /* @__PURE__ */ (0, L.jsx)("button", {
								type: "button",
								onClick: () => ie(e),
								className: "h-7 px-2.5 rounded bg-[#22262C] hover:bg-[#2B3038] border border-[#343B46] text-[11.5px] text-[#34D399] whitespace-nowrap shrink-0 cursor-pointer",
								children: "Prep interview"
							})]
						}, `${e.kind}-${e.id}`))
					})
				})
			]
		});
	}
	if (e.tab === "Question & answer bank" || e.tab === "Practice") {
		let t = e.tab === "Practice", r = e.questions.findIndex((e) => e.id === it.id), i = xt(n, it.sourceCode);
		return /* @__PURE__ */ (0, L.jsxs)("div", {
			className: "grid grid-cols-1 gap-4",
			children: [
				/* @__PURE__ */ (0, L.jsx)(R, {
					id: t ? "pr-active" : "qa-active",
					title: it.question,
					meta: `Question ${r + 1} of ${e.questions.length} · MD ${it.sourceCode}`,
					isPrivate: it.isPrivate,
					collapsed: !!c[t ? "pr-active" : "qa-active"],
					onToggle: l,
					actions: /* @__PURE__ */ (0, L.jsx)("div", {
						className: "flex items-center gap-1.5",
						children: t ? /* @__PURE__ */ (0, L.jsxs)(L.Fragment, { children: [
							/* @__PURE__ */ (0, L.jsx)("span", {
								className: "text-[12.5px] font-medium text-[#34D399] iw-mono tabular-nums px-1.5",
								children: rt(Ce)
							}),
							/* @__PURE__ */ (0, L.jsxs)("button", {
								type: "button",
								onClick: () => Ee((e) => !e),
								className: "h-7 px-2.5 rounded bg-[#2563EB] hover:bg-[#3B82F6] text-[11.5px] font-medium text-white flex items-center gap-1 cursor-pointer whitespace-nowrap",
								children: [Te ? /* @__PURE__ */ (0, L.jsx)(De, { className: "w-3 h-3" }) : /* @__PURE__ */ (0, L.jsx)(Ae, { className: "w-3 h-3" }), /* @__PURE__ */ (0, L.jsx)("span", { children: Te ? "Pause" : "Start" })]
							}),
							/* @__PURE__ */ (0, L.jsx)("button", {
								type: "button",
								onClick: () => {
									Ee(!1), we(0);
								},
								"aria-label": "Reset timer",
								className: "h-7 w-7 rounded bg-[#22262C] hover:bg-[#2B3038] border border-[#343B46] text-[#A6AFBC] flex items-center justify-center cursor-pointer",
								children: /* @__PURE__ */ (0, L.jsx)(E, { className: "w-3.5 h-3.5" })
							})
						] }) : /* @__PURE__ */ (0, L.jsxs)(L.Fragment, { children: [/* @__PURE__ */ (0, L.jsx)("button", {
							type: "button",
							onClick: () => vt(it.id),
							className: "h-7 px-2 rounded bg-[#22262C] hover:bg-[#2B3038] border border-[#343B46] text-[11.5px] text-[#A6AFBC] hover:text-white cursor-pointer whitespace-nowrap",
							children: it.isPrivate ? "Mark shareable" : "Mark private"
						}), /* @__PURE__ */ (0, L.jsxs)("button", {
							type: "button",
							disabled: !it.answer.trim(),
							onClick: () => ne(it.answer, "Copied talking points."),
							className: "h-7 px-2.5 rounded bg-[#22262C] hover:bg-[#2B3038] border border-[#343B46] text-[11.5px] text-[#ECEFF4] disabled:opacity-40 flex items-center gap-1 cursor-pointer whitespace-nowrap",
							children: [/* @__PURE__ */ (0, L.jsx)(se, { className: "w-3 h-3" }), /* @__PURE__ */ (0, L.jsx)("span", { children: "Copy" })]
						})] })
					}),
					children: /* @__PURE__ */ (0, L.jsxs)("div", {
						className: "space-y-3",
						children: [
							t && /* @__PURE__ */ (0, L.jsxs)("div", {
								className: "flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#252A32]",
								children: [/* @__PURE__ */ (0, L.jsxs)("div", {
									className: "flex items-center gap-2",
									children: [/* @__PURE__ */ (0, L.jsxs)("button", {
										type: "button",
										onClick: () => be((e) => !e),
										className: "h-7 px-2.5 rounded bg-[#22262C] hover:bg-[#2B3038] border border-[#343B46] text-[11.5px] text-[#DCE1E9] flex items-center gap-1 cursor-pointer",
										children: [ye ? /* @__PURE__ */ (0, L.jsx)(fe, { className: "w-3.5 h-3.5" }) : /* @__PURE__ */ (0, L.jsx)(de, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, L.jsx)("span", { children: ye ? "Show hint" : "Hide hint" })]
									}), /* @__PURE__ */ (0, L.jsx)("button", {
										type: "button",
										onClick: () => Se((e) => !e),
										className: "h-7 px-2.5 rounded bg-[#22262C] hover:bg-[#2B3038] border border-[#343B46] text-[11.5px] text-[#DCE1E9] cursor-pointer",
										children: xe ? "Hide talking points" : "Reveal talking points"
									})]
								}), /* @__PURE__ */ (0, L.jsxs)("div", {
									className: "flex items-center gap-1.5",
									children: [/* @__PURE__ */ (0, L.jsx)("button", {
										type: "button",
										onClick: () => {
											let t = (r - 1 + e.questions.length) % e.questions.length;
											u((e) => ({
												...e,
												selectedQuestionId: e.questions[t].id
											})), we(0), Ee(!1);
										},
										className: "h-7 px-2.5 rounded bg-[#22262C] hover:bg-[#2B3038] border border-[#343B46] text-[11.5px] text-[#DCE1E9] cursor-pointer",
										children: "Previous"
									}), /* @__PURE__ */ (0, L.jsx)("button", {
										type: "button",
										onClick: () => {
											let t = (r + 1) % e.questions.length;
											u((e) => ({
												...e,
												selectedQuestionId: e.questions[t].id
											})), we(0), Ee(!1);
										},
										className: "h-7 px-2.5 rounded bg-[#22262C] hover:bg-[#2B3038] border border-[#343B46] text-[11.5px] text-[#DCE1E9] cursor-pointer",
										children: "Next question"
									})]
								})]
							}),
							(!t || !ye) && /* @__PURE__ */ (0, L.jsx)("p", {
								className: "text-[12.5px] text-[#9AA4B2] leading-[1.55] max-w-[70ch]",
								children: it.hint
							}),
							!t || xe ? /* @__PURE__ */ (0, L.jsxs)("div", { children: [/* @__PURE__ */ (0, L.jsx)("label", {
								className: "block text-[12px] font-medium text-[#C5CCD6] mb-1.5",
								children: "Your approved talking points"
							}), /* @__PURE__ */ (0, L.jsx)("textarea", {
								value: it.answer,
								onChange: (e) => _t(it.id, e.target.value),
								placeholder: "Write concise, truthful talking points anchored in your verified experience…",
								className: "w-full min-h-[156px] rounded bg-[#141619] border border-[#2F3540] p-3 text-[13.5px] leading-[1.6] text-[#ECEFF4] placeholder:text-[#66707F] focus-visible:outline-none focus-visible:border-[#10B981]"
							})] }) : /* @__PURE__ */ (0, L.jsxs)("div", {
								className: "rounded bg-[#141619] border border-[#2B3038] p-4 text-[12.5px] text-[#8E98A8]",
								children: [
									"Talking points hidden for rehearsal. Deliver your answer aloud aiming for 60–90 seconds, then click ",
									/* @__PURE__ */ (0, L.jsx)("strong", {
										className: "text-[#ECEFF4]",
										children: "Reveal talking points"
									}),
									" ",
									"to check what you covered."
								]
							}),
							i && !t && /* @__PURE__ */ (0, L.jsxs)("div", {
								className: "pt-2.5 border-t border-[#252A32] flex items-center justify-between gap-2 text-[12px]",
								children: [/* @__PURE__ */ (0, L.jsxs)("span", {
									className: "text-[#8E98A8] truncate",
									children: ["Cited guide section: ", /* @__PURE__ */ (0, L.jsx)("span", {
										className: "text-[#DCE1E9]",
										children: i.title
									})]
								}), /* @__PURE__ */ (0, L.jsx)("button", {
									type: "button",
									onClick: () => $e(i),
									className: "text-[#34D399] hover:underline whitespace-nowrap shrink-0 cursor-pointer",
									children: "Read section"
								})]
							})
						]
					})
				}),
				t ? /* @__PURE__ */ (0, L.jsx)(R, {
					id: "pr-review",
					title: "Practice self-review",
					meta: "Pacing, clarity, and phrasing improvements",
					isPrivate: !0,
					collapsed: !!c["pr-review"],
					onToggle: l,
					children: /* @__PURE__ */ (0, L.jsx)("textarea", {
						value: e.records.practice,
						onChange: (e) => gt("practice", e.target.value),
						placeholder: "Note what felt clear, where you hesitated, or which example needs sharper detail…",
						className: "w-full min-h-[130px] rounded bg-[#141619] border border-[#2F3540] p-3 text-[13px] leading-[1.6] text-[#ECEFF4] placeholder:text-[#66707F] focus-visible:outline-none focus-visible:border-[#10B981]"
					})
				}) : /* @__PURE__ */ (0, L.jsxs)(R, {
					id: "qa-list",
					title: "Question library",
					meta: `${at.answeredCount} of ${at.questionTotal} prepared`,
					collapsed: !!c["qa-list"],
					onToggle: l,
					actions: /* @__PURE__ */ (0, L.jsxs)("button", {
						type: "button",
						onClick: () => ve((e) => !e),
						className: "h-7 px-2.5 rounded bg-[#22262C] hover:bg-[#2B3038] border border-[#343B46] text-[11.5px] text-[#ECEFF4] flex items-center gap-1 cursor-pointer whitespace-nowrap",
						children: [/* @__PURE__ */ (0, L.jsx)(je, { className: "w-3.5 h-3.5 text-[#34D399]" }), /* @__PURE__ */ (0, L.jsx)("span", { children: "Add question" })]
					}),
					children: [_e && /* @__PURE__ */ (0, L.jsxs)("form", {
						onSubmit: yt,
						className: "mb-3 pb-3 border-b border-[#252A32] space-y-2",
						children: [/* @__PURE__ */ (0, L.jsx)("input", {
							type: "text",
							value: ue,
							onChange: (e) => pe(e.target.value),
							placeholder: "Enter custom or technical interview question…",
							className: "w-full h-8 px-2.5 rounded bg-[#141619] border border-[#2F3540] text-[12.5px] text-[#ECEFF4] placeholder:text-[#66707F] focus-visible:outline-none focus-visible:border-[#10B981]"
						}), /* @__PURE__ */ (0, L.jsxs)("div", {
							className: "flex items-center justify-between gap-2",
							children: [/* @__PURE__ */ (0, L.jsxs)("label", {
								className: "flex items-center gap-2 text-[12px] text-[#9AA4B2] cursor-pointer",
								children: [/* @__PURE__ */ (0, L.jsx)("input", {
									type: "checkbox",
									checked: me,
									onChange: (e) => ge(e.target.checked),
									className: "accent-[#10B981]"
								}), /* @__PURE__ */ (0, L.jsx)("span", { children: "Private (exclude from employer exports)" })]
							}), /* @__PURE__ */ (0, L.jsxs)("div", {
								className: "flex items-center gap-1.5",
								children: [/* @__PURE__ */ (0, L.jsx)("button", {
									type: "button",
									onClick: () => ve(!1),
									className: "h-7 px-2.5 text-[12px] text-[#9AA4B2] hover:text-white cursor-pointer",
									children: "Cancel"
								}), /* @__PURE__ */ (0, L.jsx)("button", {
									type: "submit",
									className: "h-7 px-3 rounded bg-[#2563EB] hover:bg-[#3B82F6] text-[12px] font-medium text-white cursor-pointer",
									children: "Save question"
								})]
							})]
						})]
					}), /* @__PURE__ */ (0, L.jsx)("div", {
						className: "divide-y divide-[#252A32]",
						children: e.questions.map((e) => {
							let t = e.id === it.id, n = e.answer.trim().length > 0;
							return /* @__PURE__ */ (0, L.jsxs)("div", {
								className: `flex items-center justify-between gap-3 py-2.5 px-2.5 -mx-2.5 rounded transition-colors ${t ? "bg-[#22262C]" : "hover:bg-[#1F2329]"}`,
								children: [/* @__PURE__ */ (0, L.jsxs)("button", {
									type: "button",
									onClick: () => u((t) => ({
										...t,
										selectedQuestionId: e.id
									})),
									className: "flex-1 min-w-0 text-left cursor-pointer",
									children: [/* @__PURE__ */ (0, L.jsx)("div", {
										className: "text-[13px] font-medium text-[#ECEFF4]",
										children: e.question
									}), /* @__PURE__ */ (0, L.jsxs)("div", {
										className: "text-[11.5px] text-[#7F8998] mt-0.5 iw-mono tabular-nums",
										children: [
											/* @__PURE__ */ (0, L.jsx)("span", {
												className: n ? "text-[#34D399]" : "",
												children: n ? "Prepared" : "Needs draft"
											}),
											" · ",
											"MD ",
											e.sourceCode,
											e.isPrivate ? " · Private" : "",
											e.isCustom ? " · Custom" : ""
										]
									})]
								}), e.isCustom && /* @__PURE__ */ (0, L.jsx)("button", {
									type: "button",
									onClick: () => bt(e.id),
									"aria-label": "Delete custom question",
									className: "p-1 text-[#7F8998] hover:text-[#F598A1] cursor-pointer shrink-0",
									children: /* @__PURE__ */ (0, L.jsx)(Ie, { className: "w-3.5 h-3.5" })
								})]
							}, e.id);
						})
					})]
				}),
				Qe && /* @__PURE__ */ (0, L.jsx)(Sn, {
					section: Qe,
					onClose: () => $e(null)
				})
			]
		});
	}
	if (e.tab === "Employment history") {
		let t = xt(n, "13.05");
		return /* @__PURE__ */ (0, L.jsxs)("div", {
			className: "grid grid-cols-1 gap-4",
			children: [
				/* @__PURE__ */ (0, L.jsx)(R, {
					id: "eh-records",
					title: "Employment records: dates, duties, and achievements",
					meta: "Keep dates exact and aligned with your resume",
					isPrivate: !0,
					collapsed: !!c["eh-records"],
					onToggle: l,
					actions: t && /* @__PURE__ */ (0, L.jsx)("button", {
						type: "button",
						onClick: () => $e(t),
						className: "h-7 px-2.5 rounded bg-[#22262C] hover:bg-[#2B3038] border border-[#343B46] text-[11.5px] text-[#34D399] cursor-pointer whitespace-nowrap",
						children: "Read MD 13.05"
					}),
					children: /* @__PURE__ */ (0, L.jsx)("textarea", {
						value: e.records.history,
						onChange: (e) => gt("history", e.target.value),
						placeholder: "Enter verified employment dates, exact job titles, key deliverables, and factual achievements…",
						className: "w-full min-h-[130px] rounded bg-[#141619] border border-[#2F3540] p-3 text-[13px] leading-[1.6] text-[#ECEFF4] placeholder:text-[#66707F] focus-visible:outline-none focus-visible:border-[#10B981]"
					})
				}),
				/* @__PURE__ */ (0, L.jsx)(R, {
					id: "eh-departure",
					title: "Departure explanations & lessons learned",
					meta: "Factual, neutral, and accountable",
					isPrivate: !0,
					collapsed: !!c["eh-departure"],
					onToggle: l,
					children: /* @__PURE__ */ (0, L.jsx)("textarea", {
						value: e.records.departure,
						onChange: (e) => gt("departure", e.target.value),
						placeholder: "Draft concise 2–3 sentence neutral explanations focused on facts, ownership, and concrete improvements…",
						className: "w-full min-h-[120px] rounded bg-[#141619] border border-[#2F3540] p-3 text-[13px] leading-[1.6] text-[#ECEFF4] placeholder:text-[#66707F] focus-visible:outline-none focus-visible:border-[#10B981]"
					})
				}),
				/* @__PURE__ */ (0, L.jsx)(R, {
					id: "eh-risks",
					title: "Unverified concerns & verification plan",
					meta: "Distinguish verified facts from assumptions",
					isPrivate: !0,
					collapsed: !!c["eh-risks"],
					onToggle: l,
					children: /* @__PURE__ */ (0, L.jsx)("textarea", {
						value: e.records.risks,
						onChange: (e) => gt("risks", e.target.value),
						placeholder: "List items to confirm (HR verification scope, rehire eligibility, exact end dates) separately from confirmed facts…",
						className: "w-full min-h-[120px] rounded bg-[#141619] border border-[#2F3540] p-3 text-[13px] leading-[1.6] text-[#ECEFF4] placeholder:text-[#66707F] focus-visible:outline-none focus-visible:border-[#10B981]"
					})
				}),
				Qe && /* @__PURE__ */ (0, L.jsx)(Sn, {
					section: Qe,
					onClose: () => $e(null)
				})
			]
		});
	}
	if (e.tab === "References") return /* @__PURE__ */ (0, L.jsxs)("div", {
		className: "grid grid-cols-1 gap-4",
		children: [/* @__PURE__ */ (0, L.jsxs)(R, {
			id: "ref-directory",
			title: "Approved professional references",
			meta: `${s.length} saved across sessions`,
			collapsed: !!c["ref-directory"],
			onToggle: l,
			actions: /* @__PURE__ */ (0, L.jsxs)("button", {
				type: "button",
				onClick: () => Pe((e) => !e),
				className: "h-7 px-2.5 rounded bg-[#2563EB] hover:bg-[#3B82F6] text-[11.5px] font-medium text-white flex items-center gap-1 cursor-pointer whitespace-nowrap",
				children: [/* @__PURE__ */ (0, L.jsx)(je, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, L.jsx)("span", { children: "Add reference" })]
			}),
			children: [Ne && /* @__PURE__ */ (0, L.jsxs)("form", {
				onSubmit: Tt,
				className: "mb-4 pb-4 border-b border-[#252A32] grid grid-cols-1 md:grid-cols-2 gap-2.5",
				children: [
					/* @__PURE__ */ (0, L.jsx)("input", {
						required: !0,
						value: Fe,
						onChange: (e) => Le(e.target.value),
						placeholder: "Full name *",
						className: "h-8 px-2.5 rounded bg-[#141619] border border-[#2F3540] text-[12.5px] text-[#ECEFF4]"
					}),
					/* @__PURE__ */ (0, L.jsx)("input", {
						value: D,
						onChange: (e) => O(e.target.value),
						placeholder: "Role / title",
						className: "h-8 px-2.5 rounded bg-[#141619] border border-[#2F3540] text-[12.5px] text-[#ECEFF4]"
					}),
					/* @__PURE__ */ (0, L.jsx)("input", {
						value: k,
						onChange: (e) => Be(e.target.value),
						placeholder: "Organization",
						className: "h-8 px-2.5 rounded bg-[#141619] border border-[#2F3540] text-[12.5px] text-[#ECEFF4]"
					}),
					/* @__PURE__ */ (0, L.jsx)("input", {
						value: Ve,
						onChange: (e) => He(e.target.value),
						placeholder: "Relationship (e.g., Senior Engineer, Lead)",
						className: "h-8 px-2.5 rounded bg-[#141619] border border-[#2F3540] text-[12.5px] text-[#ECEFF4]"
					}),
					/* @__PURE__ */ (0, L.jsx)("input", {
						value: Ue,
						onChange: (e) => A(e.target.value),
						placeholder: "Email or phone (optional)",
						className: "h-8 px-2.5 rounded bg-[#141619] border border-[#2F3540] text-[12.5px] text-[#ECEFF4]"
					}),
					/* @__PURE__ */ (0, L.jsxs)("select", {
						value: Ke,
						onChange: (e) => qe(e.target.value),
						className: "h-8 px-2.5 rounded bg-[#141619] border border-[#2F3540] text-[12.5px] text-[#ECEFF4]",
						children: [
							/* @__PURE__ */ (0, L.jsx)("option", {
								value: "Confirmed",
								children: "Confirmed permission"
							}),
							/* @__PURE__ */ (0, L.jsx)("option", {
								value: "Pending",
								children: "Permission pending"
							}),
							/* @__PURE__ */ (0, L.jsx)("option", {
								value: "HR Verification Only",
								children: "HR verification only"
							})
						]
					}),
					/* @__PURE__ */ (0, L.jsx)("input", {
						value: We,
						onChange: (e) => Ge(e.target.value),
						placeholder: "What work they can speak to accurately",
						className: "md:col-span-2 h-8 px-2.5 rounded bg-[#141619] border border-[#2F3540] text-[12.5px] text-[#ECEFF4]"
					}),
					/* @__PURE__ */ (0, L.jsxs)("div", {
						className: "md:col-span-2 flex justify-end gap-2",
						children: [/* @__PURE__ */ (0, L.jsx)("button", {
							type: "button",
							onClick: () => Pe(!1),
							className: "h-7 px-3 text-[12px] text-[#9AA4B2] hover:text-white cursor-pointer",
							children: "Cancel"
						}), /* @__PURE__ */ (0, L.jsx)("button", {
							type: "submit",
							className: "h-7 px-3 rounded bg-[#2563EB] hover:bg-[#3B82F6] text-[12px] font-medium text-white cursor-pointer",
							children: "Save reference"
						})]
					})
				]
			}), s.length > 0 ? /* @__PURE__ */ (0, L.jsx)("div", {
				className: "divide-y divide-[#252A32]",
				children: s.map((e) => /* @__PURE__ */ (0, L.jsxs)("div", {
					className: "py-3 flex items-start justify-between gap-3",
					children: [/* @__PURE__ */ (0, L.jsxs)("div", {
						className: "min-w-0 space-y-0.5",
						children: [
							/* @__PURE__ */ (0, L.jsxs)("div", {
								className: "text-[13.5px] font-semibold text-[#ECEFF4]",
								children: [e.name, e.role ? ` — ${e.role}` : ""]
							}),
							/* @__PURE__ */ (0, L.jsx)("div", {
								className: "text-[12px] text-[#8E98A8]",
								children: [
									e.company,
									e.relationship,
									e.contact
								].filter(Boolean).join(" · ")
							}),
							e.scope && /* @__PURE__ */ (0, L.jsx)("p", {
								className: "text-[12px] text-[#C5CCD6] pt-0.5",
								children: e.scope
							})
						]
					}), /* @__PURE__ */ (0, L.jsxs)("div", {
						className: "flex items-center gap-2 shrink-0",
						children: [/* @__PURE__ */ (0, L.jsxs)("select", {
							"aria-label": `Consent status for ${e.name}`,
							value: e.consentStatus,
							onChange: (t) => ee(e.id, t.target.value),
							className: "h-7 px-2 rounded bg-[#22262C] border border-[#323842] text-[11.5px] text-[#ECEFF4]",
							children: [
								/* @__PURE__ */ (0, L.jsx)("option", {
									value: "Confirmed",
									children: "Confirmed"
								}),
								/* @__PURE__ */ (0, L.jsx)("option", {
									value: "Pending",
									children: "Pending"
								}),
								/* @__PURE__ */ (0, L.jsx)("option", {
									value: "HR Verification Only",
									children: "HR only"
								})
							]
						}), /* @__PURE__ */ (0, L.jsx)("button", {
							type: "button",
							onClick: () => te(e.id),
							"aria-label": `Remove ${e.name}`,
							className: "p-1 text-[#7F8998] hover:text-[#F598A1] cursor-pointer",
							children: /* @__PURE__ */ (0, L.jsx)(Ie, { className: "w-3.5 h-3.5" })
						})]
					})]
				}, e.id))
			}) : /* @__PURE__ */ (0, L.jsx)("p", {
				className: "text-[12.5px] text-[#8E98A8]",
				children: "No structured references added yet. Track contacts, consent status, and verified project scope above."
			})]
		}), /* @__PURE__ */ (0, L.jsx)(R, {
			id: "ref-verification",
			title: "HR verification policies & wording",
			meta: "Session notes",
			isPrivate: !0,
			collapsed: !!c["ref-verification"],
			onToggle: l,
			children: /* @__PURE__ */ (0, L.jsx)("textarea", {
				value: e.records.verification,
				onChange: (e) => gt("verification", e.target.value),
				placeholder: "Record HR verification phone/portal details, supervisor-contact phrasing, and consent notes…",
				className: "w-full min-h-[120px] rounded bg-[#141619] border border-[#2F3540] p-3 text-[13px] leading-[1.6] text-[#ECEFF4] placeholder:text-[#66707F] focus-visible:outline-none focus-visible:border-[#10B981]"
			})
		})]
	});
	if (e.tab === "Communication") {
		let t = Object.keys(lt), n = lt[e.framework];
		return /* @__PURE__ */ (0, L.jsx)("div", {
			className: "grid grid-cols-1 gap-4",
			children: /* @__PURE__ */ (0, L.jsxs)(R, {
				id: "com-builder",
				title: "Structured response builder",
				meta: `${e.framework} framework · ${n.length} steps`,
				collapsed: !!c["com-builder"],
				onToggle: l,
				actions: /* @__PURE__ */ (0, L.jsxs)("button", {
					type: "button",
					disabled: !Ct,
					onClick: () => ne(Ct, `Copied ${e.framework} response.`),
					className: "h-7 px-2.5 rounded bg-[#22262C] hover:bg-[#2B3038] border border-[#343B46] text-[11.5px] text-[#ECEFF4] disabled:opacity-40 flex items-center gap-1 cursor-pointer whitespace-nowrap",
					children: [/* @__PURE__ */ (0, L.jsx)(se, { className: "w-3 h-3" }), /* @__PURE__ */ (0, L.jsx)("span", { children: "Copy assembled" })]
				}),
				children: [
					/* @__PURE__ */ (0, L.jsx)("div", {
						className: "flex flex-wrap gap-1 p-1 rounded bg-[#141619] border border-[#2B3038] mb-4",
						children: t.map((t) => /* @__PURE__ */ (0, L.jsx)("button", {
							type: "button",
							onClick: () => u((e) => ({
								...e,
								framework: t
							})),
							className: `px-2.5 py-1 rounded text-[12px] whitespace-nowrap shrink-0 cursor-pointer transition-colors ${e.framework === t ? "bg-[#252A32] text-[#34D399] font-medium" : "text-[#9AA4B2] hover:text-white"}`,
							children: t
						}, t))
					}),
					/* @__PURE__ */ (0, L.jsx)("div", {
						className: "space-y-3",
						children: n.map((t) => {
							let n = `${e.framework}-${t}`;
							return /* @__PURE__ */ (0, L.jsxs)("div", { children: [/* @__PURE__ */ (0, L.jsx)("label", {
								className: "block text-[12px] font-medium text-[#C5CCD6] mb-1",
								children: t
							}), /* @__PURE__ */ (0, L.jsx)("textarea", {
								value: e.frameworkParts[n] || "",
								onChange: (e) => u((t) => ({
									...t,
									frameworkParts: {
										...t.frameworkParts,
										[n]: e.target.value
									}
								})),
								placeholder: `Draft the ${t.toLowerCase()} using specific, accurate details…`,
								className: "w-full min-h-[76px] rounded bg-[#141619] border border-[#2F3540] p-2.5 text-[13px] leading-[1.55] text-[#ECEFF4] placeholder:text-[#66707F] focus-visible:outline-none focus-visible:border-[#10B981]"
							})] }, n);
						})
					}),
					Ct && /* @__PURE__ */ (0, L.jsxs)("div", {
						className: "mt-4 pt-3.5 border-t border-[#252A32]",
						children: [/* @__PURE__ */ (0, L.jsx)("div", {
							className: "text-[12px] font-medium text-[#8E98A8] mb-1.5",
							children: "Assembled spoken preview"
						}), /* @__PURE__ */ (0, L.jsx)("p", {
							className: "text-[13px] leading-[1.65] text-[#ECEFF4] max-w-[70ch]",
							children: Ct
						})]
					})
				]
			})
		});
	}
	if (e.tab === "Career alignment") return /* @__PURE__ */ (0, L.jsxs)("div", {
		className: "grid grid-cols-1 gap-4",
		children: [/* @__PURE__ */ (0, L.jsx)(R, {
			id: "al-matrix",
			title: "Weighted employer evaluation",
			meta: at.fitPct === null ? `${at.ratedCount} of 8 rated · score every category to unlock weighted fit` : `Overall fit: ${at.fitPct}% (all 8 criteria rated)`,
			collapsed: !!c["al-matrix"],
			onToggle: l,
			actions: at.fitPct !== null && /* @__PURE__ */ (0, L.jsxs)("span", {
				className: "text-[16px] font-semibold text-[#34D399] iw-mono tabular-nums",
				children: [at.fitPct, "%"]
			}),
			children: /* @__PURE__ */ (0, L.jsx)("div", {
				className: "divide-y divide-[#252A32]",
				children: st.map(({ key: t, weight: n }) => {
					let r = e.ratings[t];
					return /* @__PURE__ */ (0, L.jsxs)("div", {
						className: "py-2.5 flex items-center justify-between gap-3 text-[13px]",
						children: [/* @__PURE__ */ (0, L.jsxs)("div", { children: [/* @__PURE__ */ (0, L.jsx)("span", {
							className: "text-[#ECEFF4] font-medium",
							children: t
						}), /* @__PURE__ */ (0, L.jsxs)("span", {
							className: "text-[#7F8998] text-[12px] iw-mono tabular-nums ml-2",
							children: [n, "%"]
						})] }), /* @__PURE__ */ (0, L.jsx)("div", {
							className: "flex items-center gap-1",
							role: "radiogroup",
							"aria-label": t,
							children: [
								1,
								2,
								3,
								4,
								5
							].map((e) => /* @__PURE__ */ (0, L.jsx)("button", {
								type: "button",
								onClick: () => u((n) => ({
									...n,
									ratings: {
										...n.ratings,
										[t]: n.ratings[t] === e ? "" : e
									}
								})),
								className: `w-7 h-7 rounded text-[12px] iw-mono tabular-nums border cursor-pointer transition-colors ${r === e ? "bg-[#10B981]/20 border-[#10B981] text-[#34D399] font-semibold" : "bg-[#141619] border-[#2F3540] text-[#9AA4B2] hover:text-white"}`,
								children: e
							}, e))
						})]
					}, t);
				})
			})
		}), /* @__PURE__ */ (0, L.jsx)(R, {
			id: "al-offer",
			title: "Offer terms, obligations, and tradeoffs",
			meta: "Compensation, benefits, schedule, and decision timeline",
			isPrivate: !0,
			collapsed: !!c["al-offer"],
			onToggle: l,
			children: /* @__PURE__ */ (0, L.jsx)("textarea", {
				value: e.records.offer,
				onChange: (e) => gt("offer", e.target.value),
				placeholder: "Record base pay, shift/remote commitments, probation terms, equipment policy, benefits, and questions before signing…",
				className: "w-full min-h-[140px] rounded bg-[#141619] border border-[#2F3540] p-3 text-[13px] leading-[1.6] text-[#ECEFF4] placeholder:text-[#66707F] focus-visible:outline-none focus-visible:border-[#10B981]"
			})
		})]
	});
	if (e.tab === "Interview review") {
		let t = St("task"), n = St("employer-response");
		return /* @__PURE__ */ (0, L.jsxs)("div", {
			className: "grid grid-cols-1 gap-4",
			children: [
				/* @__PURE__ */ (0, L.jsx)(R, {
					id: "rev-summary",
					title: "Post-interview debrief",
					meta: "Questions asked, tone, expectations, and missing qualifications",
					isPrivate: !0,
					collapsed: !!c["rev-summary"],
					onToggle: l,
					children: /* @__PURE__ */ (0, L.jsx)("textarea", {
						value: e.review,
						onChange: (e) => u((t) => ({
							...t,
							review: e.target.value
						})),
						placeholder: "Capture what happened while fresh: difficult moments, strong reactions, feedback received, and stated next steps…",
						className: "w-full min-h-[150px] rounded bg-[#141619] border border-[#2F3540] p-3 text-[13px] leading-[1.6] text-[#ECEFF4] placeholder:text-[#66707F] focus-visible:outline-none focus-visible:border-[#10B981]"
					})
				}),
				n.length > 0 && /* @__PURE__ */ (0, L.jsx)(R, {
					id: "rev-responses",
					title: "Captured employer responses",
					meta: `${n.length} converted from Canvas`,
					collapsed: !!c["rev-responses"],
					onToggle: l,
					children: /* @__PURE__ */ (0, L.jsx)("ul", {
						className: "divide-y divide-[#252A32]",
						children: n.map((e) => /* @__PURE__ */ (0, L.jsxs)("li", {
							className: "py-2 flex items-start justify-between gap-2 text-[12.5px] text-[#DCE1E9]",
							children: [/* @__PURE__ */ (0, L.jsx)("span", { children: e.text }), /* @__PURE__ */ (0, L.jsx)("button", {
								type: "button",
								onClick: () => p(e.id),
								"aria-label": "Remove employer response",
								className: "text-[#7F8998] hover:text-[#F598A1] cursor-pointer",
								children: /* @__PURE__ */ (0, L.jsx)(ze, { className: "w-3.5 h-3.5" })
							})]
						}, e.id))
					})
				}),
				/* @__PURE__ */ (0, L.jsxs)(R, {
					id: "rev-tasks",
					title: "Actionable follow-through tasks",
					meta: `${t.filter((e) => e.done).length} of ${t.length} done`,
					collapsed: !!c["rev-tasks"],
					onToggle: l,
					children: [/* @__PURE__ */ (0, L.jsxs)("form", {
						onSubmit: (e) => {
							e.preventDefault(), Oe.trim() && (d("task", Oe.trim(), { syncTask: !0 }), ke(""));
						},
						className: "flex gap-2 mb-3",
						children: [/* @__PURE__ */ (0, L.jsx)("input", {
							type: "text",
							value: Oe,
							onChange: (e) => ke(e.target.value),
							placeholder: "Add prep or development task (syncs to Career Engine)…",
							className: "flex-1 min-w-0 h-8 px-2.5 rounded bg-[#141619] border border-[#2F3540] text-[12.5px] text-[#ECEFF4] placeholder:text-[#66707F] focus-visible:outline-none focus-visible:border-[#10B981]"
						}), /* @__PURE__ */ (0, L.jsx)("button", {
							type: "submit",
							className: "h-8 px-3 rounded bg-[#2563EB] hover:bg-[#3B82F6] text-[12px] font-medium text-white cursor-pointer whitespace-nowrap",
							children: "Add & sync"
						})]
					}), t.length > 0 ? /* @__PURE__ */ (0, L.jsx)("div", {
						className: "divide-y divide-[#252A32]",
						children: t.map((e) => /* @__PURE__ */ (0, L.jsxs)("div", {
							className: "py-2 flex items-center justify-between gap-2 text-[12.5px]",
							children: [/* @__PURE__ */ (0, L.jsxs)("label", {
								className: "flex items-center gap-2.5 min-w-0 flex-1 cursor-pointer",
								children: [/* @__PURE__ */ (0, L.jsx)("input", {
									type: "checkbox",
									checked: !!e.done,
									onChange: () => f(e.id),
									className: "accent-[#10B981] w-4 h-4 shrink-0 cursor-pointer"
								}), /* @__PURE__ */ (0, L.jsx)("span", {
									className: `truncate ${e.done ? "line-through text-[#7F8998]" : "text-[#DCE1E9]"}`,
									children: e.text
								})]
							}), /* @__PURE__ */ (0, L.jsxs)("div", {
								className: "flex items-center gap-2 shrink-0",
								children: [e.syncedToWorkspace ? /* @__PURE__ */ (0, L.jsx)("span", {
									className: "text-[11px] text-[#34D399]",
									children: "Synced"
								}) : /* @__PURE__ */ (0, L.jsx)("button", {
									type: "button",
									onClick: () => m(e),
									className: "text-[11px] text-[#60A5FA] hover:underline cursor-pointer",
									children: "Sync"
								}), /* @__PURE__ */ (0, L.jsx)("button", {
									type: "button",
									onClick: () => p(e.id),
									"aria-label": "Remove task",
									className: "text-[#7F8998] hover:text-[#F598A1] cursor-pointer",
									children: /* @__PURE__ */ (0, L.jsx)(ze, { className: "w-3.5 h-3.5" })
								})]
							})]
						}, e.id))
					}) : /* @__PURE__ */ (0, L.jsx)("p", {
						className: "text-[12.5px] text-[#8E98A8]",
						children: "No tasks logged for this interview yet."
					})]
				}),
				/* @__PURE__ */ (0, L.jsx)(R, {
					id: "rev-improve",
					title: "Professional development plan",
					meta: "Skills or portfolio evidence to strengthen next",
					isPrivate: !0,
					collapsed: !!c["rev-improve"],
					onToggle: l,
					children: /* @__PURE__ */ (0, L.jsx)("textarea", {
						value: e.records.improve,
						onChange: (e) => gt("improve", e.target.value),
						placeholder: "Outline concrete skills, drills, or portfolio samples to prepare before the next round…",
						className: "w-full min-h-[110px] rounded bg-[#141619] border border-[#2F3540] p-3 text-[13px] leading-[1.6] text-[#ECEFF4] placeholder:text-[#66707F] focus-visible:outline-none focus-visible:border-[#10B981]"
					})
				})
			]
		});
	}
	if (e.tab === "Follow-up") {
		let t = St("follow-up");
		return /* @__PURE__ */ (0, L.jsxs)("div", {
			className: "grid grid-cols-1 gap-4",
			children: [
				/* @__PURE__ */ (0, L.jsx)(R, {
					id: "fu-draft",
					title: "Employer follow-up message",
					meta: "Employer-safe surface · private notes are never included when copying or exporting",
					collapsed: !!c["fu-draft"],
					onToggle: l,
					actions: /* @__PURE__ */ (0, L.jsxs)("div", {
						className: "flex items-center gap-1.5",
						children: [/* @__PURE__ */ (0, L.jsxs)("button", {
							type: "button",
							disabled: !e.followUp.trim(),
							onClick: () => ne(e.followUp, "Copied employer-safe follow-up message."),
							className: "h-7 px-2.5 rounded bg-[#2563EB] hover:bg-[#3B82F6] disabled:opacity-40 text-[11.5px] font-medium text-white flex items-center gap-1 cursor-pointer whitespace-nowrap",
							children: [/* @__PURE__ */ (0, L.jsx)(se, { className: "w-3 h-3" }), /* @__PURE__ */ (0, L.jsx)("span", { children: "Copy message" })]
						}), /* @__PURE__ */ (0, L.jsxs)("button", {
							type: "button",
							onClick: S,
							className: "h-7 px-2.5 rounded bg-[#22262C] hover:bg-[#2B3038] border border-[#343B46] text-[11.5px] text-[#DCE1E9] flex items-center gap-1 cursor-pointer whitespace-nowrap",
							children: [/* @__PURE__ */ (0, L.jsx)(ce, { className: "w-3 h-3" }), /* @__PURE__ */ (0, L.jsx)("span", { children: "Export safe brief" })]
						})]
					}),
					children: /* @__PURE__ */ (0, L.jsx)("textarea", {
						value: e.followUp,
						onChange: (e) => u((t) => ({
							...t,
							followUp: e.target.value
						})),
						placeholder: "Write a thank-you email, clarification note, or polite status check-in — or insert a template from Knowledge base…",
						className: "w-full min-h-[190px] rounded bg-[#141619] border border-[#2F3540] p-3 text-[13px] leading-[1.6] text-[#ECEFF4] placeholder:text-[#66707F] focus-visible:outline-none focus-visible:border-[#10B981]"
					})
				}),
				/* @__PURE__ */ (0, L.jsxs)(R, {
					id: "fu-questions",
					title: "Follow-up questions to ask",
					meta: `${t.length} items`,
					collapsed: !!c["fu-questions"],
					onToggle: l,
					children: [/* @__PURE__ */ (0, L.jsxs)("form", {
						onSubmit: (e) => {
							e.preventDefault(), w.trim() && (d("follow-up", w.trim()), T(""));
						},
						className: "flex gap-2 mb-3",
						children: [/* @__PURE__ */ (0, L.jsx)("input", {
							type: "text",
							value: w,
							onChange: (e) => T(e.target.value),
							placeholder: "Add a clarifying question for the hiring team…",
							className: "flex-1 min-w-0 h-8 px-2.5 rounded bg-[#141619] border border-[#2F3540] text-[12.5px] text-[#ECEFF4] placeholder:text-[#66707F] focus-visible:outline-none focus-visible:border-[#10B981]"
						}), /* @__PURE__ */ (0, L.jsx)("button", {
							type: "submit",
							className: "h-8 px-3 rounded bg-[#22262C] hover:bg-[#2B3038] border border-[#343B46] text-[12px] text-[#ECEFF4] cursor-pointer",
							children: "Add"
						})]
					}), t.length > 0 ? /* @__PURE__ */ (0, L.jsx)("ul", {
						className: "divide-y divide-[#252A32]",
						children: t.map((e) => /* @__PURE__ */ (0, L.jsxs)("li", {
							className: "py-2 flex items-start justify-between gap-2 text-[12.5px] text-[#DCE1E9]",
							children: [/* @__PURE__ */ (0, L.jsx)("span", { children: e.text }), /* @__PURE__ */ (0, L.jsx)("button", {
								type: "button",
								onClick: () => p(e.id),
								"aria-label": "Remove follow-up question",
								className: "text-[#7F8998] hover:text-[#F598A1] cursor-pointer",
								children: /* @__PURE__ */ (0, L.jsx)(ze, { className: "w-3.5 h-3.5" })
							})]
						}, e.id))
					}) : /* @__PURE__ */ (0, L.jsx)("p", {
						className: "text-[12.5px] text-[#8E98A8]",
						children: "No follow-up questions queued yet."
					})]
				}),
				/* @__PURE__ */ (0, L.jsx)(R, {
					id: "fu-contact",
					title: "Employer contact, status, and next check-in",
					isPrivate: !0,
					collapsed: !!c["fu-contact"],
					onToggle: l,
					children: /* @__PURE__ */ (0, L.jsx)("textarea", {
						value: e.records.relationship,
						onChange: (e) => gt("relationship", e.target.value),
						placeholder: "Interviewer names, emails, current status, and target follow-up date…",
						className: "w-full min-h-[100px] rounded bg-[#141619] border border-[#2F3540] p-3 text-[13px] leading-[1.6] text-[#ECEFF4] placeholder:text-[#66707F] focus-visible:outline-none focus-visible:border-[#10B981]"
					})
				})
			]
		});
	}
	return /* @__PURE__ */ (0, L.jsxs)("div", {
		className: "grid grid-cols-1 gap-4",
		children: [/* @__PURE__ */ (0, L.jsxs)("section", {
			className: "rounded-md bg-[#1B1E23] border border-[#2B3038] p-4 space-y-3.5",
			children: [
				/* @__PURE__ */ (0, L.jsxs)("div", {
					className: "flex flex-wrap items-center justify-between gap-3",
					children: [/* @__PURE__ */ (0, L.jsxs)("div", { children: [/* @__PURE__ */ (0, L.jsx)("h3", {
						className: "text-[15px] font-semibold text-[#ECEFF4]",
						children: a
					}), /* @__PURE__ */ (0, L.jsxs)("p", {
						className: "text-[12px] text-[#7F8998] iw-mono tabular-nums mt-0.5",
						children: [
							n.length,
							" indexed sections · ",
							r.length,
							" checklist items ·",
							" ",
							i.length,
							" templates · ",
							o.length,
							" versions"
						]
					})] }), /* @__PURE__ */ (0, L.jsxs)("div", {
						className: "flex items-center gap-2",
						children: [/* @__PURE__ */ (0, L.jsx)("input", {
							ref: ae,
							type: "file",
							accept: ".md,.markdown,.txt",
							className: "hidden",
							onChange: (e) => void wt(e)
						}), /* @__PURE__ */ (0, L.jsxs)("button", {
							type: "button",
							onClick: () => ae.current?.click(),
							className: "h-8 px-3 rounded bg-[#22262C] hover:bg-[#2B3038] border border-[#343B46] text-[12px] text-[#ECEFF4] flex items-center gap-1.5 cursor-pointer whitespace-nowrap",
							children: [/* @__PURE__ */ (0, L.jsx)(Re, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, L.jsx)("span", { children: "Import Markdown" })]
						})]
					})]
				}),
				/* @__PURE__ */ (0, L.jsxs)("div", {
					className: "flex flex-wrap items-center justify-between gap-2.5 pt-2 border-t border-[#252A32]",
					children: [/* @__PURE__ */ (0, L.jsx)("div", {
						className: "flex items-center gap-1 p-0.5 rounded bg-[#141619] border border-[#2B3038]",
						children: [
							["sections", `Sections (${ut.length})`],
							["checklists", `Checklists (${mt.length})`],
							["templates", `Templates (${ht.length})`],
							["versions", `Versions (${o.length})`]
						].map(([e, t]) => /* @__PURE__ */ (0, L.jsx)("button", {
							type: "button",
							onClick: () => Ye(e),
							className: `px-2.5 py-1 rounded text-[12px] whitespace-nowrap cursor-pointer transition-colors ${Je === e ? "bg-[#252A32] text-[#34D399] font-medium" : "text-[#9AA4B2] hover:text-white"}`,
							children: t
						}, e))
					}), Je !== "versions" && /* @__PURE__ */ (0, L.jsxs)("div", {
						className: "relative w-full sm:w-64",
						children: [/* @__PURE__ */ (0, L.jsx)(Me, { className: "w-3.5 h-3.5 text-[#7F8998] absolute left-2.5 top-1/2 -translate-y-1/2" }), /* @__PURE__ */ (0, L.jsx)("input", {
							type: "text",
							value: j,
							onChange: (e) => {
								M(e.target.value), Ze(0);
							},
							placeholder: "Search headings or content…",
							className: "w-full h-8 pl-8 pr-2.5 rounded bg-[#141619] border border-[#2F3540] text-[12.5px] text-[#ECEFF4] placeholder:text-[#66707F] focus-visible:outline-none focus-visible:border-[#10B981]"
						})]
					})]
				}),
				Je === "sections" && /* @__PURE__ */ (0, L.jsxs)(L.Fragment, { children: [/* @__PURE__ */ (0, L.jsxs)("div", {
					className: "divide-y divide-[#252A32]",
					children: [pt.map((e) => /* @__PURE__ */ (0, L.jsxs)("button", {
						type: "button",
						onClick: () => $e(e),
						className: "w-full py-3 text-left hover:bg-[#20242B] px-2 -mx-2 rounded transition-colors cursor-pointer",
						children: [/* @__PURE__ */ (0, L.jsxs)("div", {
							className: "flex items-baseline justify-between gap-2",
							children: [/* @__PURE__ */ (0, L.jsx)("span", {
								className: "text-[13.5px] font-medium text-[#ECEFF4]",
								children: e.title
							}), /* @__PURE__ */ (0, L.jsx)("span", {
								className: "text-[11px] text-[#7F8998] iw-mono shrink-0",
								children: e.isPrivate ? /* @__PURE__ */ (0, L.jsxs)("span", {
									className: "text-[#F598A1]",
									children: ["Private · ", e.code]
								}) : e.code
							})]
						}), /* @__PURE__ */ (0, L.jsx)("p", {
							className: "text-[12px] text-[#8E98A8] mt-0.5 line-clamp-2",
							children: e.body.replace(/\s+/g, " ").slice(0, 150)
						})]
					}, e.id)), pt.length === 0 && /* @__PURE__ */ (0, L.jsxs)("p", {
						className: "py-6 text-[12.5px] text-[#8E98A8]",
						children: [
							"No sections match “",
							j,
							"”."
						]
					})]
				}), /* @__PURE__ */ (0, L.jsxs)("div", {
					className: "flex items-center justify-between pt-2 border-t border-[#252A32] text-[12px] text-[#8E98A8]",
					children: [
						/* @__PURE__ */ (0, L.jsx)("button", {
							type: "button",
							disabled: ft === 0,
							onClick: () => Ze((e) => Math.max(0, e - 1)),
							className: "h-7 px-2.5 rounded bg-[#22262C] hover:bg-[#2B3038] disabled:opacity-40 text-[#ECEFF4] cursor-pointer",
							children: "Previous"
						}),
						/* @__PURE__ */ (0, L.jsxs)("span", {
							className: "iw-mono tabular-nums",
							children: [
								ut.length,
								" sections · Page ",
								ft + 1,
								" of ",
								dt
							]
						}),
						/* @__PURE__ */ (0, L.jsx)("button", {
							type: "button",
							disabled: ft + 1 >= dt,
							onClick: () => Ze((e) => Math.min(dt - 1, e + 1)),
							className: "h-7 px-2.5 rounded bg-[#22262C] hover:bg-[#2B3038] disabled:opacity-40 text-[#ECEFF4] cursor-pointer",
							children: "Next"
						})
					]
				})] }),
				Je === "checklists" && /* @__PURE__ */ (0, L.jsxs)("div", {
					className: "divide-y divide-[#252A32] max-h-[520px] overflow-y-auto pr-1",
					children: [mt.map((t) => {
						let n = e.knowledgeChecks[t.id] === void 0 ? t.defaultChecked : e.knowledgeChecks[t.id];
						return /* @__PURE__ */ (0, L.jsxs)("label", {
							className: "flex items-start gap-2.5 py-2.5 text-[12.5px] cursor-pointer",
							children: [/* @__PURE__ */ (0, L.jsx)("input", {
								type: "checkbox",
								checked: n,
								onChange: (e) => u((n) => ({
									...n,
									knowledgeChecks: {
										...n.knowledgeChecks,
										[t.id]: e.target.checked
									}
								})),
								className: "mt-0.5 w-4 h-4 accent-[#10B981] shrink-0 cursor-pointer"
							}), /* @__PURE__ */ (0, L.jsxs)("div", {
								className: "min-w-0",
								children: [/* @__PURE__ */ (0, L.jsx)("div", {
									className: n ? "line-through text-[#7F8998]" : "text-[#DCE1E9]",
									children: t.text
								}), /* @__PURE__ */ (0, L.jsx)("div", {
									className: "text-[11px] text-[#707A89] iw-mono mt-0.5",
									children: t.sectionTitle
								})]
							})]
						}, t.id);
					}), mt.length === 0 && /* @__PURE__ */ (0, L.jsx)("p", {
						className: "py-6 text-[12.5px] text-[#8E98A8]",
						children: "No checklist items found."
					})]
				}),
				Je === "templates" && /* @__PURE__ */ (0, L.jsxs)("div", {
					className: "divide-y divide-[#252A32] max-h-[540px] overflow-y-auto pr-1",
					children: [ht.map((e) => /* @__PURE__ */ (0, L.jsxs)("div", {
						className: "py-3.5 space-y-2",
						children: [/* @__PURE__ */ (0, L.jsxs)("div", {
							className: "flex items-start justify-between gap-2",
							children: [/* @__PURE__ */ (0, L.jsxs)("div", { children: [/* @__PURE__ */ (0, L.jsx)("h4", {
								className: "text-[13px] font-semibold text-[#ECEFF4]",
								children: e.label
							}), /* @__PURE__ */ (0, L.jsxs)("div", {
								className: "text-[11px] text-[#7F8998] iw-mono",
								children: [
									"MD ",
									e.sectionCode,
									" · Target: ",
									e.target
								]
							})] }), /* @__PURE__ */ (0, L.jsxs)("div", {
								className: "flex items-center gap-1.5 shrink-0",
								children: [/* @__PURE__ */ (0, L.jsx)("button", {
									type: "button",
									onClick: () => ne(e.body, "Copied template text."),
									className: "h-7 px-2 rounded bg-[#22262C] hover:bg-[#2B3038] border border-[#343B46] text-[11px] text-[#DCE1E9] cursor-pointer",
									children: "Copy"
								}), /* @__PURE__ */ (0, L.jsxs)("button", {
									type: "button",
									onClick: () => y(e),
									className: "h-7 px-2.5 rounded bg-[#10B981]/15 hover:bg-[#10B981]/25 border border-[#10B981]/40 text-[11px] text-[#34D399] font-medium cursor-pointer whitespace-nowrap",
									children: ["Insert to ", e.target === "follow-up" ? "Follow-up" : "Communication"]
								})]
							})]
						}), /* @__PURE__ */ (0, L.jsx)("pre", {
							className: "p-2.5 rounded bg-[#141619] border border-[#252A32] text-[12px] leading-[1.55] text-[#C5CCD6] whitespace-pre-wrap max-h-44 overflow-y-auto font-sans",
							children: e.body
						})]
					}, e.id)), ht.length === 0 && /* @__PURE__ */ (0, L.jsx)("p", {
						className: "py-6 text-[12.5px] text-[#8E98A8]",
						children: "No communication templates matched your filter."
					})]
				}),
				Je === "versions" && /* @__PURE__ */ (0, L.jsxs)("div", {
					className: "space-y-3",
					children: [/* @__PURE__ */ (0, L.jsxs)("form", {
						onSubmit: (e) => {
							e.preventDefault(), g(et.trim() || `Snapshot · ${(/* @__PURE__ */ new Date()).toLocaleDateString()}`), tt("");
						},
						className: "flex gap-2",
						children: [/* @__PURE__ */ (0, L.jsx)("input", {
							type: "text",
							value: et,
							onChange: (e) => tt(e.target.value),
							placeholder: "Label a new version snapshot…",
							className: "flex-1 min-w-0 h-8 px-2.5 rounded bg-[#141619] border border-[#2F3540] text-[12.5px] text-[#ECEFF4] placeholder:text-[#66707F]"
						}), /* @__PURE__ */ (0, L.jsxs)("button", {
							type: "submit",
							className: "h-8 px-3 rounded bg-[#2563EB] hover:bg-[#3B82F6] text-[12px] font-medium text-white flex items-center gap-1 cursor-pointer whitespace-nowrap",
							children: [/* @__PURE__ */ (0, L.jsx)(he, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, L.jsx)("span", { children: "Save snapshot" })]
						})]
					}), /* @__PURE__ */ (0, L.jsx)("div", {
						className: "divide-y divide-[#252A32]",
						children: o.map((e) => /* @__PURE__ */ (0, L.jsxs)("div", {
							className: "py-2.5 flex items-center justify-between gap-3",
							children: [/* @__PURE__ */ (0, L.jsxs)("div", {
								className: "min-w-0",
								children: [/* @__PURE__ */ (0, L.jsx)("div", {
									className: "text-[13px] font-medium text-[#ECEFF4] truncate",
									children: e.label
								}), /* @__PURE__ */ (0, L.jsxs)("div", {
									className: "text-[11px] text-[#7F8998] iw-mono tabular-nums",
									children: [
										new Date(e.savedAt).toLocaleString(),
										" · ",
										e.sectionCount,
										" sections ·",
										" ",
										Math.round(e.charCount / 1024),
										" KB"
									]
								})]
							}), /* @__PURE__ */ (0, L.jsxs)("div", {
								className: "flex items-center gap-1.5 shrink-0",
								children: [/* @__PURE__ */ (0, L.jsxs)("button", {
									type: "button",
									onClick: () => _(e.id),
									className: "h-7 px-2.5 rounded bg-[#22262C] hover:bg-[#2B3038] border border-[#343B46] text-[11.5px] text-[#34D399] flex items-center gap-1 cursor-pointer",
									children: [/* @__PURE__ */ (0, L.jsx)(C, { className: "w-3 h-3" }), /* @__PURE__ */ (0, L.jsx)("span", { children: "Restore" })]
								}), o.length > 1 && (N === e.id ? /* @__PURE__ */ (0, L.jsxs)(L.Fragment, { children: [/* @__PURE__ */ (0, L.jsx)("button", {
									type: "button",
									onClick: () => {
										v(e.id), nt(null);
									},
									className: "h-7 px-2 rounded bg-[#7A3139] text-[11px] text-white cursor-pointer",
									children: "Confirm"
								}), /* @__PURE__ */ (0, L.jsx)("button", {
									type: "button",
									onClick: () => nt(null),
									className: "h-7 px-1.5 text-[11px] text-[#A6AFBC] cursor-pointer",
									children: "Cancel"
								})] }) : /* @__PURE__ */ (0, L.jsx)("button", {
									type: "button",
									onClick: () => nt(e.id),
									"aria-label": "Delete version",
									className: "h-7 w-7 rounded bg-[#22262C] hover:bg-[#2B1B1D] text-[#8E98A8] hover:text-[#F598A1] flex items-center justify-center cursor-pointer",
									children: /* @__PURE__ */ (0, L.jsx)(Ie, { className: "w-3.5 h-3.5" })
								}))]
							})]
						}, e.id))
					})]
				})
			]
		}), Qe && /* @__PURE__ */ (0, L.jsx)(Sn, {
			section: Qe,
			onClose: () => $e(null)
		})]
	});
}, Sn = ({ section: e, onClose: t }) => /* @__PURE__ */ (0, L.jsx)("div", {
	role: "dialog",
	"aria-modal": "true",
	"aria-label": e.title,
	className: "absolute inset-0 z-50 bg-black/65 flex items-center justify-center p-4",
	onClick: t,
	children: /* @__PURE__ */ (0, L.jsxs)("div", {
		className: "w-full max-w-2xl max-h-[82%] flex flex-col rounded-md bg-[#1B1E23] border border-[#343B46] shadow-2xl overflow-hidden",
		onClick: (e) => e.stopPropagation(),
		children: [/* @__PURE__ */ (0, L.jsxs)("div", {
			className: "flex items-start justify-between gap-3 px-4 py-3 border-b border-[#2B3038] bg-[#181B20]",
			children: [/* @__PURE__ */ (0, L.jsxs)("div", { children: [/* @__PURE__ */ (0, L.jsx)("h4", {
				className: "text-[14.5px] font-semibold text-[#ECEFF4]",
				children: e.title
			}), /* @__PURE__ */ (0, L.jsxs)("p", {
				className: "text-[11.5px] text-[#7F8998] mt-0.5",
				children: [
					"Section ",
					e.code,
					e.isPrivate ? " · Private guidance" : " · Reference guidance"
				]
			})] }), /* @__PURE__ */ (0, L.jsx)("button", {
				type: "button",
				onClick: t,
				"aria-label": "Close section reader",
				className: "h-7 w-7 rounded hover:bg-[#262B33] text-[#A6AFBC] hover:text-white flex items-center justify-center cursor-pointer shrink-0",
				children: /* @__PURE__ */ (0, L.jsx)(ze, { className: "w-4 h-4" })
			})]
		}), /* @__PURE__ */ (0, L.jsx)("div", {
			className: "p-4 overflow-y-auto text-[13px] leading-[1.65] text-[#D2D8E0] whitespace-pre-wrap",
			children: e.body
		})]
	})
}), Cn = {
	Canvas: "canvas",
	Notebook: "notebook",
	Knowledge: "knowledge",
	Resume: "resume",
	Portfolio: "portfolio"
};
function wn(e, t, n) {
	let r = Math.max(260, Math.min(e.w, Math.max(260, t - 16))), i = Math.max(190, Math.min(e.h, Math.max(190, n - 16))), a = Math.max(8, t - r - 8), o = Math.max(8, n - i - 8);
	return {
		x: Math.max(8, Math.min(e.x, a)),
		y: Math.max(8, Math.min(e.y, o)),
		w: r,
		h: i
	};
}
var Tn = ({ bridgeRef: e, controllerRef: t }) => {
	let n = (0, x.useRef)(null), r = (0, x.useRef)(null), i = (0, x.useRef)(null), a = (0, x.useRef)(!1), [o, s] = (0, x.useState)(() => Kt(e.current.getTargetSettings())), [c, l] = (0, x.useState)(() => I()), [u, d] = (0, x.useState)(() => Xt()), [f, p] = (0, x.useState)(() => $t(e.current)), [m, h] = (0, x.useState)("saved"), [g, _] = (0, x.useState)({
		w: 960,
		h: 620
	}), [v, y] = (0, x.useState)(!1), [b, ee] = (0, x.useState)(null), [te, ne] = (0, x.useState)(!1), [S, re] = (0, x.useState)(!1), [le, de] = (0, x.useState)(null), [fe, pe] = (0, x.useState)(null), [me, he] = (0, x.useState)(null), [_e, xe] = (0, x.useState)(null), [De, Ae] = (0, x.useState)(null), [Me, Pe] = (0, x.useState)(""), Fe = (0, x.useRef)(o);
	Fe.current = o;
	let Le = (0, x.useRef)(f);
	Le.current = f;
	let Re = (0, x.useRef)(u);
	Re.current = u;
	let D = (0, x.useCallback)((e, t) => {
		Ae({
			type: e,
			text: t
		});
	}, []);
	(0, x.useEffect)(() => {
		if (!De) return;
		let e = window.setTimeout(() => Ae(null), 2800);
		return () => window.clearTimeout(e);
	}, [De]);
	let O = (0, x.useMemo)(() => o.sessions.find((e) => e.id === o.activeSessionId) || o.sessions[0], [o.activeSessionId, o.sessions]), k = (0, x.useMemo)(() => bt(o.knowledgeMarkdown), [o.knowledgeMarkdown]), Be = (0, x.useRef)(k);
	Be.current = k;
	let Ve = (0, x.useMemo)(() => St(k), [k]), He = (0, x.useMemo)(() => Ct(k), [k]), Ue = (0, x.useMemo)(() => qt(O), [O]);
	(0, x.useEffect)(() => {
		let t = Jt(o, e.current);
		h(t.ok ? "saved" : "error");
	}, [o, e]), (0, x.useEffect)(() => {
		Yt(c);
	}, [c]), (0, x.useEffect)(() => {
		Zt(u);
	}, [u]), (0, x.useEffect)(() => {
		let e = n.current;
		if (!e || typeof ResizeObserver > "u") return;
		let t = new ResizeObserver((e) => {
			let t = e[0]?.contentRect;
			if (!t || t.width < 120 || t.height < 120) return;
			let n = Math.round(t.width), r = Math.round(t.height);
			_({
				w: n,
				h: r
			}), l((e) => {
				let t = { ...e.rects }, i = !1;
				for (let a of ut) {
					let o = wn(e.rects[a], n, r);
					(o.x !== e.rects[a].x || o.y !== e.rects[a].y || o.w !== e.rects[a].w || o.h !== e.rects[a].h) && (t[a] = o, i = !0);
				}
				return i ? {
					...e,
					rects: t
				} : e;
			});
		});
		return t.observe(e), () => t.disconnect();
	}, []), (0, x.useEffect)(() => {
		let t = () => p($t(e.current));
		return window.addEventListener("storage", t), () => window.removeEventListener("storage", t);
	}, [e]);
	let A = (0, x.useCallback)((e) => {
		s((t) => ({
			...t,
			sessions: t.sessions.map((n) => n.id === t.activeSessionId ? {
				...e(n),
				updatedAt: (/* @__PURE__ */ new Date()).toISOString()
			} : n)
		}));
	}, []), We = (t, n) => {
		A((e) => ({
			...e,
			[t]: n
		})), a.current || t !== "company" && t !== "position" || e.current.syncTargetSettings(t === "company" ? { companyName: n } : { jobTitle: n });
	}, Ge = (0, x.useCallback)((e, t) => {
		navigator.clipboard ? navigator.clipboard.writeText(e).then(() => D("success", t)).catch(() => D("error", "Could not write to clipboard.")) : D("info", "Clipboard access unavailable in this browser context.");
	}, [D]), Ke = (0, x.useCallback)((t, n, r) => {
		let i = n.trim();
		if (!i) return;
		let a = {
			id: F("si"),
			category: t,
			text: i,
			isPrivate: t === "concern" || t === "gap",
			done: !1,
			syncedToWorkspace: !1,
			source: r?.source || "manual",
			createdAt: (/* @__PURE__ */ new Date()).toISOString()
		};
		if (t === "task" && r?.syncTask) {
			let t = Fe.current.sessions.find((e) => e.id === Fe.current.activeSessionId), n = [t?.position, t?.company].filter(Boolean).join(" @ ");
			a.syncedToWorkspace = Qt(e.current, a, n);
		}
		A((e) => ({
			...e,
			structuredItems: [a, ...e.structuredItems]
		}));
	}, [e, A]), qe = (0, x.useCallback)((e, t) => {
		let n = e.text.trim();
		if (!n) D("info", "Add text to the canvas note before converting it.");
		else if (t === "question") {
			let t = F("q-cv");
			A((r) => ({
				...r,
				selectedQuestionId: t,
				questions: [...r.questions, {
					id: t,
					question: n,
					sourceCode: "12.02",
					hint: "Converted from visual interview canvas.",
					answer: "",
					isCustom: !0,
					isPrivate: e.category === "Concern"
				}]
			})), D("success", "Added canvas note to Question & answer bank.");
		} else Ke(t, n, {
			syncTask: t === "task",
			source: "canvas"
		}), D("success", `Converted note into ${{
			requirement: "employer requirements",
			"employer-response": "employer responses",
			gap: "qualification gaps (private)",
			concern: "professional concerns (private)",
			opportunity: "career opportunities",
			"follow-up": "follow-up questions",
			task: "actionable tasks & synced to Career Engine"
		}[t]}.`);
	}, [
		Ke,
		D,
		A
	]), j = (0, x.useCallback)((e) => {
		l((t) => ({
			...t,
			zOrder: [...t.zOrder.filter((t) => t !== e), e]
		}));
	}, []), M = (0, x.useCallback)((e, t) => {
		l((n) => ({
			...n,
			places: {
				...n.places,
				[e]: t
			},
			lastOpenPlace: t === "closed" || t === "min" ? n.lastOpenPlace : {
				...n.lastOpenPlace,
				[e]: t
			},
			zOrder: [...n.zOrder.filter((t) => t !== e), e],
			maximized: n.maximized === e && t !== "float" ? null : n.maximized,
			rightTab: t === "dock-right" ? ft[e] : n.rightTab,
			rects: t === "float" ? {
				...n.rects,
				[e]: wn(n.rects[e], g.w, g.h)
			} : n.rects
		})), t === "dock-right" ? d((e) => ({
			...e,
			rightCollapsed: !1
		})) : t === "dock-left" ? de(e) : t === "dock-bottom" && pe(e);
	}, [g.h, g.w]), Je = (0, x.useCallback)((e) => {
		let t = c.places[e];
		if (t === "closed" || t === "min") {
			let n = t === "closed" && e === "canvas" ? "dock-right" : c.lastOpenPlace[e];
			M(e, n);
		} else t === "dock-right" ? (d((e) => ({
			...e,
			rightCollapsed: !1
		})), l((t) => ({
			...t,
			rightTab: ft[e]
		}))) : t === "dock-left" ? de(e) : t === "dock-bottom" ? pe(e) : j(e);
	}, [
		j,
		M,
		c.lastOpenPlace,
		c.places
	]), Ye = (0, x.useCallback)((e) => {
		let t = Cn[e];
		d((e) => ({
			...e,
			rightCollapsed: !1
		})), l((n) => {
			let r = { ...n.places };
			return t && (r[t] = "dock-right"), {
				...n,
				places: r,
				lastOpenPlace: t ? {
					...n.lastOpenPlace,
					[t]: "dock-right"
				} : n.lastOpenPlace,
				maximized: t && n.maximized === t ? null : n.maximized,
				rightTab: e
			};
		});
	}, []), Xe = (0, x.useCallback)((e) => {
		l((t) => ({
			...t,
			places: {
				...t.places,
				[e]: "float"
			},
			zOrder: [...t.zOrder.filter((t) => t !== e), e],
			maximized: t.maximized === e ? null : e
		}));
	}, []), Ze = (0, x.useCallback)((e) => {
		l((t) => ({
			...t,
			pinned: {
				...t.pinned,
				[e]: !t.pinned[e]
			},
			zOrder: [...t.zOrder.filter((t) => t !== e), e]
		}));
	}, []), Qe = (0, x.useCallback)((t) => {
		if (t) Re.current.focusMode || (r.current = e.current.getOuterPanelsCollapsed(), i.current = {
			navCollapsed: Re.current.navCollapsed,
			rightCollapsed: Re.current.rightCollapsed
		}), e.current.setOuterPanelsCollapsed({
			left: !0,
			right: !0
		}), d((e) => ({
			...e,
			navCollapsed: !0,
			rightCollapsed: !0,
			focusMode: !0
		}));
		else {
			r.current &&= (e.current.setOuterPanelsCollapsed(r.current), null);
			let t = i.current;
			i.current = null, d((e) => ({
				...e,
				navCollapsed: t ? t.navCollapsed : !1,
				rightCollapsed: t ? t.rightCollapsed : !1,
				focusMode: !1
			}));
		}
	}, [e]), $e = (0, x.useCallback)((e) => {
		A((t) => ({
			...t,
			mode: e,
			tab: it[e]
		}));
	}, [A]), et = (0, x.useCallback)((e) => {
		if (ne(!1), e === "focus-mode") {
			Qe(!0), D("info", "Focus Mode enabled — outer rails and side panes collapsed.");
			return;
		}
		Re.current.focusMode && Qe(!1);
		let t = {
			resume: "closed",
			portfolio: "closed",
			canvas: "closed",
			knowledge: "closed",
			notebook: "closed"
		}, n = Math.min(400, Math.max(300, Math.round(g.w * .36)));
		switch (e) {
			case "general-prep":
				$e("Prepare"), t.knowledge = "dock-right", d((e) => ({
					...e,
					navCollapsed: !1,
					rightCollapsed: !1,
					focusMode: !1
				})), l((e) => ({
					...e,
					places: t,
					maximized: null,
					rightMaximized: !1,
					rightTab: "Knowledge",
					rightWidth: n
				}));
				break;
			case "live-interview":
				$e("Live"), t.canvas = "dock-right", d((e) => ({
					...e,
					navCollapsed: !1,
					rightCollapsed: !1,
					focusMode: !1
				})), l((e) => ({
					...e,
					places: t,
					maximized: null,
					rightMaximized: !1,
					rightTab: "Canvas",
					rightWidth: Math.max(360, n)
				}));
				break;
			case "technical-interview":
				$e("Live"), t.resume = "dock-right", t.portfolio = "float", d((e) => ({
					...e,
					navCollapsed: !0,
					rightCollapsed: !1,
					focusMode: !1
				})), l((e) => ({
					...e,
					places: t,
					maximized: null,
					rightMaximized: !1,
					rightTab: "Resume",
					rightWidth: n,
					rects: {
						...e.rects,
						portfolio: wn({
							x: 32,
							y: 36,
							w: 460,
							h: 430
						}, g.w, g.h)
					}
				}));
				break;
			case "employment-history":
				A((e) => ({
					...e,
					tab: "Employment history"
				})), d((e) => ({
					...e,
					navCollapsed: !1,
					rightCollapsed: !1,
					focusMode: !1
				})), l((e) => ({
					...e,
					places: t,
					maximized: null,
					rightMaximized: !1,
					rightTab: "Awareness",
					rightWidth: n
				}));
				break;
			case "company-research":
				A((e) => ({
					...e,
					tab: "Knowledge base"
				})), t.canvas = "dock-right", d((e) => ({
					...e,
					navCollapsed: !1,
					rightCollapsed: !1,
					focusMode: !1
				})), l((e) => ({
					...e,
					places: t,
					maximized: null,
					rightMaximized: !1,
					rightTab: "Canvas",
					rightWidth: Math.max(360, n)
				}));
				break;
			case "offer-evaluation":
				$e("Offer evaluation"), t.notebook = "dock-right", d((e) => ({
					...e,
					navCollapsed: !1,
					rightCollapsed: !1,
					focusMode: !1
				})), l((e) => ({
					...e,
					places: t,
					maximized: null,
					rightMaximized: !1,
					rightTab: "Notebook",
					rightWidth: n
				}));
				break;
			case "interview-review": $e("Review"), t.notebook = "dock-right", d((e) => ({
				...e,
				navCollapsed: !1,
				rightCollapsed: !1,
				focusMode: !1
			})), l((e) => ({
				...e,
				places: t,
				maximized: null,
				rightMaximized: !1,
				rightTab: "Notebook",
				rightWidth: n
			}));
		}
		let r = gt.find((t) => t.id === e)?.label || e;
		D("info", `Applied preset: ${r}.`);
	}, [
		g.h,
		g.w,
		D,
		Qe,
		$e,
		A
	]), tt = () => {
		u.focusMode && Qe(!1), l({
			...vt,
			rightWidth: Math.min(380, Math.max(300, Math.round(g.w * .35)))
		}), d({
			navCollapsed: !1,
			rightCollapsed: !1,
			focusMode: !1,
			groups: {},
			cards: {}
		}), D("info", "Restored default workspace layout.");
	}, N = (0, x.useRef)(null);
	(0, x.useEffect)(() => {
		let e = (e) => {
			let t = N.current;
			if (!t) return;
			let r = n.current?.getBoundingClientRect(), i = r ? Math.round(r.width) : g.w, a = r ? Math.round(r.height) : g.h;
			if (t.kind === "win-move") l((n) => ({
				...n,
				rects: {
					...n.rects,
					[t.id]: wn({
						...n.rects[t.id],
						x: t.ox + (e.clientX - t.sx),
						y: t.oy + (e.clientY - t.sy)
					}, i, a)
				}
			}));
			else if (t.kind === "win-resize") l((n) => ({
				...n,
				rects: {
					...n.rects,
					[t.id]: wn({
						...n.rects[t.id],
						w: t.ow + (e.clientX - t.sx),
						h: t.oh + (e.clientY - t.sy)
					}, i, a)
				}
			}));
			else if (t.kind === "right-split") {
				let n = Math.max(260, Math.min(Math.round(i * .65), t.ow - (e.clientX - t.sx)));
				l((e) => ({
					...e,
					rightWidth: n
				}));
			} else if (t.kind === "nav-split") {
				let n = Math.max(176, Math.min(300, t.ow + (e.clientX - t.sx)));
				l((e) => ({
					...e,
					navWidth: n
				}));
			} else if (t.kind === "bottom-split") {
				let n = Math.max(160, Math.min(Math.round(a * .55), t.oh - (e.clientY - t.sy)));
				l((e) => ({
					...e,
					bottomDockHeight: n
				}));
			}
		}, t = () => {
			N.current = null;
		};
		return window.addEventListener("pointermove", e), window.addEventListener("pointerup", t), () => {
			window.removeEventListener("pointermove", e), window.removeEventListener("pointerup", t);
		};
	}, [g.h, g.w]);
	let st = (e, t) => {
		let n = t.shiftKey ? 28 : 12, r = 0, i = 0;
		if (t.key === "ArrowLeft") r = -n;
		else if (t.key === "ArrowRight") r = n;
		else if (t.key === "ArrowUp") i = -n;
		else if (t.key === "ArrowDown") i = n;
		else return;
		t.preventDefault(), l((t) => ({
			...t,
			rects: {
				...t.rects,
				[e]: wn({
					...t.rects[e],
					x: t.rects[e].x + r,
					y: t.rects[e].y + i
				}, g.w, g.h)
			}
		}));
	}, ct = (e, t) => {
		t.trim() && (s((n) => {
			let r = {
				id: F("ver"),
				label: `Before importing ${e}`,
				savedAt: (/* @__PURE__ */ new Date()).toISOString(),
				sectionCount: (n.knowledgeMarkdown.match(/^#{2,4} /gm) || []).length,
				charCount: n.knowledgeMarkdown.length,
				content: n.knowledgeMarkdown
			}, i = {
				id: F("ver"),
				label: `Imported · ${e}`,
				savedAt: (/* @__PURE__ */ new Date()).toISOString(),
				sectionCount: (t.match(/^#{2,4} /gm) || []).length,
				charCount: t.length,
				content: t
			};
			return {
				...n,
				knowledgeTitle: e,
				knowledgeMarkdown: t,
				knowledgeVersions: [
					i,
					r,
					...n.knowledgeVersions
				].slice(0, 15)
			};
		}), D("success", `Imported “${e}” and saved previous snapshot.`));
	}, lt = (e) => {
		s((t) => ({
			...t,
			knowledgeVersions: [{
				id: F("ver"),
				label: e,
				savedAt: (/* @__PURE__ */ new Date()).toISOString(),
				sectionCount: (t.knowledgeMarkdown.match(/^#{2,4} /gm) || []).length,
				charCount: t.knowledgeMarkdown.length,
				content: t.knowledgeMarkdown
			}, ...t.knowledgeVersions].slice(0, 15)
		})), D("success", `Saved snapshot “${e}”.`);
	}, mt = (e) => {
		let t = o.knowledgeVersions.find((t) => t.id === e);
		t && (s((e) => ({
			...e,
			knowledgeMarkdown: t.content
		})), D("success", `Restored version “${t.label}”.`));
	}, ht = (e) => {
		s((t) => ({
			...t,
			knowledgeVersions: t.knowledgeVersions.filter((t) => t.id !== e)
		})), D("info", "Removed version snapshot.");
	}, _t = (e) => {
		e.target === "follow-up" ? (A((t) => ({
			...t,
			tab: "Follow-up",
			mode: "Follow-up",
			followUp: t.followUp.trim() ? `${t.followUp.trim()}\n\n${e.body}` : e.body
		})), D("success", "Inserted template into Follow-up draft.")) : (A((t) => {
			let n = `${t.framework}-Proposal`, r = `${t.framework}-Action`, i = t.framework === "Negotiation" ? n : r;
			return {
				...t,
				tab: "Communication",
				frameworkParts: {
					...t.frameworkParts,
					[i]: e.body
				}
			};
		}), D("success", "Inserted template into Communication builder."));
	}, yt = (e) => {
		re(!1);
		let t = (O.company || O.position || "session").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
		e === "safe-md" ? (an(`interview-${t}-employer-safe.md`, nn(O, "employer-safe")), D("success", "Exported employer-safe Markdown (private notes excluded).")) : e === "safe-json" ? (an(`interview-${t}-employer-safe.json`, rn(O, "employer-safe"), "application/json"), D("success", "Exported employer-safe JSON.")) : e === "internal-md" ? (an(`interview-${t}-internal-backup.md`, nn(O, "internal-backup")), D("info", "Exported internal full backup (includes private notes).")) : (an(`interview-${t}-internal-backup.json`, rn(O, "internal-backup"), "application/json"), D("info", "Exported internal full JSON backup."));
	}, wt = (t) => {
		let n = t.applyPayload;
		if (!n) return;
		let r = [O.position, O.company].filter(Boolean).join(" @ ");
		A((i) => {
			let a = [], o = (/* @__PURE__ */ new Date()).toISOString();
			if (n.requirements) {
				let e = new Set(i.structuredItems.map((e) => e.text.toLowerCase()));
				for (let t of n.requirements) e.has(t.toLowerCase()) || a.push({
					id: F("si"),
					category: "requirement",
					text: t,
					isPrivate: !1,
					source: "action",
					createdAt: o
				});
			}
			if (n.gaps) {
				let e = new Set(i.structuredItems.map((e) => e.text.toLowerCase()));
				for (let t of n.gaps) e.has(t.toLowerCase()) || a.push({
					id: F("si"),
					category: "gap",
					text: t,
					isPrivate: !0,
					source: "action",
					createdAt: o
				});
			}
			if (n.tasks) for (let t of n.tasks) {
				let n = {
					id: F("si"),
					category: "task",
					text: t,
					isPrivate: !1,
					done: !1,
					syncedToWorkspace: !1,
					source: "action",
					createdAt: o
				};
				n.syncedToWorkspace = Qt(e.current, n, r), a.push(n);
			}
			let s = n.questions ? [...i.questions, ...n.questions.filter((e) => !i.questions.some((t) => t.question.toLowerCase() === e.question.toLowerCase())).map((e) => ({
				id: F("q-ai"),
				question: e.question,
				sourceCode: e.sourceCode,
				hint: e.hint,
				answer: e.answer || "",
				isCustom: !0
			}))] : i.questions.map((e) => n.selectedAnswer && e.id === n.selectedAnswer.questionId ? {
				...e,
				answer: n.selectedAnswer.answer
			} : e);
			return {
				...i,
				structuredItems: [...a, ...i.structuredItems],
				questions: s,
				followUp: n.followUpDraft ? n.followUpDraft : i.followUp,
				records: {
					...i.records,
					risks: n.historyNote ? [i.records.risks, n.historyNote].filter(Boolean).join("\n\n") : i.records.risks,
					verification: n.referenceNote ? [i.records.verification, n.referenceNote].filter(Boolean).join("\n\n") : i.records.verification
				},
				actionDrafts: i.actionDrafts.map((e) => e.id === t.id ? {
					...e,
					applied: !0
				} : e)
			};
		}), D("success", `Applied “${t.title}” to active session.`);
	}, Tt = (0, x.useCallback)((t) => {
		let n = (t.company || "").trim().toLowerCase(), r = (t.position || "").trim().toLowerCase(), i = Fe.current.sessions.find((e) => t.id && e.linkedAppId === t.id || n && r && e.company.trim().toLowerCase() === n && e.position.trim().toLowerCase() === r);
		if (i) s((e) => ({
			...e,
			activeSessionId: i.id,
			sessions: e.sessions.map((e) => e.id === i.id ? {
				...e,
				location: t.location || e.location,
				jobPosting: t.description || e.jobPosting,
				updatedAt: (/* @__PURE__ */ new Date()).toISOString()
			} : e)
		})), D("info", `Switched to interview session: ${i.position || i.company}.`);
		else {
			let e = Wt({
				company: t.company,
				position: t.position,
				location: t.location || "",
				jobPosting: t.description || "",
				linkedAppId: t.id,
				linkedSource: t.source || "application"
			});
			s((t) => ({
				...t,
				activeSessionId: e.id,
				sessions: [e, ...t.sessions]
			})), D("success", `Created interview session for ${t.position} at ${t.company}.`);
		}
		a.current = !0, e.current.syncTargetSettings({
			companyName: t.company,
			jobTitle: t.position,
			...t.location ? { location: t.location } : {},
			...t.description ? { jobPosting: t.description } : {}
		}), window.setTimeout(() => {
			a.current = !1;
		}, 80);
	}, [e, D]);
	(0, x.useEffect)(() => {
		t.current = {
			notifyTargetSettings: (e) => {
				a.current = !0, s((t) => ({
					...t,
					sessions: t.sessions.map((n) => n.id !== t.activeSessionId || n.company === e.companyName && n.position === e.jobTitle && n.location === e.location && n.jobPosting === e.jobPosting ? n : {
						...n,
						company: e.companyName,
						position: e.jobTitle,
						location: e.location,
						jobPosting: e.jobPosting,
						updatedAt: (/* @__PURE__ */ new Date()).toISOString()
					})
				})), window.setTimeout(() => {
					a.current = !1;
				}, 50);
			},
			runAction: (t) => {
				let n = Fe.current.sessions.find((e) => e.id === Fe.current.activeSessionId) || Fe.current.sessions[0];
				if (!n) return;
				if (t === "save-session") {
					let t = Jt(Fe.current, e.current);
					D(t.ok ? "success" : "error", t.ok ? "Interview session saved." : "Save failed.");
					return;
				}
				if (t === "export-notes") {
					an(`interview-${(n.company || n.position || "session").toLowerCase().replace(/[^a-z0-9]+/g, "-")}-employer-safe.md`, nn(n, "employer-safe")), D("success", "Exported employer-safe interview notes.");
					return;
				}
				he(t);
				let r = $t(e.current);
				p(r), fn(t, n, r, Be.current).then((e) => {
					s((t) => ({
						...t,
						sessions: t.sessions.map((n) => n.id === t.activeSessionId ? {
							...n,
							tab: e.targetTab || n.tab,
							actionDrafts: [e, ...n.actionDrafts].slice(0, 12),
							updatedAt: (/* @__PURE__ */ new Date()).toISOString()
						} : n)
					})), xe(e.id), D("success", e.source === "ai" ? `${e.title} generated via ${e.providerLabel}.` : `${e.title} drafted locally from workspace data.`);
				}).finally(() => he(null));
			},
			getExportSnapshot: (e = "employer-safe") => {
				let t = Fe.current.sessions.find((e) => e.id === Fe.current.activeSessionId) || Fe.current.sessions[0];
				return {
					title: `${t.position || "Interview"} — ${t.company || "Workspace"}`,
					markdown: nn(t, e),
					json: rn(t, e),
					company: t.company,
					position: t.position,
					employerSafe: e === "employer-safe"
				};
			},
			openJobSession: Tt,
			setActiveVisible: (t) => {
				t ? p($t(e.current)) : Re.current.focusMode && r.current && (e.current.setOuterPanelsCollapsed(r.current), r.current = null, d((e) => ({
					...e,
					focusMode: !1
				})));
			}
		};
	}, [
		e,
		t,
		D,
		Tt
	]);
	let Et = (t) => {
		let n = O.questions.find((e) => e.id === O.selectedQuestionId) || O.questions[0];
		switch (t) {
			case "canvas": return /* @__PURE__ */ (0, L.jsx)(hn, {
				canvas: O.canvas,
				sessionLabel: [O.position, O.company].filter(Boolean).join(" · "),
				onChange: (e) => A((t) => ({
					...t,
					canvas: e
				})),
				onConvertNote: qe,
				onNotify: D
			});
			case "resume": return /* @__PURE__ */ (0, L.jsx)(_n, {
				snapshot: f,
				selectedResumeId: O.selectedResumeId,
				onSelectResume: (e) => A((t) => ({
					...t,
					selectedResumeId: e
				})),
				onOpenCareerDoc: () => e.current.openTab("resume"),
				onCopy: Ge,
				onNotify: D
			});
			case "portfolio": return /* @__PURE__ */ (0, L.jsx)(vn, {
				snapshot: f,
				pinnedIds: O.pinnedProjectIds,
				onTogglePin: (e) => A((t) => ({
					...t,
					pinnedProjectIds: t.pinnedProjectIds.includes(e) ? t.pinnedProjectIds.filter((t) => t !== e) : [...t.pinnedProjectIds, e]
				})),
				onOpenPortfolioTab: () => e.current.openTab("portfolio"),
				onCopy: Ge,
				onNotify: D
			});
			case "knowledge": return /* @__PURE__ */ (0, L.jsx)(yn, {
				sections: k,
				initialCode: O.tab === "Question & answer bank" || O.tab === "Practice" ? n?.sourceCode : at[O.tab],
				onOpenFullLibrary: () => A((e) => ({
					...e,
					tab: "Knowledge base"
				})),
				onInsertFollowUp: (e) => {
					A((t) => ({
						...t,
						tab: "Follow-up",
						followUp: t.followUp.trim() ? `${t.followUp.trim()}\n\n${e}` : e
					})), D("success", "Appended guidance into Follow-up draft.");
				}
			});
			case "notebook": return /* @__PURE__ */ (0, L.jsx)(bn, {
				session: O,
				onUpdateRecord: (e, t) => A((n) => ({
					...n,
					records: {
						...n.records,
						[e]: t
					}
				})),
				onSendToCanvas: (e, t) => {
					let n = O.canvas.notes.length % 6 * 24, r = {
						id: F("cn"),
						kind: "sticky",
						category: t ? "General" : "Follow-up",
						text: e,
						x: 48 + n,
						y: 48 + n,
						w: 220,
						h: 120
					};
					A((e) => ({
						...e,
						canvas: {
							...e.canvas,
							notes: [...e.canvas.notes, r]
						}
					})), Ye("Canvas"), D("success", "Added note to visual Canvas.");
				},
				onAddTask: (e) => {
					Ke("task", e, { syncTask: !0 }), D("success", "Task added and synced to Career Engine.");
				},
				onCopy: Ge
			});
		}
	}, P = ut.filter((e) => c.places[e] === "dock-left"), Dt = ut.filter((e) => c.places[e] === "dock-bottom"), Ot = ut.filter((e) => c.places[e] === "float" || c.maximized === e), kt = le && P.includes(le) ? le : P[0] || null, At = fe && Dt.includes(fe) ? fe : Dt[0] || null, jt = (0, x.useMemo)(() => {
		let e = [...pt];
		return c.places.resume === "dock-right" && !e.includes("Resume") && e.push("Resume"), c.places.portfolio === "dock-right" && !e.includes("Portfolio") && e.push("Portfolio"), e;
	}, [c.places.portfolio, c.places.resume]), Mt = Cn[c.rightTab], Nt = O.actionDrafts.find((e) => e.id === _e) || null, Pt = O.tab === "Question & answer bank" || O.tab === "Practice" ? O.questions.find((e) => e.id === O.selectedQuestionId)?.sourceCode || "11.08" : at[O.tab], Ft = xt(k, Pt), It = O.structuredItems.filter((e) => e.category === "task");
	return /* @__PURE__ */ (0, L.jsxs)("div", {
		className: "iw-root relative flex flex-col w-full h-full overflow-hidden bg-[#141619] text-[#ECEFF4]",
		onClick: () => {
			v && y(!1), te && ne(!1), S && re(!1);
		},
		children: [
			/* @__PURE__ */ (0, L.jsxs)("header", {
				className: "flex flex-wrap items-center justify-between gap-2 px-3 py-2 border-b border-[#2B3038] bg-[#181B20] shrink-0",
				children: [/* @__PURE__ */ (0, L.jsxs)("div", {
					className: "flex items-center gap-2 min-w-0 flex-1",
					children: [
						/* @__PURE__ */ (0, L.jsx)("button", {
							type: "button",
							onClick: () => d((e) => ({
								...e,
								navCollapsed: !e.navCollapsed
							})),
							"aria-expanded": !u.navCollapsed,
							title: u.navCollapsed ? "Show interview sidebar" : "Hide interview sidebar",
							className: "h-8 w-8 rounded bg-[#22262C] hover:bg-[#2B3038] border border-[#323842] text-[#A6AFBC] hover:text-white flex items-center justify-center shrink-0 cursor-pointer",
							children: u.navCollapsed ? /* @__PURE__ */ (0, L.jsx)(we, { className: "w-4 h-4" }) : /* @__PURE__ */ (0, L.jsx)(Ce, { className: "w-4 h-4" })
						}),
						/* @__PURE__ */ (0, L.jsxs)("div", {
							className: "relative shrink-0",
							onClick: (e) => e.stopPropagation(),
							children: [/* @__PURE__ */ (0, L.jsxs)("button", {
								type: "button",
								onClick: () => {
									y((e) => !e), ne(!1), re(!1);
								},
								className: "h-8 px-2.5 rounded bg-[#22262C] hover:bg-[#2B3038] border border-[#323842] text-[12px] font-medium text-[#ECEFF4] flex items-center gap-1.5 whitespace-nowrap cursor-pointer",
								children: [/* @__PURE__ */ (0, L.jsxs)("span", { children: [
									"Sessions (",
									o.sessions.length,
									")"
								] }), /* @__PURE__ */ (0, L.jsx)(ie, { className: "w-3.5 h-3.5 text-[#7F8998]" })]
							}), v && /* @__PURE__ */ (0, L.jsxs)("div", {
								className: "absolute left-0 top-9 z-50 w-72 rounded-md bg-[#1B1E23] border border-[#343B46] shadow-2xl overflow-hidden",
								children: [/* @__PURE__ */ (0, L.jsxs)("div", {
									className: "flex items-center justify-between px-3 py-2 border-b border-[#2B3038]",
									children: [/* @__PURE__ */ (0, L.jsx)("span", {
										className: "text-[11.5px] font-medium text-[#9AA4B2]",
										children: "Saved interviews"
									}), /* @__PURE__ */ (0, L.jsxs)("button", {
										type: "button",
										onClick: () => {
											let t = e.current.getTargetSettings(), n = Wt({
												company: t.companyName,
												position: t.jobTitle,
												location: t.location,
												jobPosting: t.jobPosting,
												linkedSource: "manual"
											});
											s((e) => ({
												...e,
												activeSessionId: n.id,
												sessions: [n, ...e.sessions]
											})), y(!1), D("success", "Started new interview session.");
										},
										className: "text-[11.5px] text-[#34D399] hover:underline flex items-center gap-1 cursor-pointer",
										children: [/* @__PURE__ */ (0, L.jsx)(je, { className: "w-3 h-3" }), /* @__PURE__ */ (0, L.jsx)("span", { children: "New session" })]
									})]
								}), /* @__PURE__ */ (0, L.jsx)("div", {
									className: "max-h-64 overflow-y-auto divide-y divide-[#252A32]",
									children: o.sessions.map((t) => {
										let n = t.id === O.id, r = qt(t);
										return /* @__PURE__ */ (0, L.jsxs)("div", {
											className: `px-3 py-2 flex items-center justify-between gap-2 ${n ? "bg-[#22262C]" : "hover:bg-[#1F2329]"}`,
											children: [/* @__PURE__ */ (0, L.jsxs)("button", {
												type: "button",
												onClick: () => {
													s((e) => ({
														...e,
														activeSessionId: t.id
													})), xe(null), y(!1), a.current = !0, e.current.syncTargetSettings({
														companyName: t.company,
														jobTitle: t.position,
														location: t.location,
														jobPosting: t.jobPosting
													}), window.setTimeout(() => {
														a.current = !1;
													}, 60);
												},
												className: "flex-1 min-w-0 text-left cursor-pointer",
												children: [/* @__PURE__ */ (0, L.jsx)("div", {
													className: "text-[12.5px] font-medium text-[#ECEFF4] truncate",
													children: t.position || "Untitled role"
												}), /* @__PURE__ */ (0, L.jsxs)("div", {
													className: "text-[11px] text-[#7F8998] truncate iw-mono tabular-nums",
													children: [
														t.company || "No company",
														" · ",
														r.prepPct,
														"% prep",
														r.fitPct === null ? "" : ` · ${r.fitPct}% fit`
													]
												})]
											}), o.sessions.length > 1 && (b === t.id ? /* @__PURE__ */ (0, L.jsx)("button", {
												type: "button",
												onClick: () => {
													s((e) => {
														let n = e.sessions.filter((e) => e.id !== t.id);
														return {
															...e,
															sessions: n,
															activeSessionId: e.activeSessionId === t.id ? n[0].id : e.activeSessionId
														};
													}), ee(null), D("info", "Deleted interview session.");
												},
												className: "px-2 py-0.5 rounded bg-[#7A3139] text-[10.5px] text-white cursor-pointer",
												children: "Delete"
											}) : /* @__PURE__ */ (0, L.jsx)("button", {
												type: "button",
												onClick: () => ee(t.id),
												"aria-label": "Delete session",
												className: "p-1 text-[#7F8998] hover:text-[#F598A1] cursor-pointer",
												children: /* @__PURE__ */ (0, L.jsx)(Ie, { className: "w-3.5 h-3.5" })
											}))]
										}, t.id);
									})
								})]
							})]
						}),
						/* @__PURE__ */ (0, L.jsx)("input", {
							type: "text",
							"aria-label": "Company",
							value: O.company,
							onChange: (e) => We("company", e.target.value),
							placeholder: "Company",
							className: "h-8 min-w-[110px] max-w-[200px] flex-1 px-2.5 rounded bg-[#141619] border border-[#2F3540] text-[12.5px] text-[#ECEFF4] placeholder:text-[#66707F] focus-visible:outline-none focus-visible:border-[#10B981]"
						}),
						/* @__PURE__ */ (0, L.jsx)("input", {
							type: "text",
							"aria-label": "Position",
							value: O.position,
							onChange: (e) => We("position", e.target.value),
							placeholder: "Position",
							className: "h-8 min-w-[120px] max-w-[220px] flex-1 px-2.5 rounded bg-[#141619] border border-[#2F3540] text-[12.5px] text-[#ECEFF4] placeholder:text-[#66707F] focus-visible:outline-none focus-visible:border-[#10B981]"
						}),
						/* @__PURE__ */ (0, L.jsx)("input", {
							type: "date",
							"aria-label": "Interview date",
							value: O.date,
							onChange: (e) => We("date", e.target.value),
							className: "h-8 px-2 rounded bg-[#141619] border border-[#2F3540] text-[12px] text-[#DCE1E9] iw-mono shrink-0 focus-visible:outline-none focus-visible:border-[#10B981]"
						})
					]
				}), /* @__PURE__ */ (0, L.jsxs)("div", {
					className: "flex items-center gap-1.5 shrink-0",
					children: [
						/* @__PURE__ */ (0, L.jsxs)("div", {
							className: "relative",
							onClick: (e) => e.stopPropagation(),
							children: [/* @__PURE__ */ (0, L.jsxs)("button", {
								type: "button",
								onClick: () => {
									ne((e) => !e), y(!1), re(!1);
								},
								className: "h-8 px-2.5 rounded bg-[#22262C] hover:bg-[#2B3038] border border-[#323842] text-[12px] text-[#DCE1E9] flex items-center gap-1.5 whitespace-nowrap cursor-pointer",
								children: [/* @__PURE__ */ (0, L.jsx)(ge, { className: "w-3.5 h-3.5 text-[#34D399]" }), /* @__PURE__ */ (0, L.jsx)("span", { children: "Presets" })]
							}), te && /* @__PURE__ */ (0, L.jsxs)("div", {
								className: "absolute right-0 top-9 z-50 w-72 rounded-md bg-[#1B1E23] border border-[#343B46] shadow-2xl py-1",
								children: [
									gt.map((e) => /* @__PURE__ */ (0, L.jsxs)("button", {
										type: "button",
										onClick: () => et(e.id),
										className: "w-full px-3 py-2 text-left hover:bg-[#262B33] cursor-pointer",
										children: [/* @__PURE__ */ (0, L.jsx)("div", {
											className: "text-[12.5px] font-medium text-[#ECEFF4]",
											children: e.label
										}), /* @__PURE__ */ (0, L.jsx)("div", {
											className: "text-[11px] text-[#7F8998]",
											children: e.description
										})]
									}, e.id)),
									/* @__PURE__ */ (0, L.jsx)("div", { className: "my-1 border-t border-[#2B3038]" }),
									/* @__PURE__ */ (0, L.jsxs)("button", {
										type: "button",
										onClick: () => {
											ne(!1), tt();
										},
										className: "w-full px-3 py-1.5 text-left text-[12px] text-[#A6AFBC] hover:bg-[#262B33] hover:text-white flex items-center gap-1.5 cursor-pointer",
										children: [/* @__PURE__ */ (0, L.jsx)(E, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, L.jsx)("span", { children: "Restore default layout" })]
									})
								]
							})]
						}),
						/* @__PURE__ */ (0, L.jsx)("button", {
							type: "button",
							onClick: () => Qe(!u.focusMode),
							className: `h-8 px-2.5 rounded border text-[12px] font-medium whitespace-nowrap cursor-pointer transition-colors ${u.focusMode ? "bg-[#10B981]/20 border-[#10B981] text-[#34D399]" : "bg-[#22262C] hover:bg-[#2B3038] border-[#323842] text-[#DCE1E9]"}`,
							title: "Collapse or restore outer Target Settings and Action Desk panels",
							children: u.focusMode ? "Exit focus" : "Focus"
						}),
						/* @__PURE__ */ (0, L.jsxs)("div", {
							className: "relative",
							onClick: (e) => e.stopPropagation(),
							children: [/* @__PURE__ */ (0, L.jsxs)("button", {
								type: "button",
								onClick: () => {
									re((e) => !e), ne(!1), y(!1);
								},
								className: "h-8 px-2.5 rounded bg-[#22262C] hover:bg-[#2B3038] border border-[#323842] text-[12px] text-[#DCE1E9] flex items-center gap-1 whitespace-nowrap cursor-pointer",
								children: [/* @__PURE__ */ (0, L.jsx)(ce, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, L.jsx)("span", { children: "Export" })]
							}), S && /* @__PURE__ */ (0, L.jsxs)("div", {
								className: "absolute right-0 top-9 z-50 w-64 rounded-md bg-[#1B1E23] border border-[#343B46] shadow-2xl py-1",
								children: [
									/* @__PURE__ */ (0, L.jsx)("div", {
										className: "px-3 py-1 text-[11px] text-[#34D399]",
										children: "Employer-safe (private excluded)"
									}),
									/* @__PURE__ */ (0, L.jsx)("button", {
										type: "button",
										onClick: () => yt("safe-md"),
										className: "w-full px-3 py-1.5 text-left text-[12px] text-[#ECEFF4] hover:bg-[#262B33] cursor-pointer",
										children: "Brief as Markdown (.md)"
									}),
									/* @__PURE__ */ (0, L.jsx)("button", {
										type: "button",
										onClick: () => yt("safe-json"),
										className: "w-full px-3 py-1.5 text-left text-[12px] text-[#ECEFF4] hover:bg-[#262B33] cursor-pointer",
										children: "Structured JSON (.json)"
									}),
									/* @__PURE__ */ (0, L.jsx)("div", { className: "my-1 border-t border-[#2B3038]" }),
									/* @__PURE__ */ (0, L.jsx)("div", {
										className: "px-3 py-1 text-[11px] text-[#F598A1]",
										children: "Internal backup (includes private)"
									}),
									/* @__PURE__ */ (0, L.jsx)("button", {
										type: "button",
										onClick: () => yt("internal-md"),
										className: "w-full px-3 py-1.5 text-left text-[12px] text-[#ECEFF4] hover:bg-[#262B33] cursor-pointer",
										children: "Full session Markdown (.md)"
									}),
									/* @__PURE__ */ (0, L.jsx)("button", {
										type: "button",
										onClick: () => yt("internal-json"),
										className: "w-full px-3 py-1.5 text-left text-[12px] text-[#ECEFF4] hover:bg-[#262B33] cursor-pointer",
										children: "Full session JSON (.json)"
									})
								]
							})]
						}),
						/* @__PURE__ */ (0, L.jsx)("button", {
							type: "button",
							onClick: () => d((e) => ({
								...e,
								rightCollapsed: !e.rightCollapsed
							})),
							"aria-expanded": !u.rightCollapsed,
							title: u.rightCollapsed ? "Show right dock" : "Hide right dock",
							className: "h-8 w-8 rounded bg-[#22262C] hover:bg-[#2B3038] border border-[#323842] text-[#A6AFBC] hover:text-white flex items-center justify-center shrink-0 cursor-pointer",
							children: u.rightCollapsed ? /* @__PURE__ */ (0, L.jsx)(w, { className: "w-4 h-4" }) : /* @__PURE__ */ (0, L.jsx)(Ee, { className: "w-4 h-4" })
						})
					]
				})]
			}),
			/* @__PURE__ */ (0, L.jsxs)("div", {
				className: "flex flex-wrap items-center justify-between gap-3 px-3 py-1.5 border-b border-[#2B3038] bg-[#16191D] shrink-0",
				children: [/* @__PURE__ */ (0, L.jsx)("div", {
					role: "tablist",
					"aria-label": "Interview operating modes",
					className: "flex items-center gap-0.5 p-0.5 rounded bg-[#111316] border border-[#262B33] overflow-x-auto max-w-full",
					children: rt.map((e) => /* @__PURE__ */ (0, L.jsx)("button", {
						type: "button",
						role: "tab",
						"aria-selected": O.mode === e,
						onClick: () => $e(e),
						className: `px-2.5 py-1 rounded text-[12px] whitespace-nowrap shrink-0 cursor-pointer transition-colors ${O.mode === e ? "bg-[#242932] text-[#34D399] font-medium" : "text-[#9AA4B2] hover:text-[#ECEFF4]"}`,
						children: e
					}, e))
				}), /* @__PURE__ */ (0, L.jsxs)("div", {
					className: "flex items-center gap-4 text-[12px] iw-mono tabular-nums overflow-x-auto",
					children: [
						/* @__PURE__ */ (0, L.jsxs)("div", {
							className: "whitespace-nowrap",
							children: [/* @__PURE__ */ (0, L.jsx)("span", {
								className: "text-[#7F8998] mr-1.5",
								children: "Prep"
							}), /* @__PURE__ */ (0, L.jsxs)("span", {
								className: "font-semibold text-[#ECEFF4]",
								children: [Ue.prepPct, "%"]
							})]
						}),
						/* @__PURE__ */ (0, L.jsx)("span", {
							className: "text-[#2F3540]",
							"aria-hidden": "true",
							children: "·"
						}),
						/* @__PURE__ */ (0, L.jsxs)("div", {
							className: "whitespace-nowrap",
							children: [/* @__PURE__ */ (0, L.jsx)("span", {
								className: "text-[#7F8998] mr-1.5",
								children: "Answers"
							}), /* @__PURE__ */ (0, L.jsxs)("span", {
								className: "font-semibold text-[#ECEFF4]",
								children: [
									Ue.answeredCount,
									"/",
									Ue.questionTotal
								]
							})]
						}),
						/* @__PURE__ */ (0, L.jsx)("span", {
							className: "text-[#2F3540]",
							"aria-hidden": "true",
							children: "·"
						}),
						/* @__PURE__ */ (0, L.jsxs)("div", {
							className: "whitespace-nowrap",
							children: [/* @__PURE__ */ (0, L.jsx)("span", {
								className: "text-[#7F8998] mr-1.5",
								children: "Fit"
							}), /* @__PURE__ */ (0, L.jsx)("span", {
								className: "font-semibold text-[#34D399]",
								children: Ue.fitPct === null ? "—" : `${Ue.fitPct}%`
							})]
						}),
						/* @__PURE__ */ (0, L.jsx)("span", {
							className: "text-[#2F3540]",
							"aria-hidden": "true",
							children: "·"
						}),
						/* @__PURE__ */ (0, L.jsxs)("div", {
							className: "whitespace-nowrap",
							children: [/* @__PURE__ */ (0, L.jsx)("span", {
								className: "text-[#7F8998] mr-1.5",
								children: "Guide"
							}), /* @__PURE__ */ (0, L.jsx)("span", {
								className: "font-semibold text-[#ECEFF4]",
								children: k.length
							})]
						})
					]
				})]
			}),
			/* @__PURE__ */ (0, L.jsxs)("div", {
				ref: n,
				className: "relative flex-1 min-h-0 flex flex-col overflow-hidden",
				children: [
					/* @__PURE__ */ (0, L.jsxs)("div", {
						className: "flex-1 min-h-0 flex overflow-hidden",
						children: [
							!u.navCollapsed && /* @__PURE__ */ (0, L.jsxs)(L.Fragment, { children: [/* @__PURE__ */ (0, L.jsx)("nav", {
								"aria-label": "Interview workspace sections",
								style: { width: c.navWidth },
								className: "shrink-0 overflow-y-auto border-r border-[#2B3038] bg-[#16191D] py-3 px-2.5 space-y-4",
								children: nt.map((e) => {
									let t = !!u.groups[e.label];
									return /* @__PURE__ */ (0, L.jsxs)("div", { children: [/* @__PURE__ */ (0, L.jsxs)("button", {
										type: "button",
										onClick: () => d((n) => ({
											...n,
											groups: {
												...n.groups,
												[e.label]: !t
											}
										})),
										"aria-expanded": !t,
										className: "w-full flex items-center justify-between px-2 py-1 text-[11.5px] font-medium text-[#7F8998] hover:text-[#DCE1E9] cursor-pointer",
										children: [/* @__PURE__ */ (0, L.jsx)("span", { children: e.label }), t ? /* @__PURE__ */ (0, L.jsx)(oe, { className: "w-3.5 h-3.5" }) : /* @__PURE__ */ (0, L.jsx)(ie, { className: "w-3.5 h-3.5" })]
									}), !t && /* @__PURE__ */ (0, L.jsx)("div", {
										className: "mt-1 space-y-0.5",
										children: e.items.map((e) => {
											let t = O.tab === e;
											return /* @__PURE__ */ (0, L.jsx)("button", {
												type: "button",
												onClick: () => A((t) => ({
													...t,
													tab: e
												})),
												className: `w-full text-left px-2.5 py-1.5 rounded text-[12.5px] truncate cursor-pointer transition-colors ${t ? "bg-[#10B981]/14 text-[#34D399] font-medium" : "text-[#B4BCC8] hover:bg-[#1E2228] hover:text-[#ECEFF4]"}`,
												children: e
											}, e);
										})
									})] }, e.label);
								})
							}), /* @__PURE__ */ (0, L.jsx)("div", {
								role: "separator",
								"aria-orientation": "vertical",
								title: "Drag to resize sidebar",
								onPointerDown: (e) => {
									N.current = {
										kind: "nav-split",
										sx: e.clientX,
										ow: c.navWidth
									};
								},
								className: "w-1 shrink-0 cursor-col-resize bg-transparent hover:bg-[#10B981]/50 transition-colors"
							})] }),
							kt && /* @__PURE__ */ (0, L.jsxs)("section", {
								"aria-label": "Left dock",
								style: { width: Math.min(c.leftDockWidth, Math.round(g.w * .36)) },
								className: "shrink-0 flex flex-col border-r border-[#2B3038] bg-[#181B20] overflow-hidden",
								children: [/* @__PURE__ */ (0, L.jsxs)("div", {
									className: "flex items-center justify-between gap-1 px-2 py-1.5 border-b border-[#2B3038]",
									children: [/* @__PURE__ */ (0, L.jsx)("div", {
										className: "flex items-center gap-1 overflow-x-auto",
										children: P.map((e) => /* @__PURE__ */ (0, L.jsx)("button", {
											type: "button",
											onClick: () => de(e),
											className: `px-2 py-0.5 rounded text-[11.5px] whitespace-nowrap cursor-pointer ${kt === e ? "bg-[#252A32] text-[#34D399] font-medium" : "text-[#9AA4B2] hover:text-white"}`,
											children: dt[e]
										}, e))
									}), /* @__PURE__ */ (0, L.jsxs)("div", {
										className: "flex items-center gap-0.5 shrink-0",
										children: [
											/* @__PURE__ */ (0, L.jsx)("button", {
												type: "button",
												title: "Float window",
												onClick: () => M(kt, "float"),
												className: "p-1 text-[#8E98A8] hover:text-white cursor-pointer",
												children: /* @__PURE__ */ (0, L.jsx)(ue, { className: "w-3 h-3" })
											}),
											/* @__PURE__ */ (0, L.jsx)("button", {
												type: "button",
												title: "Dock right",
												onClick: () => M(kt, "dock-right"),
												className: "p-1 text-[#8E98A8] hover:text-white cursor-pointer",
												children: /* @__PURE__ */ (0, L.jsx)(T, { className: "w-3 h-3" })
											}),
											/* @__PURE__ */ (0, L.jsx)("button", {
												type: "button",
												title: "Close",
												onClick: () => M(kt, "closed"),
												className: "p-1 text-[#8E98A8] hover:text-white cursor-pointer",
												children: /* @__PURE__ */ (0, L.jsx)(ze, { className: "w-3.5 h-3.5" })
											})
										]
									})]
								}), /* @__PURE__ */ (0, L.jsx)("div", {
									className: "flex-1 min-h-0 overflow-hidden",
									children: Et(kt)
								})]
							}),
							!c.rightMaximized && /* @__PURE__ */ (0, L.jsxs)("main", {
								className: "flex-1 min-w-0 overflow-y-auto p-4 md:p-5 space-y-4",
								children: [
									/* @__PURE__ */ (0, L.jsxs)("div", {
										className: "flex flex-wrap items-baseline justify-between gap-2",
										children: [/* @__PURE__ */ (0, L.jsxs)("div", { children: [/* @__PURE__ */ (0, L.jsx)("h2", {
											className: "text-[19px] font-semibold tracking-[-0.01em] text-[#ECEFF4] iw-display",
											children: O.tab
										}), /* @__PURE__ */ (0, L.jsxs)("p", {
											className: "text-[12px] text-[#7F8998] mt-0.5",
											children: [
												O.position || "Target position",
												O.company ? ` · ${O.company}` : "",
												O.location ? ` · ${O.location}` : ""
											]
										})] }), me && /* @__PURE__ */ (0, L.jsx)("span", {
											className: "text-[12px] text-[#34D399]",
											children: "Preparing structured draft…"
										})]
									}),
									Nt && /* @__PURE__ */ (0, L.jsxs)("section", {
										className: "rounded-md bg-[#1B1E23] border border-[#10B981]/50 p-4 space-y-2.5",
										children: [/* @__PURE__ */ (0, L.jsxs)("div", {
											className: "flex flex-wrap items-start justify-between gap-2",
											children: [/* @__PURE__ */ (0, L.jsxs)("div", { children: [/* @__PURE__ */ (0, L.jsx)("h3", {
												className: "text-[14px] font-semibold text-[#ECEFF4]",
												children: Nt.title
											}), /* @__PURE__ */ (0, L.jsxs)("p", {
												className: "text-[11.5px] text-[#8E98A8] mt-0.5",
												children: [
													Nt.providerLabel,
													" · ",
													Nt.summary
												]
											})] }), /* @__PURE__ */ (0, L.jsxs)("div", {
												className: "flex items-center gap-1.5 shrink-0",
												children: [
													Nt.applyPayload && /* @__PURE__ */ (0, L.jsxs)("button", {
														type: "button",
														disabled: Nt.applied,
														onClick: () => wt(Nt),
														className: "h-7 px-2.5 rounded bg-[#2563EB] hover:bg-[#3B82F6] disabled:opacity-50 text-[11.5px] font-medium text-white flex items-center gap-1 cursor-pointer whitespace-nowrap",
														children: [/* @__PURE__ */ (0, L.jsx)(C, { className: "w-3 h-3" }), /* @__PURE__ */ (0, L.jsx)("span", { children: Nt.applied ? "Applied" : "Apply to session" })]
													}),
													/* @__PURE__ */ (0, L.jsxs)("button", {
														type: "button",
														onClick: () => Ge(Nt.markdown, `Copied ${Nt.title}.`),
														className: "h-7 px-2 rounded bg-[#22262C] hover:bg-[#2B3038] border border-[#343B46] text-[11.5px] text-[#DCE1E9] flex items-center gap-1 cursor-pointer",
														children: [/* @__PURE__ */ (0, L.jsx)(se, { className: "w-3 h-3" }), /* @__PURE__ */ (0, L.jsx)("span", { children: "Copy" })]
													}),
													/* @__PURE__ */ (0, L.jsxs)("button", {
														type: "button",
														onClick: () => e.current.sendToAiChat(`Refine this ${Nt.title} for ${O.position || "my target role"} at ${O.company || "the employer"} using only verified details.`, Nt.markdown),
														className: "h-7 px-2 rounded bg-[#22262C] hover:bg-[#2B3038] border border-[#343B46] text-[11.5px] text-[#34D399] flex items-center gap-1 cursor-pointer whitespace-nowrap",
														children: [/* @__PURE__ */ (0, L.jsx)(Ne, { className: "w-3 h-3" }), /* @__PURE__ */ (0, L.jsx)("span", { children: "AI Chat" })]
													}),
													/* @__PURE__ */ (0, L.jsx)("button", {
														type: "button",
														onClick: () => xe(null),
														"aria-label": "Dismiss draft",
														className: "h-7 w-7 rounded hover:bg-[#262B33] text-[#8E98A8] hover:text-white flex items-center justify-center cursor-pointer",
														children: /* @__PURE__ */ (0, L.jsx)(ze, { className: "w-3.5 h-3.5" })
													})
												]
											})]
										}), /* @__PURE__ */ (0, L.jsx)("pre", {
											className: "p-3 rounded bg-[#141619] border border-[#252A32] text-[12.5px] leading-[1.6] text-[#D2D8E0] whitespace-pre-wrap max-h-60 overflow-y-auto font-sans",
											children: Nt.markdown
										})]
									}),
									/* @__PURE__ */ (0, L.jsx)(xn, {
										session: O,
										snapshot: f,
										sections: k,
										checklists: Ve,
										templates: He,
										knowledgeTitle: o.knowledgeTitle,
										knowledgeVersions: o.knowledgeVersions,
										references: o.references,
										collapsedCards: u.cards,
										onToggleCard: (e) => d((t) => ({
											...t,
											cards: {
												...t.cards,
												[e]: !t.cards[e]
											}
										})),
										onUpdateSession: A,
										onAddStructuredItem: Ke,
										onToggleTaskDone: (e) => A((t) => ({
											...t,
											structuredItems: t.structuredItems.map((t) => t.id === e ? {
												...t,
												done: !t.done
											} : t)
										})),
										onRemoveStructuredItem: (e) => A((t) => ({
											...t,
											structuredItems: t.structuredItems.filter((t) => t.id !== e)
										})),
										onSyncTaskNow: (t) => {
											let n = [O.position, O.company].filter(Boolean).join(" @ ");
											Qt(e.current, t, n) && (A((e) => ({
												...e,
												structuredItems: e.structuredItems.map((e) => e.id === t.id ? {
													...e,
													syncedToWorkspace: !0
												} : e)
											})), D("success", "Task synced to Career Engine workspace."));
										},
										onImportKnowledge: ct,
										onSaveKnowledgeSnapshot: lt,
										onRestoreKnowledgeVersion: mt,
										onDeleteKnowledgeVersion: ht,
										onInsertTemplate: _t,
										onAddReference: (e) => {
											s((t) => ({
												...t,
												references: [{
													...e,
													id: F("ref")
												}, ...t.references]
											})), D("success", `Saved reference ${e.name}.`);
										},
										onUpdateReferenceStatus: (e, t) => s((n) => ({
											...n,
											references: n.references.map((n) => n.id === e ? {
												...n,
												consentStatus: t
											} : n)
										})),
										onRemoveReference: (e) => s((t) => ({
											...t,
											references: t.references.filter((t) => t.id !== e)
										})),
										onCopy: Ge,
										onExportEmployerSafe: () => yt("safe-md"),
										onOpenWindow: Je,
										onOpenJobSession: (e) => Tt({
											id: e.id,
											company: e.company,
											position: e.position,
											location: e.location,
											description: e.description,
											source: e.kind
										})
									})
								]
							}),
							!u.rightCollapsed && /* @__PURE__ */ (0, L.jsxs)(L.Fragment, { children: [!c.rightMaximized && /* @__PURE__ */ (0, L.jsx)("div", {
								role: "separator",
								"aria-orientation": "vertical",
								title: "Drag to resize right dock",
								onPointerDown: (e) => {
									N.current = {
										kind: "right-split",
										sx: e.clientX,
										ow: c.rightWidth
									};
								},
								className: "w-1 shrink-0 cursor-col-resize bg-transparent hover:bg-[#10B981]/50 transition-colors"
							}), /* @__PURE__ */ (0, L.jsxs)("aside", {
								"aria-label": "Contextual interview dock",
								style: c.rightMaximized ? void 0 : { width: Math.min(c.rightWidth, Math.max(260, g.w - 260)) },
								className: `${c.rightMaximized ? "flex-1" : "shrink-0"} flex flex-col border-l border-[#2B3038] bg-[#181B20] overflow-hidden`,
								children: [
									/* @__PURE__ */ (0, L.jsxs)("div", {
										className: "flex items-center justify-between gap-2 px-2.5 py-1.5 border-b border-[#2B3038] shrink-0",
										children: [/* @__PURE__ */ (0, L.jsx)("span", {
											className: "text-[12px] font-semibold text-[#DCE1E9] truncate",
											children: c.rightTab
										}), /* @__PURE__ */ (0, L.jsxs)("div", {
											className: "flex items-center gap-0.5 shrink-0",
											children: [
												Mt && /* @__PURE__ */ (0, L.jsxs)(L.Fragment, { children: [
													/* @__PURE__ */ (0, L.jsx)("button", {
														type: "button",
														title: "Undock into floating window",
														onClick: () => M(Mt, "float"),
														className: "p-1 rounded text-[#8E98A8] hover:text-white hover:bg-[#262B33] cursor-pointer",
														children: /* @__PURE__ */ (0, L.jsx)(ue, { className: "w-3.5 h-3.5" })
													}),
													/* @__PURE__ */ (0, L.jsx)("button", {
														type: "button",
														title: "Dock left",
														onClick: () => M(Mt, "dock-left"),
														className: "p-1 rounded text-[#8E98A8] hover:text-white hover:bg-[#262B33] cursor-pointer",
														children: /* @__PURE__ */ (0, L.jsx)(Te, { className: "w-3.5 h-3.5" })
													}),
													/* @__PURE__ */ (0, L.jsx)("button", {
														type: "button",
														title: "Dock bottom",
														onClick: () => M(Mt, "dock-bottom"),
														className: "p-1 rounded text-[#8E98A8] hover:text-white hover:bg-[#262B33] cursor-pointer",
														children: /* @__PURE__ */ (0, L.jsx)(Se, { className: "w-3.5 h-3.5" })
													})
												] }),
												/* @__PURE__ */ (0, L.jsx)("button", {
													type: "button",
													title: c.rightMaximized ? "Restore dock width" : "Expand dock within workspace",
													onClick: () => l((e) => ({
														...e,
														rightMaximized: !e.rightMaximized
													})),
													className: "p-1 rounded text-[#8E98A8] hover:text-white hover:bg-[#262B33] cursor-pointer",
													children: c.rightMaximized ? /* @__PURE__ */ (0, L.jsx)(ye, { className: "w-3.5 h-3.5" }) : /* @__PURE__ */ (0, L.jsx)(ve, { className: "w-3.5 h-3.5" })
												}),
												/* @__PURE__ */ (0, L.jsx)("button", {
													type: "button",
													title: "Hide right dock",
													onClick: () => {
														l((e) => ({
															...e,
															rightMaximized: !1
														})), d((e) => ({
															...e,
															rightCollapsed: !0
														}));
													},
													className: "p-1 rounded text-[#8E98A8] hover:text-white hover:bg-[#262B33] cursor-pointer",
													children: /* @__PURE__ */ (0, L.jsx)(ze, { className: "w-3.5 h-3.5" })
												})
											]
										})]
									}),
									/* @__PURE__ */ (0, L.jsx)("div", {
										role: "tablist",
										"aria-label": "Dock tool panels",
										className: "flex items-center gap-0.5 px-2 py-1 border-b border-[#2B3038] bg-[#15181C] overflow-x-auto shrink-0",
										children: jt.map((e) => /* @__PURE__ */ (0, L.jsx)("button", {
											type: "button",
											role: "tab",
											"aria-selected": c.rightTab === e,
											onClick: () => Ye(e),
											className: `px-2 py-1 rounded text-[11.5px] whitespace-nowrap shrink-0 cursor-pointer transition-colors ${c.rightTab === e ? "bg-[#252A32] text-[#34D399] font-medium" : "text-[#8E98A8] hover:text-[#ECEFF4]"}`,
											children: e
										}, e))
									}),
									/* @__PURE__ */ (0, L.jsx)("div", {
										className: "flex-1 min-h-0 overflow-hidden",
										children: Mt ? Et(Mt) : c.rightTab === "Awareness" ? /* @__PURE__ */ (0, L.jsxs)("div", {
											className: "p-3.5 overflow-y-auto h-full space-y-4 text-[12.5px]",
											children: [
												/* @__PURE__ */ (0, L.jsxs)("div", {
													className: "space-y-2",
													children: [
														/* @__PURE__ */ (0, L.jsx)("div", {
															className: "text-[11.5px] font-medium text-[#34D399]",
															children: "Current focus"
														}),
														/* @__PURE__ */ (0, L.jsx)("p", {
															className: "text-[#D2D8E0] leading-[1.6]",
															children: ot[O.tab]
														}),
														/* @__PURE__ */ (0, L.jsxs)("label", {
															className: "flex items-start gap-2 pt-1 text-[12px] text-[#A6AFBC] cursor-pointer",
															children: [/* @__PURE__ */ (0, L.jsx)("input", {
																type: "checkbox",
																checked: !!O.checks.pause,
																onChange: (e) => A((t) => ({
																	...t,
																	checks: {
																		...t.checks,
																		pause: e.target.checked
																	}
																})),
																className: "mt-0.5 accent-[#10B981] cursor-pointer"
															}), /* @__PURE__ */ (0, L.jsx)("span", { children: "Listen fully, answer concisely, and ask for clarification when needed." })]
														})
													]
												}),
												/* @__PURE__ */ (0, L.jsxs)("div", {
													className: "pt-3 border-t border-[#2B3038] space-y-1.5",
													children: [
														/* @__PURE__ */ (0, L.jsxs)("div", {
															className: "flex items-baseline justify-between gap-2",
															children: [/* @__PURE__ */ (0, L.jsx)("span", {
																className: "text-[12px] font-semibold text-[#ECEFF4]",
																children: "Knowledge reference"
															}), /* @__PURE__ */ (0, L.jsxs)("span", {
																className: "text-[11px] text-[#7F8998] iw-mono",
																children: ["MD ", Pt]
															})]
														}),
														/* @__PURE__ */ (0, L.jsx)("div", {
															className: "text-[12px] text-[#9AA4B2]",
															children: Ft?.title || "Section unavailable"
														}),
														/* @__PURE__ */ (0, L.jsx)("div", {
															className: "mt-1.5 p-2.5 rounded bg-[#141619] border border-[#252A32] text-[12px] leading-[1.55] text-[#C5CCD6] whitespace-pre-wrap max-h-56 overflow-y-auto",
															children: Ft?.body || "Import a Markdown guide containing this section."
														})
													]
												}),
												/* @__PURE__ */ (0, L.jsxs)("div", {
													className: "pt-3 border-t border-[#2B3038] space-y-1.5",
													children: [/* @__PURE__ */ (0, L.jsxs)("div", {
														className: "flex items-baseline justify-between",
														children: [/* @__PURE__ */ (0, L.jsx)("span", {
															className: "text-[12px] font-semibold text-[#ECEFF4]",
															children: "Quick note"
														}), /* @__PURE__ */ (0, L.jsx)("span", {
															className: "text-[11px] text-[#7F8998]",
															children: "Private"
														})]
													}), /* @__PURE__ */ (0, L.jsx)("textarea", {
														value: O.records.quick,
														onChange: (e) => A((t) => ({
															...t,
															records: {
																...t.records,
																quick: e.target.value
															}
														})),
														placeholder: "Jot rapid call reminders…",
														className: "w-full min-h-[88px] rounded bg-[#141619] border border-[#2F3540] p-2.5 text-[12.5px] leading-[1.5] text-[#ECEFF4] placeholder:text-[#66707F] focus-visible:outline-none focus-visible:border-[#10B981]"
													})]
												})
											]
										}) : c.rightTab === "Questions" ? /* @__PURE__ */ (0, L.jsx)("div", {
											className: "p-3 overflow-y-auto h-full divide-y divide-[#252A32]",
											children: O.questions.map((e) => /* @__PURE__ */ (0, L.jsxs)("button", {
												type: "button",
												onClick: () => A((t) => ({
													...t,
													selectedQuestionId: e.id,
													tab: t.tab === "Practice" ? "Practice" : "Question & answer bank"
												})),
												className: "w-full py-2.5 text-left hover:bg-[#20242B] px-1.5 -mx-1.5 rounded cursor-pointer",
												children: [/* @__PURE__ */ (0, L.jsx)("div", {
													className: "text-[12.5px] text-[#ECEFF4] font-medium",
													children: e.question
												}), /* @__PURE__ */ (0, L.jsxs)("div", {
													className: "text-[11px] text-[#7F8998] iw-mono mt-0.5",
													children: [
														e.answer.trim() ? "Prepared" : "Needs draft",
														" · MD ",
														e.sourceCode
													]
												})]
											}, e.id))
										}) : c.rightTab === "Documents" ? /* @__PURE__ */ (0, L.jsxs)("div", {
											className: "p-3.5 overflow-y-auto h-full space-y-3 text-[12.5px]",
											children: [/* @__PURE__ */ (0, L.jsx)("p", {
												className: "text-[#8E98A8]",
												children: "Launch synced Career Engine viewers docked here or as container-bounded floating windows."
											}), [
												[
													"resume",
													"Resume viewer",
													`${f.resumes.length} synced · Career Doc & Profile`
												],
												[
													"portfolio",
													"Portfolio projects",
													`${f.projects.length} synced · ${O.pinnedProjectIds.length} pinned`
												],
												[
													"knowledge",
													"Knowledge guide",
													`${k.length} indexed sections`
												],
												[
													"canvas",
													"Visual canvas",
													`${O.canvas.notes.length} notes`
												],
												[
													"notebook",
													"Session notebook",
													"Private + employer-safe pads"
												]
											].map(([e, t, n]) => /* @__PURE__ */ (0, L.jsxs)("div", {
												className: "py-2.5 border-b border-[#252A32] flex items-center justify-between gap-2",
												children: [/* @__PURE__ */ (0, L.jsxs)("div", {
													className: "min-w-0",
													children: [/* @__PURE__ */ (0, L.jsx)("div", {
														className: "text-[13px] font-medium text-[#ECEFF4]",
														children: t
													}), /* @__PURE__ */ (0, L.jsx)("div", {
														className: "text-[11px] text-[#7F8998] truncate",
														children: n
													})]
												}), /* @__PURE__ */ (0, L.jsxs)("div", {
													className: "flex items-center gap-1 shrink-0",
													children: [/* @__PURE__ */ (0, L.jsx)("button", {
														type: "button",
														onClick: () => M(e, "dock-right"),
														className: "h-7 px-2 rounded bg-[#22262C] hover:bg-[#2B3038] text-[11px] text-[#DCE1E9] cursor-pointer",
														children: "Dock"
													}), /* @__PURE__ */ (0, L.jsx)("button", {
														type: "button",
														onClick: () => M(e, "float"),
														className: "h-7 px-2 rounded bg-[#22262C] hover:bg-[#2B3038] text-[11px] text-[#34D399] cursor-pointer",
														children: "Float"
													})]
												})]
											}, e))]
										}) : /* @__PURE__ */ (0, L.jsxs)("div", {
											className: "p-3.5 overflow-y-auto h-full space-y-3 text-[12.5px]",
											children: [/* @__PURE__ */ (0, L.jsxs)("form", {
												onSubmit: (e) => {
													e.preventDefault(), Me.trim() && (Ke("task", Me.trim(), { syncTask: !0 }), Pe(""), D("success", "Task added and synced."));
												},
												className: "flex gap-1.5",
												children: [/* @__PURE__ */ (0, L.jsx)("input", {
													type: "text",
													value: Me,
													onChange: (e) => Pe(e.target.value),
													placeholder: "Add task (syncs to Career Engine)…",
													className: "flex-1 min-w-0 h-8 px-2 rounded bg-[#141619] border border-[#2F3540] text-[12px] text-[#ECEFF4]"
												}), /* @__PURE__ */ (0, L.jsx)("button", {
													type: "submit",
													className: "h-8 px-2.5 rounded bg-[#2563EB] hover:bg-[#3B82F6] text-[12px] text-white cursor-pointer",
													children: "Add"
												})]
											}), It.length > 0 ? /* @__PURE__ */ (0, L.jsx)("div", {
												className: "divide-y divide-[#252A32]",
												children: It.map((e) => /* @__PURE__ */ (0, L.jsxs)("label", {
													className: "py-2 flex items-start gap-2 cursor-pointer",
													children: [/* @__PURE__ */ (0, L.jsx)("input", {
														type: "checkbox",
														checked: !!e.done,
														onChange: () => A((t) => ({
															...t,
															structuredItems: t.structuredItems.map((t) => t.id === e.id ? {
																...t,
																done: !t.done
															} : t)
														})),
														className: "mt-0.5 accent-[#10B981]"
													}), /* @__PURE__ */ (0, L.jsx)("span", {
														className: e.done ? "line-through text-[#7F8998]" : "text-[#DCE1E9]",
														children: e.text
													})]
												}, e.id))
											}) : /* @__PURE__ */ (0, L.jsx)("p", {
												className: "text-[#8E98A8]",
												children: "Tasks created here or converted from Canvas notes stay synced with Career Engine."
											})]
										})
									})
								]
							})] })
						]
					}),
					At && /* @__PURE__ */ (0, L.jsxs)(L.Fragment, { children: [/* @__PURE__ */ (0, L.jsx)("div", {
						role: "separator",
						"aria-orientation": "horizontal",
						title: "Drag to resize bottom dock",
						onPointerDown: (e) => {
							N.current = {
								kind: "bottom-split",
								sy: e.clientY,
								oh: c.bottomDockHeight
							};
						},
						className: "h-1 shrink-0 cursor-row-resize bg-transparent hover:bg-[#10B981]/50 transition-colors"
					}), /* @__PURE__ */ (0, L.jsxs)("section", {
						"aria-label": "Bottom dock",
						style: { height: c.bottomDockHeight },
						className: "shrink-0 flex flex-col border-t border-[#2B3038] bg-[#181B20] overflow-hidden",
						children: [/* @__PURE__ */ (0, L.jsxs)("div", {
							className: "flex items-center justify-between gap-2 px-2.5 py-1 border-b border-[#2B3038]",
							children: [/* @__PURE__ */ (0, L.jsx)("div", {
								className: "flex items-center gap-1 overflow-x-auto",
								children: Dt.map((e) => /* @__PURE__ */ (0, L.jsx)("button", {
									type: "button",
									onClick: () => pe(e),
									className: `px-2 py-0.5 rounded text-[11.5px] whitespace-nowrap cursor-pointer ${At === e ? "bg-[#252A32] text-[#34D399] font-medium" : "text-[#9AA4B2] hover:text-white"}`,
									children: dt[e]
								}, e))
							}), /* @__PURE__ */ (0, L.jsxs)("div", {
								className: "flex items-center gap-0.5 shrink-0",
								children: [
									/* @__PURE__ */ (0, L.jsx)("button", {
										type: "button",
										title: "Float window",
										onClick: () => M(At, "float"),
										className: "p-1 text-[#8E98A8] hover:text-white cursor-pointer",
										children: /* @__PURE__ */ (0, L.jsx)(ue, { className: "w-3 h-3" })
									}),
									/* @__PURE__ */ (0, L.jsx)("button", {
										type: "button",
										title: "Dock right",
										onClick: () => M(At, "dock-right"),
										className: "p-1 text-[#8E98A8] hover:text-white cursor-pointer",
										children: /* @__PURE__ */ (0, L.jsx)(T, { className: "w-3 h-3" })
									}),
									/* @__PURE__ */ (0, L.jsx)("button", {
										type: "button",
										title: "Close",
										onClick: () => M(At, "closed"),
										className: "p-1 text-[#8E98A8] hover:text-white cursor-pointer",
										children: /* @__PURE__ */ (0, L.jsx)(ze, { className: "w-3.5 h-3.5" })
									})
								]
							})]
						}), /* @__PURE__ */ (0, L.jsx)("div", {
							className: "flex-1 min-h-0 overflow-hidden",
							children: Et(At)
						})]
					})] }),
					/* @__PURE__ */ (0, L.jsx)("div", {
						className: "absolute inset-0 pointer-events-none overflow-hidden z-30",
						children: Ot.map((e) => {
							let t = c.maximized === e, n = c.pinned[e], r = (n ? 20 : 10) + c.zOrder.indexOf(e), i = wn(c.rects[e], g.w, g.h);
							return /* @__PURE__ */ (0, L.jsxs)("section", {
								"aria-label": `${dt[e]} window`,
								onPointerDown: () => j(e),
								style: t ? {
									inset: 8,
									zIndex: 40
								} : {
									left: i.x,
									top: i.y,
									width: i.w,
									height: i.h,
									zIndex: r
								},
								className: "absolute pointer-events-auto flex flex-col rounded-md bg-[#1B1E23] border border-[#3A414D] shadow-2xl overflow-hidden",
								children: [
									/* @__PURE__ */ (0, L.jsxs)("div", {
										tabIndex: 0,
										onKeyDown: (t) => st(e, t),
										onPointerDown: (n) => {
											t || n.target.closest("button") || (N.current = {
												kind: "win-move",
												id: e,
												sx: n.clientX,
												sy: n.clientY,
												ox: i.x,
												oy: i.y
											});
										},
										title: "Drag to move inside workspace; arrow keys also move",
										className: "flex items-center justify-between gap-2 px-3 py-1.5 border-b border-[#2B3038] bg-[#16191D] cursor-move shrink-0 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#10B981]",
										children: [/* @__PURE__ */ (0, L.jsxs)("div", {
											className: "text-[12.5px] font-semibold text-[#ECEFF4] truncate",
											children: [dt[e], n && /* @__PURE__ */ (0, L.jsx)("span", {
												className: "ml-1.5 text-[11px] font-normal text-[#34D399]",
												children: "Pinned"
											})]
										}), /* @__PURE__ */ (0, L.jsxs)("div", {
											className: "flex items-center gap-0.5 shrink-0",
											children: [
												/* @__PURE__ */ (0, L.jsx)("button", {
													type: "button",
													title: "Dock left",
													onClick: () => M(e, "dock-left"),
													className: "p-1 rounded text-[#8E98A8] hover:text-white hover:bg-[#262B33] cursor-pointer",
													children: /* @__PURE__ */ (0, L.jsx)(Te, { className: "w-3.5 h-3.5" })
												}),
												/* @__PURE__ */ (0, L.jsx)("button", {
													type: "button",
													title: "Dock right",
													onClick: () => M(e, "dock-right"),
													className: "p-1 rounded text-[#8E98A8] hover:text-white hover:bg-[#262B33] cursor-pointer",
													children: /* @__PURE__ */ (0, L.jsx)(T, { className: "w-3.5 h-3.5" })
												}),
												/* @__PURE__ */ (0, L.jsx)("button", {
													type: "button",
													title: "Dock bottom",
													onClick: () => M(e, "dock-bottom"),
													className: "p-1 rounded text-[#8E98A8] hover:text-white hover:bg-[#262B33] cursor-pointer",
													children: /* @__PURE__ */ (0, L.jsx)(Se, { className: "w-3.5 h-3.5" })
												}),
												/* @__PURE__ */ (0, L.jsx)("button", {
													type: "button",
													title: n ? "Unpin window" : "Pin on top",
													onClick: () => Ze(e),
													className: `p-1 rounded hover:bg-[#262B33] cursor-pointer ${n ? "text-[#34D399]" : "text-[#8E98A8] hover:text-white"}`,
													children: n ? /* @__PURE__ */ (0, L.jsx)(Oe, { className: "w-3.5 h-3.5" }) : /* @__PURE__ */ (0, L.jsx)(ke, { className: "w-3.5 h-3.5" })
												}),
												/* @__PURE__ */ (0, L.jsx)("button", {
													type: "button",
													title: "Minimize to taskbar",
													onClick: () => M(e, "min"),
													className: "p-1 rounded text-[#8E98A8] hover:text-white hover:bg-[#262B33] cursor-pointer",
													children: /* @__PURE__ */ (0, L.jsx)(be, { className: "w-3.5 h-3.5" })
												}),
												/* @__PURE__ */ (0, L.jsx)("button", {
													type: "button",
													title: t ? "Restore size" : "Maximize inside workspace",
													onClick: () => Xe(e),
													className: "p-1 rounded text-[#8E98A8] hover:text-white hover:bg-[#262B33] cursor-pointer",
													children: t ? /* @__PURE__ */ (0, L.jsx)(ye, { className: "w-3.5 h-3.5" }) : /* @__PURE__ */ (0, L.jsx)(ve, { className: "w-3.5 h-3.5" })
												}),
												/* @__PURE__ */ (0, L.jsx)("button", {
													type: "button",
													title: "Close window",
													onClick: () => M(e, "closed"),
													className: "p-1 rounded text-[#8E98A8] hover:text-white hover:bg-[#262B33] cursor-pointer",
													children: /* @__PURE__ */ (0, L.jsx)(ze, { className: "w-3.5 h-3.5" })
												})
											]
										})]
									}),
									/* @__PURE__ */ (0, L.jsx)("div", {
										className: "flex-1 min-h-0 overflow-hidden bg-[#181B20]",
										children: Et(e)
									}),
									!t && /* @__PURE__ */ (0, L.jsx)("div", {
										title: "Drag to resize window",
										onPointerDown: (t) => {
											t.stopPropagation(), N.current = {
												kind: "win-resize",
												id: e,
												sx: t.clientX,
												sy: t.clientY,
												ow: i.w,
												oh: i.h
											};
										},
										className: "absolute right-0 bottom-0 w-4 h-4 cursor-nwse-resize flex items-end justify-end p-0.5 text-[#7F8998]",
										children: /* @__PURE__ */ (0, L.jsx)("svg", {
											viewBox: "0 0 12 12",
											className: "w-3 h-3",
											children: /* @__PURE__ */ (0, L.jsx)("path", {
												d: "M10 2L2 10M10 6L6 10",
												stroke: "currentColor",
												strokeWidth: "1.25"
											})
										})
									})
								]
							}, e);
						})
					}),
					De && /* @__PURE__ */ (0, L.jsx)("div", {
						role: "status",
						className: `absolute right-3 bottom-3 z-50 px-3 py-1.5 rounded-md border text-[12px] shadow-xl max-w-sm ${De.type === "success" ? "bg-[#162620] border-[#25674D] text-[#A7F3D0]" : De.type === "error" ? "bg-[#2B1B1D] border-[#7A3139] text-[#FECDD3]" : "bg-[#1E232B] border-[#38404E] text-[#DCE1E9]"}`,
						children: De.text
					})
				]
			}),
			/* @__PURE__ */ (0, L.jsxs)("footer", {
				"aria-label": "Window manager taskbar",
				className: "h-9 px-3 border-t border-[#2B3038] bg-[#16191D] flex items-center justify-between gap-2 shrink-0 overflow-x-auto",
				children: [/* @__PURE__ */ (0, L.jsx)("div", {
					className: "flex items-center gap-1.5 shrink-0",
					children: ut.map((e) => {
						let t = c.places[e], n = t !== "closed", r = t === "min" ? " · min" : t === "float" ? " · float" : t === "dock-left" ? " · left" : t === "dock-bottom" ? " · bottom" : t === "dock-right" ? " · dock" : "";
						return /* @__PURE__ */ (0, L.jsxs)("button", {
							type: "button",
							onClick: () => Je(e),
							className: `h-6 px-2.5 rounded text-[11.5px] border whitespace-nowrap shrink-0 cursor-pointer transition-colors ${n ? "bg-[#222730] border-[#343C4A] text-[#ECEFF4]" : "bg-transparent border-transparent text-[#8E98A8] hover:text-[#ECEFF4] hover:bg-[#1E2228]"}`,
							children: [/* @__PURE__ */ (0, L.jsx)("span", { children: dt[e] }), r && /* @__PURE__ */ (0, L.jsx)("span", {
								className: "text-[#34D399]",
								children: r
							})]
						}, e);
					})
				}), /* @__PURE__ */ (0, L.jsxs)("div", {
					className: "flex items-center gap-3 text-[11px] text-[#7F8998] whitespace-nowrap shrink-0",
					children: [u.rightCollapsed && /* @__PURE__ */ (0, L.jsxs)("button", {
						type: "button",
						onClick: () => d((e) => ({
							...e,
							rightCollapsed: !1
						})),
						className: "text-[#34D399] hover:underline flex items-center gap-0.5 cursor-pointer",
						children: [/* @__PURE__ */ (0, L.jsx)(ae, { className: "w-3 h-3" }), /* @__PURE__ */ (0, L.jsx)("span", { children: "Show right dock" })]
					}), /* @__PURE__ */ (0, L.jsx)("span", {
						className: "iw-mono",
						children: m === "saved" ? "Saved locally" : "Storage full — export backup"
					})]
				})]
			})
		]
	});
}, En = "/*! tailwindcss v4.3.5 | MIT License | https://tailwindcss.com */\n@layer properties{@supports (((-webkit-hyphens:none)) and (not (margin-trim:block))) or ((-moz-orient:inline) and (not (color:rgb(from red r g b)))){*,:before,:after,::backdrop{--tw-translate-x:0;--tw-translate-y:0;--tw-translate-z:0;--tw-scale-x:1;--tw-scale-y:1;--tw-scale-z:1;--tw-rotate-x:initial;--tw-rotate-y:initial;--tw-rotate-z:initial;--tw-skew-x:initial;--tw-skew-y:initial;--tw-space-y-reverse:0;--tw-divide-y-reverse:0;--tw-border-style:solid;--tw-gradient-position:initial;--tw-gradient-from:#0000;--tw-gradient-via:#0000;--tw-gradient-to:#0000;--tw-gradient-stops:initial;--tw-gradient-via-stops:initial;--tw-gradient-from-position:0%;--tw-gradient-via-position:50%;--tw-gradient-to-position:100%;--tw-leading:initial;--tw-font-weight:initial;--tw-tracking:initial;--tw-ordinal:initial;--tw-slashed-zero:initial;--tw-numeric-figure:initial;--tw-numeric-spacing:initial;--tw-numeric-fraction:initial;--tw-shadow:0 0 #0000;--tw-shadow-color:initial;--tw-shadow-alpha:100%;--tw-inset-shadow:0 0 #0000;--tw-inset-shadow-color:initial;--tw-inset-shadow-alpha:100%;--tw-ring-color:initial;--tw-ring-shadow:0 0 #0000;--tw-inset-ring-color:initial;--tw-inset-ring-shadow:0 0 #0000;--tw-ring-inset:initial;--tw-ring-offset-width:0px;--tw-ring-offset-color:#fff;--tw-ring-offset-shadow:0 0 #0000;--tw-outline-style:solid;--tw-blur:initial;--tw-brightness:initial;--tw-contrast:initial;--tw-grayscale:initial;--tw-hue-rotate:initial;--tw-invert:initial;--tw-opacity:initial;--tw-saturate:initial;--tw-sepia:initial;--tw-drop-shadow:initial;--tw-drop-shadow-color:initial;--tw-drop-shadow-alpha:100%;--tw-drop-shadow-size:initial;--tw-backdrop-blur:initial;--tw-backdrop-brightness:initial;--tw-backdrop-contrast:initial;--tw-backdrop-grayscale:initial;--tw-backdrop-hue-rotate:initial;--tw-backdrop-invert:initial;--tw-backdrop-opacity:initial;--tw-backdrop-saturate:initial;--tw-backdrop-sepia:initial;--tw-duration:initial;--tw-content:\"\";--tw-divide-x-reverse:0}}}@layer theme{:root,:host{--font-sans:-apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, \"Helvetica Neue\", \"Noto Sans\", Arial, sans-serif, \"Apple Color Emoji\", \"Segoe UI Emoji\", \"Segoe UI Symbol\", \"Noto Color Emoji\";--font-serif:ui-serif, Georgia, Cambria, \"Times New Roman\", Times, serif;--font-mono:ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, \"Liberation Mono\", \"Courier New\", monospace;--color-red-300:oklch(80.8% .114 19.571);--color-red-500:oklch(63.7% .237 25.331);--color-orange-200:oklch(90.1% .076 70.697);--color-orange-300:oklch(83.7% .128 66.29);--color-orange-400:oklch(75% .183 55.934);--color-amber-50:oklch(98.7% .022 95.277);--color-amber-100:oklch(96.2% .059 95.617);--color-amber-200:oklch(92.4% .12 95.746);--color-amber-300:oklch(87.9% .169 91.605);--color-amber-400:oklch(82.8% .189 84.429);--color-amber-500:oklch(76.9% .188 70.08);--color-amber-600:oklch(66.6% .179 58.318);--color-amber-700:oklch(55.5% .163 48.998);--color-amber-800:oklch(47.3% .137 46.201);--color-amber-900:oklch(41.4% .112 45.904);--color-amber-950:oklch(27.9% .077 45.635);--color-emerald-50:oklch(97.9% .021 166.113);--color-emerald-100:oklch(95% .052 163.051);--color-emerald-200:oklch(90.5% .093 164.15);--color-emerald-300:oklch(84.5% .143 164.978);--color-emerald-400:oklch(76.5% .177 163.223);--color-emerald-500:oklch(69.6% .17 162.48);--color-emerald-600:oklch(59.6% .145 163.225);--color-emerald-700:oklch(50.8% .118 165.612);--color-emerald-800:oklch(43.2% .095 166.913);--color-emerald-900:oklch(37.8% .077 168.94);--color-emerald-950:oklch(26.2% .051 172.552);--color-cyan-300:oklch(86.5% .127 207.078);--color-cyan-400:oklch(78.9% .154 211.53);--color-cyan-500:oklch(71.5% .143 215.221);--color-sky-100:oklch(95.1% .026 236.824);--color-sky-200:oklch(90.1% .058 230.902);--color-sky-300:oklch(82.8% .111 230.318);--color-sky-400:oklch(74.6% .16 232.661);--color-blue-700:oklch(48.8% .243 264.376);--color-violet-300:oklch(81.1% .111 293.571);--color-violet-400:oklch(70.2% .183 293.541);--color-violet-500:oklch(60.6% .25 292.717);--color-purple-50:oklch(97.7% .014 308.299);--color-purple-100:oklch(94.6% .033 307.174);--color-purple-200:oklch(90.2% .063 306.703);--color-purple-300:oklch(82.7% .119 306.383);--color-purple-400:oklch(71.4% .203 305.504);--color-purple-600:oklch(55.8% .288 302.321);--color-purple-700:oklch(49.6% .265 301.924);--color-purple-900:oklch(38.1% .176 304.987);--color-rose-50:oklch(96.9% .015 12.422);--color-rose-100:oklch(94.1% .03 12.58);--color-rose-200:oklch(89.2% .058 10.001);--color-rose-300:oklch(81% .117 11.638);--color-rose-400:oklch(71.2% .194 13.428);--color-rose-500:oklch(64.5% .246 16.439);--color-rose-600:oklch(58.6% .253 17.585);--color-rose-700:oklch(51.4% .222 16.935);--color-rose-800:oklch(45.5% .188 13.697);--color-rose-900:oklch(41% .159 10.272);--color-rose-950:oklch(27.1% .105 12.094);--color-slate-50:oklch(98.4% .003 247.858);--color-slate-100:oklch(96.8% .007 247.896);--color-slate-200:oklch(92.9% .013 255.508);--color-slate-300:oklch(86.9% .022 252.894);--color-slate-400:oklch(70.4% .04 256.788);--color-slate-500:oklch(55.4% .046 257.417);--color-slate-600:oklch(44.6% .043 257.281);--color-slate-700:oklch(37.2% .044 257.287);--color-slate-800:oklch(27.9% .041 260.031);--color-slate-900:oklch(20.8% .042 265.755);--color-slate-950:oklch(12.9% .042 264.695);--color-gray-100:oklch(96.7% .003 264.542);--color-gray-200:oklch(92.8% .006 264.531);--color-gray-300:oklch(87.2% .01 258.338);--color-gray-400:oklch(70.7% .022 261.325);--color-gray-500:oklch(55.1% .027 264.364);--color-zinc-400:oklch(70.5% .015 286.067);--color-stone-400:oklch(70.9% .01 56.259);--color-black:#000;--color-white:#fff;--spacing:.25rem;--container-sm:24rem;--container-md:28rem;--container-lg:32rem;--container-xl:36rem;--container-2xl:42rem;--container-3xl:48rem;--container-4xl:56rem;--container-6xl:72rem;--container-7xl:80rem;--text-xs:.75rem;--text-xs--line-height:calc(1 / .75);--text-sm:.875rem;--text-sm--line-height:calc(1.25 / .875);--text-base:1rem;--text-base--line-height:calc(1.5 / 1);--text-lg:1.125rem;--text-lg--line-height:calc(1.75 / 1.125);--text-xl:1.25rem;--text-xl--line-height:calc(1.75 / 1.25);--text-2xl:1.5rem;--text-2xl--line-height:calc(2 / 1.5);--text-3xl:1.875rem;--text-3xl--line-height:calc(2.25 / 1.875);--text-4xl:2.25rem;--text-4xl--line-height:calc(2.5 / 2.25);--font-weight-normal:400;--font-weight-medium:500;--font-weight-semibold:600;--font-weight-bold:700;--tracking-tight:-.025em;--tracking-wide:.025em;--tracking-wider:.05em;--leading-tight:1.25;--leading-snug:1.375;--leading-relaxed:1.625;--radius-md:.375rem;--radius-lg:.5rem;--radius-xl:.75rem;--radius-2xl:1rem;--animate-spin:spin 1s linear infinite;--blur-xs:4px;--blur-sm:8px;--blur-md:12px;--default-transition-duration:.15s;--default-transition-timing-function:cubic-bezier(.4, 0, .2, 1);--default-font-family:var(--font-sans);--default-mono-font-family:var(--font-mono)}}@layer base{*,:after,:before,::backdrop{box-sizing:border-box;border:0 solid;margin:0;padding:0}::file-selector-button{box-sizing:border-box;border:0 solid;margin:0;padding:0}html,:host{-webkit-text-size-adjust:100%;tab-size:4;line-height:1.5;font-family:var(--default-font-family,-apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, \"Helvetica Neue\", \"Noto Sans\", Arial, sans-serif, \"Apple Color Emoji\", \"Segoe UI Emoji\", \"Segoe UI Symbol\", \"Noto Color Emoji\");font-feature-settings:var(--default-font-feature-settings,normal);font-variation-settings:var(--default-font-variation-settings,normal);-webkit-tap-highlight-color:transparent}hr{height:0;color:inherit;border-top-width:1px}abbr:where([title]){-webkit-text-decoration:underline dotted;text-decoration:underline dotted}h1,h2,h3,h4,h5,h6{font-size:inherit;font-weight:inherit}a{color:inherit;-webkit-text-decoration:inherit;-webkit-text-decoration:inherit;-webkit-text-decoration:inherit;-webkit-text-decoration:inherit;text-decoration:inherit}b,strong{font-weight:bolder}code,kbd,samp,pre{font-family:var(--default-mono-font-family,ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, \"Liberation Mono\", \"Courier New\", monospace);font-feature-settings:var(--default-mono-font-feature-settings,normal);font-variation-settings:var(--default-mono-font-variation-settings,normal);font-size:1em}small{font-size:80%}sub,sup{vertical-align:baseline;font-size:75%;line-height:0;position:relative}sub{bottom:-.25em}sup{top:-.5em}table{text-indent:0;border-color:inherit;border-collapse:collapse}:-moz-focusring:where(:not(iframe)){outline:auto}progress{vertical-align:baseline}summary{display:list-item}ol,ul,menu{list-style:none}img,svg,video,canvas,audio,iframe,embed,object{vertical-align:middle;display:block}img,video{max-width:100%;height:auto}button,input,select,optgroup,textarea{font:inherit;font-feature-settings:inherit;font-variation-settings:inherit;letter-spacing:inherit;color:inherit;opacity:1;background-color:#0000;border-radius:0}::file-selector-button{font:inherit;font-feature-settings:inherit;font-variation-settings:inherit;letter-spacing:inherit;color:inherit;opacity:1;background-color:#0000;border-radius:0}:where(select:is([multiple],[size])) optgroup{font-weight:bolder}:where(select:is([multiple],[size])) optgroup option{padding-inline-start:20px}::file-selector-button{margin-inline-end:4px}::placeholder{opacity:1}@supports (not ((-webkit-appearance:-apple-pay-button))) or (contain-intrinsic-size:1px){::placeholder{color:currentColor}@supports (color:color-mix(in lab, red, red)){::placeholder{color:color-mix(in oklab, currentcolor 50%, transparent)}}}textarea{resize:vertical}::-webkit-search-decoration{-webkit-appearance:none}::-webkit-date-and-time-value{min-height:1lh;text-align:inherit}::-webkit-datetime-edit{display:inline-flex}::-webkit-datetime-edit-fields-wrapper{padding:0}::-webkit-datetime-edit{padding-block:0}::-webkit-datetime-edit-year-field{padding-block:0}::-webkit-datetime-edit-month-field{padding-block:0}::-webkit-datetime-edit-day-field{padding-block:0}::-webkit-datetime-edit-hour-field{padding-block:0}::-webkit-datetime-edit-minute-field{padding-block:0}::-webkit-datetime-edit-second-field{padding-block:0}::-webkit-datetime-edit-millisecond-field{padding-block:0}::-webkit-datetime-edit-meridiem-field{padding-block:0}::-webkit-calendar-picker-indicator{line-height:1}:-moz-ui-invalid{box-shadow:none}button,input:where([type=button],[type=reset],[type=submit]){appearance:button}::file-selector-button{appearance:button}::-webkit-inner-spin-button{height:auto}::-webkit-outer-spin-button{height:auto}[hidden]:where(:not([hidden=until-found])){display:none!important}}@layer components;@layer utilities{.pointer-events-auto{pointer-events:auto}.pointer-events-none{pointer-events:none}.invisible{visibility:hidden}.visible{visibility:visible}.sr-only{clip-path:inset(50%);white-space:nowrap;border-width:0;width:1px;height:1px;margin:-1px;padding:0;position:absolute;overflow:hidden}.absolute{position:absolute}.fixed{position:fixed}.relative{position:relative}.static{position:static}.sticky{position:sticky}.inset-0{inset:0}.top-0{top:0}.top-1{top:var(--spacing)}.top-1\\/2{top:50%}.top-2\\.5{top:calc(var(--spacing) * 2.5)}.top-3\\.5{top:calc(var(--spacing) * 3.5)}.top-7{top:calc(var(--spacing) * 7)}.top-8{top:calc(var(--spacing) * 8)}.top-9{top:calc(var(--spacing) * 9)}.top-12{top:calc(var(--spacing) * 12)}.-right-1\\.5{right:calc(var(--spacing) * -1.5)}.right-0{right:0}.right-2{right:calc(var(--spacing) * 2)}.right-2\\.5{right:calc(var(--spacing) * 2.5)}.right-3{right:calc(var(--spacing) * 3)}.right-3\\.5{right:calc(var(--spacing) * 3.5)}.right-4{right:calc(var(--spacing) * 4)}.-bottom-1{bottom:calc(var(--spacing) * -1)}.-bottom-1\\.5{bottom:calc(var(--spacing) * -1.5)}.bottom-0{bottom:0}.bottom-2{bottom:calc(var(--spacing) * 2)}.bottom-3{bottom:calc(var(--spacing) * 3)}.bottom-4{bottom:calc(var(--spacing) * 4)}.-left-1{left:calc(var(--spacing) * -1)}.-left-\\[9999px\\]{left:-9999px}.left-0{left:0}.left-1{left:var(--spacing)}.left-1\\/2{left:50%}.left-2\\.5{left:calc(var(--spacing) * 2.5)}.left-3{left:calc(var(--spacing) * 3)}.left-3\\.5{left:calc(var(--spacing) * 3.5)}.z-0{z-index:0}.z-10{z-index:10}.z-20{z-index:20}.z-30{z-index:30}.z-40{z-index:40}.z-50{z-index:50}.z-\\[60\\]{z-index:60}.z-\\[9990\\]{z-index:9990}.z-\\[9997\\]{z-index:9997}.z-\\[9998\\]{z-index:9998}.z-\\[9999\\]{z-index:9999}.z-\\[10000\\]{z-index:10000}.col-span-2{grid-column:span 2/span 2}.col-span-3{grid-column:span 3/span 3}.col-span-6{grid-column:span 6/span 6}.container{width:100%}@media (width>=40rem){.container{max-width:40rem}}@media (width>=48rem){.container{max-width:48rem}}@media (width>=64rem){.container{max-width:64rem}}@media (width>=80rem){.container{max-width:80rem}}@media (width>=96rem){.container{max-width:96rem}}.-mx-1\\.5{margin-inline:calc(var(--spacing) * -1.5)}.-mx-2{margin-inline:calc(var(--spacing) * -2)}.-mx-2\\.5{margin-inline:calc(var(--spacing) * -2.5)}.mx-0\\.5{margin-inline:calc(var(--spacing) * .5)}.mx-1\\.5{margin-inline:calc(var(--spacing) * 1.5)}.mx-2{margin-inline:calc(var(--spacing) * 2)}.mx-auto{margin-inline:auto}.my-0\\.5{margin-block:calc(var(--spacing) * .5)}.my-1{margin-block:var(--spacing)}.my-12{margin-block:calc(var(--spacing) * 12)}.my-auto{margin-block:auto}.-mt-0\\.5{margin-top:calc(var(--spacing) * -.5)}.-mt-10{margin-top:calc(var(--spacing) * -10)}.mt-0\\.5{margin-top:calc(var(--spacing) * .5)}.mt-1{margin-top:var(--spacing)}.mt-1\\.5{margin-top:calc(var(--spacing) * 1.5)}.mt-2{margin-top:calc(var(--spacing) * 2)}.mt-2\\.5{margin-top:calc(var(--spacing) * 2.5)}.mt-3{margin-top:calc(var(--spacing) * 3)}.mt-4{margin-top:calc(var(--spacing) * 4)}.mt-5{margin-top:calc(var(--spacing) * 5)}.mt-8{margin-top:calc(var(--spacing) * 8)}.mt-auto{margin-top:auto}.mr-1{margin-right:var(--spacing)}.mr-1\\.5{margin-right:calc(var(--spacing) * 1.5)}.mr-2{margin-right:calc(var(--spacing) * 2)}.-mb-px{margin-bottom:-1px}.mb-0\\.5{margin-bottom:calc(var(--spacing) * .5)}.mb-1{margin-bottom:var(--spacing)}.mb-1\\.5{margin-bottom:calc(var(--spacing) * 1.5)}.mb-2{margin-bottom:calc(var(--spacing) * 2)}.mb-2\\.5{margin-bottom:calc(var(--spacing) * 2.5)}.mb-3{margin-bottom:calc(var(--spacing) * 3)}.mb-3\\.5{margin-bottom:calc(var(--spacing) * 3.5)}.mb-4{margin-bottom:calc(var(--spacing) * 4)}.mb-6{margin-bottom:calc(var(--spacing) * 6)}.ml-0\\.5{margin-left:calc(var(--spacing) * .5)}.ml-1{margin-left:var(--spacing)}.ml-1\\.5{margin-left:calc(var(--spacing) * 1.5)}.ml-2{margin-left:calc(var(--spacing) * 2)}.ml-3{margin-left:calc(var(--spacing) * 3)}.ml-auto{margin-left:auto}.box-border{box-sizing:border-box}.line-clamp-2{-webkit-line-clamp:2;-webkit-box-orient:vertical;display:-webkit-box;overflow:hidden}.line-clamp-3{-webkit-line-clamp:3;-webkit-box-orient:vertical;display:-webkit-box;overflow:hidden}.block{display:block}.contents{display:contents}.flex{display:flex}.grid{display:grid}.hidden{display:none}.inline{display:inline}.inline-block{display:inline-block}.inline-flex{display:inline-flex}.table{display:table}.h-0\\.5{height:calc(var(--spacing) * .5)}.h-1{height:var(--spacing)}.h-1\\.5{height:calc(var(--spacing) * 1.5)}.h-2{height:calc(var(--spacing) * 2)}.h-2\\.5{height:calc(var(--spacing) * 2.5)}.h-3{height:calc(var(--spacing) * 3)}.h-3\\.5{height:calc(var(--spacing) * 3.5)}.h-4{height:calc(var(--spacing) * 4)}.h-5{height:calc(var(--spacing) * 5)}.h-6{height:calc(var(--spacing) * 6)}.h-7{height:calc(var(--spacing) * 7)}.h-8{height:calc(var(--spacing) * 8)}.h-9{height:calc(var(--spacing) * 9)}.h-10{height:calc(var(--spacing) * 10)}.h-11{height:calc(var(--spacing) * 11)}.h-13{height:calc(var(--spacing) * 13)}.h-14{height:calc(var(--spacing) * 14)}.h-72{height:calc(var(--spacing) * 72)}.h-\\[3px\\]{height:3px}.h-\\[4px\\]{height:4px}.h-\\[28px\\]{height:28px}.h-\\[33px\\]{height:33px}.h-\\[42px\\]{height:42px}.h-\\[82vh\\]{height:82vh}.h-\\[88px\\]{height:88px}.h-\\[116px\\]{height:116px}.h-\\[126px\\]{height:126px}.h-\\[156px\\]{height:156px}.h-full{height:100%}.h-px{height:1px}.h-screen{height:100vh}.max-h-7{max-height:calc(var(--spacing) * 7)}.max-h-28{max-height:calc(var(--spacing) * 28)}.max-h-32{max-height:calc(var(--spacing) * 32)}.max-h-36{max-height:calc(var(--spacing) * 36)}.max-h-40{max-height:calc(var(--spacing) * 40)}.max-h-44{max-height:calc(var(--spacing) * 44)}.max-h-48{max-height:calc(var(--spacing) * 48)}.max-h-52{max-height:calc(var(--spacing) * 52)}.max-h-56{max-height:calc(var(--spacing) * 56)}.max-h-60{max-height:calc(var(--spacing) * 60)}.max-h-64{max-height:calc(var(--spacing) * 64)}.max-h-72{max-height:calc(var(--spacing) * 72)}.max-h-\\[75vh\\]{max-height:75vh}.max-h-\\[82\\%\\]{max-height:82%}.max-h-\\[85vh\\]{max-height:85vh}.max-h-\\[86vh\\]{max-height:86vh}.max-h-\\[88vh\\]{max-height:88vh}.max-h-\\[90vh\\]{max-height:90vh}.max-h-\\[220px\\]{max-height:220px}.max-h-\\[260px\\]{max-height:260px}.max-h-\\[300px\\]{max-height:300px}.max-h-\\[360px\\]{max-height:360px}.max-h-\\[420px\\]{max-height:420px}.max-h-\\[480px\\]{max-height:480px}.max-h-\\[520px\\]{max-height:520px}.max-h-\\[540px\\]{max-height:540px}.max-h-\\[600px\\]{max-height:600px}.max-h-\\[620px\\]{max-height:620px}.max-h-\\[820px\\]{max-height:820px}.max-h-full{max-height:100%}.min-h-0{min-height:0}.min-h-\\[76px\\]{min-height:76px}.min-h-\\[78px\\]{min-height:78px}.min-h-\\[88px\\]{min-height:88px}.min-h-\\[100px\\]{min-height:100px}.min-h-\\[110px\\]{min-height:110px}.min-h-\\[120px\\]{min-height:120px}.min-h-\\[130px\\]{min-height:130px}.min-h-\\[140px\\]{min-height:140px}.min-h-\\[150px\\]{min-height:150px}.min-h-\\[156px\\]{min-height:156px}.min-h-\\[160px\\]{min-height:160px}.min-h-\\[190px\\]{min-height:190px}.min-h-\\[200px\\]{min-height:200px}.min-h-\\[260px\\]{min-height:260px}.min-h-\\[420px\\]{min-height:420px}.min-h-\\[440px\\]{min-height:440px}.min-h-\\[520px\\]{min-height:520px}.min-h-\\[calc\\(100vh-56px\\)\\]{min-height:calc(100vh - 56px)}.min-h-full{min-height:100%}.min-h-screen{min-height:100vh}.w-1{width:var(--spacing)}.w-1\\.5{width:calc(var(--spacing) * 1.5)}.w-2{width:calc(var(--spacing) * 2)}.w-2\\.5{width:calc(var(--spacing) * 2.5)}.w-3{width:calc(var(--spacing) * 3)}.w-3\\.5{width:calc(var(--spacing) * 3.5)}.w-4{width:calc(var(--spacing) * 4)}.w-5{width:calc(var(--spacing) * 5)}.w-6{width:calc(var(--spacing) * 6)}.w-7{width:calc(var(--spacing) * 7)}.w-8{width:calc(var(--spacing) * 8)}.w-9{width:calc(var(--spacing) * 9)}.w-10{width:calc(var(--spacing) * 10)}.w-12{width:calc(var(--spacing) * 12)}.w-14{width:calc(var(--spacing) * 14)}.w-16{width:calc(var(--spacing) * 16)}.w-20{width:calc(var(--spacing) * 20)}.w-24{width:calc(var(--spacing) * 24)}.w-28{width:calc(var(--spacing) * 28)}.w-32{width:calc(var(--spacing) * 32)}.w-44{width:calc(var(--spacing) * 44)}.w-48{width:calc(var(--spacing) * 48)}.w-52{width:calc(var(--spacing) * 52)}.w-56{width:calc(var(--spacing) * 56)}.w-64{width:calc(var(--spacing) * 64)}.w-72{width:calc(var(--spacing) * 72)}.w-\\[1px\\]{width:1px}.w-\\[28px\\]{width:28px}.w-\\[88px\\]{width:88px}.w-\\[132px\\]{width:132px}.w-\\[144px\\]{width:144px}.w-\\[200px\\]{width:200px}.w-\\[260px\\]{width:260px}.w-\\[310px\\]{width:310px}.w-\\[396px\\]{width:396px}.w-full{width:100%}.w-px{width:1px}.max-w-2xl{max-width:var(--container-2xl)}.max-w-3xl{max-width:var(--container-3xl)}.max-w-4xl{max-width:var(--container-4xl)}.max-w-6xl{max-width:var(--container-6xl)}.max-w-7xl{max-width:var(--container-7xl)}.max-w-\\[70ch\\]{max-width:70ch}.max-w-\\[90\\%\\]{max-width:90%}.max-w-\\[90px\\]{max-width:90px}.max-w-\\[100px\\]{max-width:100px}.max-w-\\[150px\\]{max-width:150px}.max-w-\\[160px\\]{max-width:160px}.max-w-\\[200px\\]{max-width:200px}.max-w-\\[220px\\]{max-width:220px}.max-w-\\[230px\\]{max-width:230px}.max-w-\\[260px\\]{max-width:260px}.max-w-\\[280px\\]{max-width:280px}.max-w-\\[300px\\]{max-width:300px}.max-w-\\[340px\\]{max-width:340px}.max-w-\\[360px\\]{max-width:360px}.max-w-\\[380px\\]{max-width:380px}.max-w-\\[420px\\]{max-width:420px}.max-w-\\[1160px\\]{max-width:1160px}.max-w-\\[1180px\\]{max-width:1180px}.max-w-\\[calc\\(100vw-24px\\)\\]{max-width:calc(100vw - 24px)}.max-w-full{max-width:100%}.max-w-lg{max-width:var(--container-lg)}.max-w-md{max-width:var(--container-md)}.max-w-sm{max-width:var(--container-sm)}.max-w-xl{max-width:var(--container-xl)}.min-w-0{min-width:0}.min-w-\\[110px\\]{min-width:110px}.min-w-\\[120px\\]{min-width:120px}.min-w-\\[140px\\]{min-width:140px}.min-w-\\[180px\\]{min-width:180px}.min-w-\\[200px\\]{min-width:200px}.min-w-\\[210px\\]{min-width:210px}.min-w-\\[220px\\]{min-width:220px}.min-w-\\[260px\\]{min-width:260px}.min-w-\\[680px\\]{min-width:680px}.flex-1{flex:1}.shrink-0{flex-shrink:0}.border-collapse{border-collapse:collapse}.origin-top-left{transform-origin:0 0}.-translate-x-1\\/2{--tw-translate-x:calc(calc(1 / 2 * 100%) * -1);translate:var(--tw-translate-x) var(--tw-translate-y)}.-translate-y-1\\/2{--tw-translate-y:calc(calc(1 / 2 * 100%) * -1);translate:var(--tw-translate-x) var(--tw-translate-y)}.scale-105{--tw-scale-x:105%;--tw-scale-y:105%;--tw-scale-z:105%;scale:var(--tw-scale-x) var(--tw-scale-y)}.scale-110{--tw-scale-x:110%;--tw-scale-y:110%;--tw-scale-z:110%;scale:var(--tw-scale-x) var(--tw-scale-y)}.scale-\\[0\\.98\\]{scale:.98}.transform{transform:var(--tw-rotate-x, ) var(--tw-rotate-y, ) var(--tw-rotate-z, ) var(--tw-skew-x, ) var(--tw-skew-y, )}.animate-spin{animation:var(--animate-spin)}.cursor-col-resize{cursor:col-resize}.cursor-default{cursor:default}.cursor-grab{cursor:grab}.cursor-move{cursor:move}.cursor-not-allowed{cursor:not-allowed}.cursor-nwse-resize{cursor:nwse-resize}.cursor-pointer{cursor:pointer}.cursor-row-resize{cursor:row-resize}.resize{resize:both}.resize-none{resize:none}.resize-y{resize:vertical}.\\[scrollbar-width\\:none\\]{scrollbar-width:none}.list-disc{list-style-type:disc}.appearance-none{appearance:none}.grid-cols-1{grid-template-columns:repeat(1,minmax(0,1fr))}.grid-cols-2{grid-template-columns:repeat(2,minmax(0,1fr))}.grid-cols-3{grid-template-columns:repeat(3,minmax(0,1fr))}.grid-cols-4{grid-template-columns:repeat(4,minmax(0,1fr))}.grid-cols-12{grid-template-columns:repeat(12,minmax(0,1fr))}.flex-col{flex-direction:column}.flex-wrap{flex-wrap:wrap}.items-baseline{align-items:baseline}.items-center{align-items:center}.items-end{align-items:flex-end}.items-start{align-items:flex-start}.items-stretch{align-items:stretch}.justify-between{justify-content:space-between}.justify-center{justify-content:center}.justify-end{justify-content:flex-end}.gap-0\\.5{gap:calc(var(--spacing) * .5)}.gap-1{gap:var(--spacing)}.gap-1\\.5{gap:calc(var(--spacing) * 1.5)}.gap-2{gap:calc(var(--spacing) * 2)}.gap-2\\.5{gap:calc(var(--spacing) * 2.5)}.gap-3{gap:calc(var(--spacing) * 3)}.gap-3\\.5{gap:calc(var(--spacing) * 3.5)}.gap-4{gap:calc(var(--spacing) * 4)}.gap-5{gap:calc(var(--spacing) * 5)}.gap-6{gap:calc(var(--spacing) * 6)}:where(.space-y-0\\.5>:not(:last-child)){--tw-space-y-reverse:0;margin-block-start:calc(calc(var(--spacing) * .5) * var(--tw-space-y-reverse));margin-block-end:calc(calc(var(--spacing) * .5) * calc(1 - var(--tw-space-y-reverse)))}:where(.space-y-1>:not(:last-child)){--tw-space-y-reverse:0;margin-block-start:calc(var(--spacing) * var(--tw-space-y-reverse));margin-block-end:calc(var(--spacing) * calc(1 - var(--tw-space-y-reverse)))}:where(.space-y-1\\.5>:not(:last-child)){--tw-space-y-reverse:0;margin-block-start:calc(calc(var(--spacing) * 1.5) * var(--tw-space-y-reverse));margin-block-end:calc(calc(var(--spacing) * 1.5) * calc(1 - var(--tw-space-y-reverse)))}:where(.space-y-2>:not(:last-child)){--tw-space-y-reverse:0;margin-block-start:calc(calc(var(--spacing) * 2) * var(--tw-space-y-reverse));margin-block-end:calc(calc(var(--spacing) * 2) * calc(1 - var(--tw-space-y-reverse)))}:where(.space-y-2\\.5>:not(:last-child)){--tw-space-y-reverse:0;margin-block-start:calc(calc(var(--spacing) * 2.5) * var(--tw-space-y-reverse));margin-block-end:calc(calc(var(--spacing) * 2.5) * calc(1 - var(--tw-space-y-reverse)))}:where(.space-y-3>:not(:last-child)){--tw-space-y-reverse:0;margin-block-start:calc(calc(var(--spacing) * 3) * var(--tw-space-y-reverse));margin-block-end:calc(calc(var(--spacing) * 3) * calc(1 - var(--tw-space-y-reverse)))}:where(.space-y-3\\.5>:not(:last-child)){--tw-space-y-reverse:0;margin-block-start:calc(calc(var(--spacing) * 3.5) * var(--tw-space-y-reverse));margin-block-end:calc(calc(var(--spacing) * 3.5) * calc(1 - var(--tw-space-y-reverse)))}:where(.space-y-4>:not(:last-child)){--tw-space-y-reverse:0;margin-block-start:calc(calc(var(--spacing) * 4) * var(--tw-space-y-reverse));margin-block-end:calc(calc(var(--spacing) * 4) * calc(1 - var(--tw-space-y-reverse)))}:where(.space-y-5>:not(:last-child)){--tw-space-y-reverse:0;margin-block-start:calc(calc(var(--spacing) * 5) * var(--tw-space-y-reverse));margin-block-end:calc(calc(var(--spacing) * 5) * calc(1 - var(--tw-space-y-reverse)))}:where(.space-y-6>:not(:last-child)){--tw-space-y-reverse:0;margin-block-start:calc(calc(var(--spacing) * 6) * var(--tw-space-y-reverse));margin-block-end:calc(calc(var(--spacing) * 6) * calc(1 - var(--tw-space-y-reverse)))}.gap-x-2{column-gap:calc(var(--spacing) * 2)}.gap-x-2\\.5{column-gap:calc(var(--spacing) * 2.5)}.gap-x-3{column-gap:calc(var(--spacing) * 3)}.gap-x-4{column-gap:calc(var(--spacing) * 4)}.gap-x-6{column-gap:calc(var(--spacing) * 6)}.gap-y-0\\.5{row-gap:calc(var(--spacing) * .5)}.gap-y-1{row-gap:var(--spacing)}.gap-y-1\\.5{row-gap:calc(var(--spacing) * 1.5)}.gap-y-2{row-gap:calc(var(--spacing) * 2)}:where(.divide-y>:not(:last-child)){--tw-divide-y-reverse:0;border-bottom-style:var(--tw-border-style);border-top-style:var(--tw-border-style);border-top-width:calc(1px * var(--tw-divide-y-reverse));border-bottom-width:calc(1px * calc(1 - var(--tw-divide-y-reverse)))}:where(.divide-\\[\\#2B3038\\]>:not(:last-child)){border-color:#2b3038}:where(.divide-\\[\\#252A32\\]>:not(:last-child)){border-color:#252a32}:where(.divide-\\[\\#282b34\\]>:not(:last-child)){border-color:#282b34}:where(.divide-slate-100>:not(:last-child)){border-color:var(--color-slate-100)}:where(.divide-slate-200>:not(:last-child)){border-color:var(--color-slate-200)}.self-center{align-self:center}.self-end{align-self:flex-end}.self-start{align-self:flex-start}.truncate{text-overflow:ellipsis;white-space:nowrap;overflow:hidden}.overflow-auto{overflow:auto}.overflow-hidden{overflow:hidden}.overflow-visible{overflow:visible}.overflow-x-auto{overflow-x:auto}.overflow-y-auto{overflow-y:auto}.rounded{border-radius:.25rem}.rounded-2xl{border-radius:var(--radius-2xl)}.rounded-\\[1px\\]{border-radius:1px}.rounded-\\[2px\\]{border-radius:2px}.rounded-\\[3px\\]{border-radius:3px}.rounded-\\[4px\\]{border-radius:4px}.rounded-\\[5px\\]{border-radius:5px}.rounded-\\[6px\\]{border-radius:6px}.rounded-\\[7px\\]{border-radius:7px}.rounded-\\[8px\\]{border-radius:8px}.rounded-\\[10px\\]{border-radius:10px}.rounded-\\[12px\\]{border-radius:12px}.rounded-full{border-radius:2147483647px}.rounded-lg{border-radius:var(--radius-lg)}.rounded-md{border-radius:var(--radius-md)}.rounded-xl{border-radius:var(--radius-xl)}.border{border-style:var(--tw-border-style);border-width:1px}.border-2{border-style:var(--tw-border-style);border-width:2px}.border-4{border-style:var(--tw-border-style);border-width:4px}.border-y{border-block-style:var(--tw-border-style);border-block-width:1px}.border-t{border-top-style:var(--tw-border-style);border-top-width:1px}.border-r{border-right-style:var(--tw-border-style);border-right-width:1px}.border-r-0{border-right-style:var(--tw-border-style);border-right-width:0}.border-b{border-bottom-style:var(--tw-border-style);border-bottom-width:1px}.border-b-2{border-bottom-style:var(--tw-border-style);border-bottom-width:2px}.border-l{border-left-style:var(--tw-border-style);border-left-width:1px}.border-dashed{--tw-border-style:dashed;border-style:dashed}.\\!border-\\[\\#10b981\\]{border-color:#10b981!important}.border-\\[\\#2B3038\\]{border-color:#2b3038}.border-\\[\\#2F3540\\]{border-color:#2f3540}.border-\\[\\#2a2f38\\]{border-color:#2a2f38}.border-\\[\\#2a303a\\]{border-color:#2a303a}.border-\\[\\#2a453b\\]{border-color:#2a453b}.border-\\[\\#2b3038\\]{border-color:#2b3038}.border-\\[\\#2b5848\\]{border-color:#2b5848}.border-\\[\\#2c3f59\\]{border-color:#2c3f59}.border-\\[\\#2c5b4a\\]{border-color:#2c5b4a}.border-\\[\\#2c323c\\]{border-color:#2c323c}.border-\\[\\#2c323d\\]{border-color:#2c323d}.border-\\[\\#2c6650\\]{border-color:#2c6650}.border-\\[\\#2d333d\\]{border-color:#2d333d}.border-\\[\\#2d3440\\]{border-color:#2d3440}.border-\\[\\#2e6ff2\\]{border-color:#2e6ff2}.border-\\[\\#2e6ff2\\]\\/35{border-color:oklab(57.7636% -.0282059 -.206226/.35)}.border-\\[\\#2e6ff2\\]\\/40{border-color:oklab(57.7636% -.0282059 -.206226/.4)}.border-\\[\\#2f3b49\\]{border-color:#2f3b49}.border-\\[\\#2f3641\\]{border-color:#2f3641}.border-\\[\\#2f3642\\]{border-color:#2f3642}.border-\\[\\#3A414D\\]{border-color:#3a414d}.border-\\[\\#3E4652\\]{border-color:#3e4652}.border-\\[\\#3a3a3a\\]{border-color:#3a3a3a}.border-\\[\\#3b3b3b\\]{border-color:#3b3b3b}.border-\\[\\#3d3d3d\\]{border-color:#3d3d3d}.border-\\[\\#3d4251\\]{border-color:#3d4251}.border-\\[\\#3e3e3e\\]{border-color:#3e3e3e}.border-\\[\\#4a4a4a\\]{border-color:#4a4a4a}.border-\\[\\#5A6577\\]{border-color:#5a6577}.border-\\[\\#5B262B\\]{border-color:#5b262b}.border-\\[\\#6a3339\\]{border-color:#6a3339}.border-\\[\\#7A3139\\]{border-color:#7a3139}.border-\\[\\#7c3940\\]{border-color:#7c3940}.border-\\[\\#8c3d44\\]{border-color:#8c3d44}.border-\\[\\#8f3c42\\]{border-color:#8f3c42}.border-\\[\\#10B981\\]{border-color:#10b981}.border-\\[\\#10B981\\]\\/40{border-color:oklab(69.5873% -.142158 .0448781/.4)}.border-\\[\\#10B981\\]\\/50{border-color:oklab(69.5873% -.142158 .0448781/.5)}.border-\\[\\#10b981\\]{border-color:#10b981}.border-\\[\\#60A5FA\\]{border-color:#60a5fa}.border-\\[\\#60A5FA\\]\\/40{border-color:oklab(71.374% -.0380178 -.138248/.4)}.border-\\[\\#252A32\\]{border-color:#252a32}.border-\\[\\#262B33\\]{border-color:#262b33}.border-\\[\\#262b34\\]{border-color:#262b34}.border-\\[\\#272c35\\]{border-color:#272c35}.border-\\[\\#272e38\\]{border-color:#272e38}.border-\\[\\#282b34\\]{border-color:#282b34}.border-\\[\\#282d36\\]{border-color:#282d36}.border-\\[\\#282e37\\]{border-color:#282e37}.border-\\[\\#323a46\\]{border-color:#323a46}.border-\\[\\#333a47\\]{border-color:#333a47}.border-\\[\\#343B46\\]{border-color:#343b46}.border-\\[\\#343C4A\\]{border-color:#343c4a}.border-\\[\\#353c47\\]{border-color:#353c47}.border-\\[\\#363e4b\\]{border-color:#363e4b}.border-\\[\\#2563EB\\]{border-color:#2563eb}.border-\\[\\#2563EB\\]\\/50{border-color:oklab(54.615% -.026671 -.213549/.5)}.border-\\[\\#18191e\\]{border-color:#18191e}.border-\\[\\#25674D\\]{border-color:#25674d}.border-\\[\\#36507a\\]{border-color:#36507a}.border-\\[\\#38404E\\]{border-color:#38404e}.border-\\[\\#303642\\]{border-color:#303642}.border-\\[\\#313844\\]{border-color:#313844}.border-\\[\\#323842\\]{border-color:#323842}.border-\\[\\#323844\\]{border-color:#323844}.border-\\[\\#323945\\]{border-color:#323945}.border-\\[\\#363636\\]{border-color:#363636}.border-\\[\\#384354\\]{border-color:#384354}.border-\\[\\#424242\\]{border-color:#424242}.border-\\[\\#444444\\]{border-color:#444}.border-\\[\\#454545\\]{border-color:#454545}.border-\\[\\#D97706\\]\\/40{border-color:oklab(66.584% .082678 .133963/.4)}.border-\\[\\#EF4444\\]\\/40{border-color:oklab(63.6834% .187864 .0889285/.4)}.border-\\[\\#EF4444\\]\\/50{border-color:oklab(63.6834% .187864 .0889285/.5)}.border-\\[\\#c58af9\\]{border-color:#c58af9}.border-\\[\\#c58af9\\]\\/85{border-color:oklab(73.4696% .100082 -.131305/.85)}.border-\\[\\#eceff4\\]{border-color:#eceff4}.border-amber-200{border-color:var(--color-amber-200)}.border-amber-200\\/80{border-color:#fee685cc}@supports (color:color-mix(in lab, red, red)){.border-amber-200\\/80{border-color:color-mix(in oklab, var(--color-amber-200) 80%, transparent)}}.border-amber-300\\/35{border-color:#ffd23659}@supports (color:color-mix(in lab, red, red)){.border-amber-300\\/35{border-color:color-mix(in oklab, var(--color-amber-300) 35%, transparent)}}.border-amber-300\\/40{border-color:#ffd23666}@supports (color:color-mix(in lab, red, red)){.border-amber-300\\/40{border-color:color-mix(in oklab, var(--color-amber-300) 40%, transparent)}}.border-amber-400{border-color:var(--color-amber-400)}.border-amber-500\\/30{border-color:#f99c004d}@supports (color:color-mix(in lab, red, red)){.border-amber-500\\/30{border-color:color-mix(in oklab, var(--color-amber-500) 30%, transparent)}}.border-amber-500\\/35{border-color:#f99c0059}@supports (color:color-mix(in lab, red, red)){.border-amber-500\\/35{border-color:color-mix(in oklab, var(--color-amber-500) 35%, transparent)}}.border-amber-800{border-color:var(--color-amber-800)}.border-black\\/30{border-color:#0000004d}@supports (color:color-mix(in lab, red, red)){.border-black\\/30{border-color:color-mix(in oklab, var(--color-black) 30%, transparent)}}.border-black\\/40{border-color:#0006}@supports (color:color-mix(in lab, red, red)){.border-black\\/40{border-color:color-mix(in oklab, var(--color-black) 40%, transparent)}}.border-cyan-500\\/30{border-color:#00b7d74d}@supports (color:color-mix(in lab, red, red)){.border-cyan-500\\/30{border-color:color-mix(in oklab, var(--color-cyan-500) 30%, transparent)}}.border-emerald-200{border-color:var(--color-emerald-200)}.border-emerald-300\\/35{border-color:#5ee9b559}@supports (color:color-mix(in lab, red, red)){.border-emerald-300\\/35{border-color:color-mix(in oklab, var(--color-emerald-300) 35%, transparent)}}.border-emerald-300\\/40{border-color:#5ee9b566}@supports (color:color-mix(in lab, red, red)){.border-emerald-300\\/40{border-color:color-mix(in oklab, var(--color-emerald-300) 40%, transparent)}}.border-emerald-500\\/30{border-color:#00bb7f4d}@supports (color:color-mix(in lab, red, red)){.border-emerald-500\\/30{border-color:color-mix(in oklab, var(--color-emerald-500) 30%, transparent)}}.border-emerald-500\\/35{border-color:#00bb7f59}@supports (color:color-mix(in lab, red, red)){.border-emerald-500\\/35{border-color:color-mix(in oklab, var(--color-emerald-500) 35%, transparent)}}.border-emerald-500\\/40{border-color:#00bb7f66}@supports (color:color-mix(in lab, red, red)){.border-emerald-500\\/40{border-color:color-mix(in oklab, var(--color-emerald-500) 40%, transparent)}}.border-emerald-900{border-color:var(--color-emerald-900)}.border-orange-300\\/35{border-color:#ffb96d59}@supports (color:color-mix(in lab, red, red)){.border-orange-300\\/35{border-color:color-mix(in oklab, var(--color-orange-300) 35%, transparent)}}.border-purple-100{border-color:var(--color-purple-100)}.border-purple-200{border-color:var(--color-purple-200)}.border-purple-200\\/40{border-color:#e9d5ff66}@supports (color:color-mix(in lab, red, red)){.border-purple-200\\/40{border-color:color-mix(in oklab, var(--color-purple-200) 40%, transparent)}}.border-rose-200{border-color:var(--color-rose-200)}.border-rose-300\\/35{border-color:#ffa2ae59}@supports (color:color-mix(in lab, red, red)){.border-rose-300\\/35{border-color:color-mix(in oklab, var(--color-rose-300) 35%, transparent)}}.border-rose-300\\/45{border-color:#ffa2ae73}@supports (color:color-mix(in lab, red, red)){.border-rose-300\\/45{border-color:color-mix(in oklab, var(--color-rose-300) 45%, transparent)}}.border-rose-400{border-color:var(--color-rose-400)}.border-rose-400\\/35{border-color:#ff667f59}@supports (color:color-mix(in lab, red, red)){.border-rose-400\\/35{border-color:color-mix(in oklab, var(--color-rose-400) 35%, transparent)}}.border-rose-400\\/40{border-color:#ff667f66}@supports (color:color-mix(in lab, red, red)){.border-rose-400\\/40{border-color:color-mix(in oklab, var(--color-rose-400) 40%, transparent)}}.border-sky-300\\/35{border-color:#77d4ff59}@supports (color:color-mix(in lab, red, red)){.border-sky-300\\/35{border-color:color-mix(in oklab, var(--color-sky-300) 35%, transparent)}}.border-sky-300\\/45{border-color:#77d4ff73}@supports (color:color-mix(in lab, red, red)){.border-sky-300\\/45{border-color:color-mix(in oklab, var(--color-sky-300) 45%, transparent)}}.border-slate-100{border-color:var(--color-slate-100)}.border-slate-200{border-color:var(--color-slate-200)}.border-slate-200\\/80{border-color:#e2e8f0cc}@supports (color:color-mix(in lab, red, red)){.border-slate-200\\/80{border-color:color-mix(in oklab, var(--color-slate-200) 80%, transparent)}}.border-slate-200\\/90{border-color:#e2e8f0e6}@supports (color:color-mix(in lab, red, red)){.border-slate-200\\/90{border-color:color-mix(in oklab, var(--color-slate-200) 90%, transparent)}}.border-slate-300{border-color:var(--color-slate-300)}.border-slate-700{border-color:var(--color-slate-700)}.border-slate-800{border-color:var(--color-slate-800)}.border-slate-900{border-color:var(--color-slate-900)}.border-transparent{border-color:#0000}.border-violet-500\\/30{border-color:#8d54ff4d}@supports (color:color-mix(in lab, red, red)){.border-violet-500\\/30{border-color:color-mix(in oklab, var(--color-violet-500) 30%, transparent)}}.border-violet-500\\/35{border-color:#8d54ff59}@supports (color:color-mix(in lab, red, red)){.border-violet-500\\/35{border-color:color-mix(in oklab, var(--color-violet-500) 35%, transparent)}}.border-white{border-color:var(--color-white)}.border-white\\/10{border-color:#ffffff1a}@supports (color:color-mix(in lab, red, red)){.border-white\\/10{border-color:color-mix(in oklab, var(--color-white) 10%, transparent)}}.border-white\\/15{border-color:#ffffff26}@supports (color:color-mix(in lab, red, red)){.border-white\\/15{border-color:color-mix(in oklab, var(--color-white) 15%, transparent)}}.border-white\\/20{border-color:#fff3}@supports (color:color-mix(in lab, red, red)){.border-white\\/20{border-color:color-mix(in oklab, var(--color-white) 20%, transparent)}}.border-white\\/25{border-color:#ffffff40}@supports (color:color-mix(in lab, red, red)){.border-white\\/25{border-color:color-mix(in oklab, var(--color-white) 25%, transparent)}}.border-white\\/40{border-color:#fff6}@supports (color:color-mix(in lab, red, red)){.border-white\\/40{border-color:color-mix(in oklab, var(--color-white) 40%, transparent)}}.border-white\\/\\[0\\.04\\]{border-color:#ffffff0a}@supports (color:color-mix(in lab, red, red)){.border-white\\/\\[0\\.04\\]{border-color:color-mix(in oklab, var(--color-white) 4%, transparent)}}.border-white\\/\\[0\\.07\\]{border-color:#ffffff12}@supports (color:color-mix(in lab, red, red)){.border-white\\/\\[0\\.07\\]{border-color:color-mix(in oklab, var(--color-white) 7.0%, transparent)}}.\\!bg-\\[\\#173026\\]{background-color:#173026!important}.bg-\\[\\#1B1E23\\]{background-color:#1b1e23}.bg-\\[\\#1B1E23\\]\\/95{background-color:oklab(23.407% -.00172221 -.0105011/.95)}.bg-\\[\\#1E232B\\]{background-color:#1e232b}.bg-\\[\\#1a1d22\\]{background-color:#1a1d22}.bg-\\[\\#1b1e23\\]{background-color:#1b1e23}.bg-\\[\\#1b1f25\\]{background-color:#1b1f25}.bg-\\[\\#1d2128\\]{background-color:#1d2128}.bg-\\[\\#1e1e1e\\]{background-color:#1e1e1e}.bg-\\[\\#1e242d\\]{background-color:#1e242d}.bg-\\[\\#1f2329\\]{background-color:#1f2329}.bg-\\[\\#2A2F37\\]{background-color:#2a2f37}.bg-\\[\\#2B1B1D\\]{background-color:#2b1b1d}.bg-\\[\\#2B3038\\]{background-color:#2b3038}.bg-\\[\\#2a1b1d\\]{background-color:#2a1b1d}.bg-\\[\\#2a313c\\]{background-color:#2a313c}.bg-\\[\\#2b2b2b\\]{background-color:#2b2b2b}.bg-\\[\\#2b3038\\]{background-color:#2b3038}.bg-\\[\\#2c1a1c\\]{background-color:#2c1a1c}.bg-\\[\\#2c2c2c\\]{background-color:#2c2c2c}.bg-\\[\\#2e6ff2\\]{background-color:#2e6ff2}.bg-\\[\\#2e6ff2\\]\\/10{background-color:oklab(57.7636% -.0282059 -.206226/.1)}.bg-\\[\\#2e6ff2\\]\\/12{background-color:oklab(57.7636% -.0282059 -.206226/.12)}.bg-\\[\\#2e6ff2\\]\\/14{background-color:oklab(57.7636% -.0282059 -.206226/.14)}.bg-\\[\\#2e6ff2\\]\\/15{background-color:oklab(57.7636% -.0282059 -.206226/.15)}.bg-\\[\\#2f1b1e\\]{background-color:#2f1b1e}.bg-\\[\\#7A3139\\]{background-color:#7a3139}.bg-\\[\\#10B981\\]{background-color:#10b981}.bg-\\[\\#10B981\\]\\/10{background-color:oklab(69.5873% -.142158 .0448781/.1)}.bg-\\[\\#10B981\\]\\/14{background-color:oklab(69.5873% -.142158 .0448781/.14)}.bg-\\[\\#10B981\\]\\/15{background-color:oklab(69.5873% -.142158 .0448781/.15)}.bg-\\[\\#10B981\\]\\/20{background-color:oklab(69.5873% -.142158 .0448781/.2)}.bg-\\[\\#10b981\\]{background-color:#10b981}.bg-\\[\\#60A5FA\\]{background-color:#60a5fa}.bg-\\[\\#60A5FA\\]\\/10{background-color:oklab(71.374% -.0380178 -.138248/.1)}.bg-\\[\\#152b24\\]{background-color:#152b24}.bg-\\[\\#162b23\\]{background-color:#162b23}.bg-\\[\\#171A1F\\],.bg-\\[\\#171a1f\\]{background-color:#171a1f}.bg-\\[\\#171d24\\]{background-color:#171d24}.bg-\\[\\#181B20\\],.bg-\\[\\#181b20\\]{background-color:#181b20}.bg-\\[\\#181c21\\]{background-color:#181c21}.bg-\\[\\#191C21\\]{background-color:#191c21}.bg-\\[\\#252A32\\],.bg-\\[\\#252a32\\]{background-color:#252a32}.bg-\\[\\#252a33\\]{background-color:#252a33}.bg-\\[\\#272a32\\]{background-color:#272a32}.bg-\\[\\#272c35\\]{background-color:#272c35}.bg-\\[\\#2563EB\\]{background-color:#2563eb}.bg-\\[\\#2563EB\\]\\/15{background-color:oklab(54.615% -.026671 -.213549/.15)}.bg-\\[\\#2563eb\\]{background-color:#2563eb}.bg-\\[\\#13171c\\]{background-color:#13171c}.bg-\\[\\#14161a\\]{background-color:#14161a}.bg-\\[\\#14171c\\]{background-color:#14171c}.bg-\\[\\#15181C\\],.bg-\\[\\#15181c\\]{background-color:#15181c}.bg-\\[\\#15181d\\]{background-color:#15181d}.bg-\\[\\#16191D\\]{background-color:#16191d}.bg-\\[\\#16191e\\]{background-color:#16191e}.bg-\\[\\#16191e\\]\\/95{background-color:oklab(21.2479% -.00176824 -.0107652/.95)}.bg-\\[\\#18191e\\]{background-color:#18191e}.bg-\\[\\#18211f\\]{background-color:#18211f}.bg-\\[\\#18212d\\]{background-color:#18212d}.bg-\\[\\#20242a\\]{background-color:#20242a}.bg-\\[\\#20242b\\]{background-color:#20242b}.bg-\\[\\#21262e\\]{background-color:#21262e}.bg-\\[\\#22262C\\],.bg-\\[\\#22262c\\]{background-color:#22262c}.bg-\\[\\#64748B\\]{background-color:#64748b}.bg-\\[\\#111215\\]{background-color:#111215}.bg-\\[\\#111215\\]\\/95{background-color:oklab(18.243% .00011649 -.00632748/.95)}.bg-\\[\\#111316\\]{background-color:#111316}.bg-\\[\\#121316\\]{background-color:#121316}.bg-\\[\\#121417\\]{background-color:#121417}.bg-\\[\\#141619\\]{background-color:#141619}.bg-\\[\\#162620\\]{background-color:#162620}.bg-\\[\\#162721\\]{background-color:#162721}.bg-\\[\\#162922\\]{background-color:#162922}.bg-\\[\\#172822\\]{background-color:#172822}.bg-\\[\\#173026\\]{background-color:#173026}.bg-\\[\\#182521\\]{background-color:#182521}.bg-\\[\\#192231\\]{background-color:#192231}.bg-\\[\\#202020\\]{background-color:#202020}.bg-\\[\\#202228\\]{background-color:#202228}.bg-\\[\\#222730\\]{background-color:#222730}.bg-\\[\\#241618\\]{background-color:#241618}.bg-\\[\\#242424\\]{background-color:#242424}.bg-\\[\\#242931\\]{background-color:#242931}.bg-\\[\\#242932\\]{background-color:#242932}.bg-\\[\\#262626\\]{background-color:#262626}.bg-\\[\\#323232\\]{background-color:#323232}.bg-\\[\\#333333\\]{background-color:#333}.bg-\\[\\#383838\\]{background-color:#383838}.bg-\\[\\#D97706\\]{background-color:#d97706}.bg-\\[\\#D97706\\]\\/10{background-color:oklab(66.584% .082678 .133963/.1)}.bg-\\[\\#DC2626\\]{background-color:#dc2626}.bg-\\[\\#EF4444\\]{background-color:#ef4444}.bg-\\[\\#EF4444\\]\\/10{background-color:oklab(63.6834% .187864 .0889285/.1)}.bg-\\[\\#EF4444\\]\\/15{background-color:oklab(63.6834% .187864 .0889285/.15)}.bg-\\[\\#c58af9\\]{background-color:#c58af9}.bg-\\[\\#c58af9\\]\\/20{background-color:oklab(73.4696% .100082 -.131305/.2)}.bg-\\[\\#c58af9\\]\\/25{background-color:oklab(73.4696% .100082 -.131305/.25)}.bg-amber-50{background-color:var(--color-amber-50)}.bg-amber-50\\/40{background-color:#fffbeb66}@supports (color:color-mix(in lab, red, red)){.bg-amber-50\\/40{background-color:color-mix(in oklab, var(--color-amber-50) 40%, transparent)}}.bg-amber-50\\/50{background-color:#fffbeb80}@supports (color:color-mix(in lab, red, red)){.bg-amber-50\\/50{background-color:color-mix(in oklab, var(--color-amber-50) 50%, transparent)}}.bg-amber-50\\/60{background-color:#fffbeb99}@supports (color:color-mix(in lab, red, red)){.bg-amber-50\\/60{background-color:color-mix(in oklab, var(--color-amber-50) 60%, transparent)}}.bg-amber-50\\/70{background-color:#fffbebb3}@supports (color:color-mix(in lab, red, red)){.bg-amber-50\\/70{background-color:color-mix(in oklab, var(--color-amber-50) 70%, transparent)}}.bg-amber-50\\/90{background-color:#fffbebe6}@supports (color:color-mix(in lab, red, red)){.bg-amber-50\\/90{background-color:color-mix(in oklab, var(--color-amber-50) 90%, transparent)}}.bg-amber-400{background-color:var(--color-amber-400)}.bg-amber-400\\/20{background-color:#fcbb0033}@supports (color:color-mix(in lab, red, red)){.bg-amber-400\\/20{background-color:color-mix(in oklab, var(--color-amber-400) 20%, transparent)}}.bg-amber-500{background-color:var(--color-amber-500)}.bg-amber-500\\/10{background-color:#f99c001a}@supports (color:color-mix(in lab, red, red)){.bg-amber-500\\/10{background-color:color-mix(in oklab, var(--color-amber-500) 10%, transparent)}}.bg-amber-500\\/12{background-color:#f99c001f}@supports (color:color-mix(in lab, red, red)){.bg-amber-500\\/12{background-color:color-mix(in oklab, var(--color-amber-500) 12%, transparent)}}.bg-amber-500\\/15{background-color:#f99c0026}@supports (color:color-mix(in lab, red, red)){.bg-amber-500\\/15{background-color:color-mix(in oklab, var(--color-amber-500) 15%, transparent)}}.bg-amber-500\\/20{background-color:#f99c0033}@supports (color:color-mix(in lab, red, red)){.bg-amber-500\\/20{background-color:color-mix(in oklab, var(--color-amber-500) 20%, transparent)}}.bg-amber-800{background-color:var(--color-amber-800)}.bg-amber-900{background-color:var(--color-amber-900)}.bg-black\\/15{background-color:#00000026}@supports (color:color-mix(in lab, red, red)){.bg-black\\/15{background-color:color-mix(in oklab, var(--color-black) 15%, transparent)}}.bg-black\\/20{background-color:#0003}@supports (color:color-mix(in lab, red, red)){.bg-black\\/20{background-color:color-mix(in oklab, var(--color-black) 20%, transparent)}}.bg-black\\/25{background-color:#00000040}@supports (color:color-mix(in lab, red, red)){.bg-black\\/25{background-color:color-mix(in oklab, var(--color-black) 25%, transparent)}}.bg-black\\/30{background-color:#0000004d}@supports (color:color-mix(in lab, red, red)){.bg-black\\/30{background-color:color-mix(in oklab, var(--color-black) 30%, transparent)}}.bg-black\\/40{background-color:#0006}@supports (color:color-mix(in lab, red, red)){.bg-black\\/40{background-color:color-mix(in oklab, var(--color-black) 40%, transparent)}}.bg-black\\/45{background-color:#00000073}@supports (color:color-mix(in lab, red, red)){.bg-black\\/45{background-color:color-mix(in oklab, var(--color-black) 45%, transparent)}}.bg-black\\/60{background-color:#0009}@supports (color:color-mix(in lab, red, red)){.bg-black\\/60{background-color:color-mix(in oklab, var(--color-black) 60%, transparent)}}.bg-black\\/65{background-color:#000000a6}@supports (color:color-mix(in lab, red, red)){.bg-black\\/65{background-color:color-mix(in oklab, var(--color-black) 65%, transparent)}}.bg-black\\/75{background-color:#000000bf}@supports (color:color-mix(in lab, red, red)){.bg-black\\/75{background-color:color-mix(in oklab, var(--color-black) 75%, transparent)}}.bg-cyan-400{background-color:var(--color-cyan-400)}.bg-cyan-500\\/12{background-color:#00b7d71f}@supports (color:color-mix(in lab, red, red)){.bg-cyan-500\\/12{background-color:color-mix(in oklab, var(--color-cyan-500) 12%, transparent)}}.bg-emerald-50{background-color:var(--color-emerald-50)}.bg-emerald-50\\/30{background-color:#ecfdf54d}@supports (color:color-mix(in lab, red, red)){.bg-emerald-50\\/30{background-color:color-mix(in oklab, var(--color-emerald-50) 30%, transparent)}}.bg-emerald-50\\/40{background-color:#ecfdf566}@supports (color:color-mix(in lab, red, red)){.bg-emerald-50\\/40{background-color:color-mix(in oklab, var(--color-emerald-50) 40%, transparent)}}.bg-emerald-50\\/50{background-color:#ecfdf580}@supports (color:color-mix(in lab, red, red)){.bg-emerald-50\\/50{background-color:color-mix(in oklab, var(--color-emerald-50) 50%, transparent)}}.bg-emerald-50\\/60{background-color:#ecfdf599}@supports (color:color-mix(in lab, red, red)){.bg-emerald-50\\/60{background-color:color-mix(in oklab, var(--color-emerald-50) 60%, transparent)}}.bg-emerald-400{background-color:var(--color-emerald-400)}.bg-emerald-400\\/20{background-color:#00d29433}@supports (color:color-mix(in lab, red, red)){.bg-emerald-400\\/20{background-color:color-mix(in oklab, var(--color-emerald-400) 20%, transparent)}}.bg-emerald-500\\/10{background-color:#00bb7f1a}@supports (color:color-mix(in lab, red, red)){.bg-emerald-500\\/10{background-color:color-mix(in oklab, var(--color-emerald-500) 10%, transparent)}}.bg-emerald-500\\/12{background-color:#00bb7f1f}@supports (color:color-mix(in lab, red, red)){.bg-emerald-500\\/12{background-color:color-mix(in oklab, var(--color-emerald-500) 12%, transparent)}}.bg-emerald-500\\/15{background-color:#00bb7f26}@supports (color:color-mix(in lab, red, red)){.bg-emerald-500\\/15{background-color:color-mix(in oklab, var(--color-emerald-500) 15%, transparent)}}.bg-emerald-600{background-color:var(--color-emerald-600)}.bg-emerald-800{background-color:var(--color-emerald-800)}.bg-emerald-900{background-color:var(--color-emerald-900)}.bg-orange-400\\/20{background-color:#ff8b1a33}@supports (color:color-mix(in lab, red, red)){.bg-orange-400\\/20{background-color:color-mix(in oklab, var(--color-orange-400) 20%, transparent)}}.bg-purple-50{background-color:var(--color-purple-50)}.bg-purple-300\\/25{background-color:#d9b3ff40}@supports (color:color-mix(in lab, red, red)){.bg-purple-300\\/25{background-color:color-mix(in oklab, var(--color-purple-300) 25%, transparent)}}.bg-purple-600{background-color:var(--color-purple-600)}.bg-rose-50{background-color:var(--color-rose-50)}.bg-rose-50\\/40{background-color:#fff1f266}@supports (color:color-mix(in lab, red, red)){.bg-rose-50\\/40{background-color:color-mix(in oklab, var(--color-rose-50) 40%, transparent)}}.bg-rose-400\\/20{background-color:#ff667f33}@supports (color:color-mix(in lab, red, red)){.bg-rose-400\\/20{background-color:color-mix(in oklab, var(--color-rose-400) 20%, transparent)}}.bg-rose-400\\/25{background-color:#ff667f40}@supports (color:color-mix(in lab, red, red)){.bg-rose-400\\/25{background-color:color-mix(in oklab, var(--color-rose-400) 25%, transparent)}}.bg-rose-500{background-color:var(--color-rose-500)}.bg-rose-500\\/15{background-color:#ff235726}@supports (color:color-mix(in lab, red, red)){.bg-rose-500\\/15{background-color:color-mix(in oklab, var(--color-rose-500) 15%, transparent)}}.bg-rose-700{background-color:var(--color-rose-700)}.bg-rose-900{background-color:var(--color-rose-900)}.bg-sky-400\\/20{background-color:#00bcfe33}@supports (color:color-mix(in lab, red, red)){.bg-sky-400\\/20{background-color:color-mix(in oklab, var(--color-sky-400) 20%, transparent)}}.bg-sky-400\\/25{background-color:#00bcfe40}@supports (color:color-mix(in lab, red, red)){.bg-sky-400\\/25{background-color:color-mix(in oklab, var(--color-sky-400) 25%, transparent)}}.bg-slate-50{background-color:var(--color-slate-50)}.bg-slate-50\\/50{background-color:#f8fafc80}@supports (color:color-mix(in lab, red, red)){.bg-slate-50\\/50{background-color:color-mix(in oklab, var(--color-slate-50) 50%, transparent)}}.bg-slate-50\\/60{background-color:#f8fafc99}@supports (color:color-mix(in lab, red, red)){.bg-slate-50\\/60{background-color:color-mix(in oklab, var(--color-slate-50) 60%, transparent)}}.bg-slate-50\\/70{background-color:#f8fafcb3}@supports (color:color-mix(in lab, red, red)){.bg-slate-50\\/70{background-color:color-mix(in oklab, var(--color-slate-50) 70%, transparent)}}.bg-slate-100{background-color:var(--color-slate-100)}.bg-slate-200{background-color:var(--color-slate-200)}.bg-slate-700{background-color:var(--color-slate-700)}.bg-slate-800{background-color:var(--color-slate-800)}.bg-slate-900{background-color:var(--color-slate-900)}.bg-slate-900\\/40{background-color:#0f172b66}@supports (color:color-mix(in lab, red, red)){.bg-slate-900\\/40{background-color:color-mix(in oklab, var(--color-slate-900) 40%, transparent)}}.bg-slate-900\\/45{background-color:#0f172b73}@supports (color:color-mix(in lab, red, red)){.bg-slate-900\\/45{background-color:color-mix(in oklab, var(--color-slate-900) 45%, transparent)}}.bg-slate-900\\/50{background-color:#0f172b80}@supports (color:color-mix(in lab, red, red)){.bg-slate-900\\/50{background-color:color-mix(in oklab, var(--color-slate-900) 50%, transparent)}}.bg-transparent{background-color:#0000}.bg-violet-400{background-color:var(--color-violet-400)}.bg-violet-500\\/12{background-color:#8d54ff1f}@supports (color:color-mix(in lab, red, red)){.bg-violet-500\\/12{background-color:color-mix(in oklab, var(--color-violet-500) 12%, transparent)}}.bg-violet-500\\/15{background-color:#8d54ff26}@supports (color:color-mix(in lab, red, red)){.bg-violet-500\\/15{background-color:color-mix(in oklab, var(--color-violet-500) 15%, transparent)}}.bg-white{background-color:var(--color-white)}.bg-white\\/10{background-color:#ffffff1a}@supports (color:color-mix(in lab, red, red)){.bg-white\\/10{background-color:color-mix(in oklab, var(--color-white) 10%, transparent)}}.bg-white\\/15{background-color:#ffffff26}@supports (color:color-mix(in lab, red, red)){.bg-white\\/15{background-color:color-mix(in oklab, var(--color-white) 15%, transparent)}}.bg-white\\/20{background-color:#fff3}@supports (color:color-mix(in lab, red, red)){.bg-white\\/20{background-color:color-mix(in oklab, var(--color-white) 20%, transparent)}}.bg-white\\/80{background-color:#fffc}@supports (color:color-mix(in lab, red, red)){.bg-white\\/80{background-color:color-mix(in oklab, var(--color-white) 80%, transparent)}}.bg-white\\/90{background-color:#ffffffe6}@supports (color:color-mix(in lab, red, red)){.bg-white\\/90{background-color:color-mix(in oklab, var(--color-white) 90%, transparent)}}.bg-white\\/\\[0\\.07\\]{background-color:#ffffff12}@supports (color:color-mix(in lab, red, red)){.bg-white\\/\\[0\\.07\\]{background-color:color-mix(in oklab, var(--color-white) 7.0%, transparent)}}.bg-gradient-to-br{--tw-gradient-position:to bottom right in oklab;background-image:linear-gradient(var(--tw-gradient-stops))}.bg-radial{--tw-gradient-position:in oklab;background-image:radial-gradient(var(--tw-gradient-stops))}.from-\\[\\#0e1628\\]{--tw-gradient-from:#0e1628;--tw-gradient-stops:var(--tw-gradient-via-stops,var(--tw-gradient-position), var(--tw-gradient-from) var(--tw-gradient-from-position), var(--tw-gradient-to) var(--tw-gradient-to-position))}.from-transparent{--tw-gradient-from:transparent;--tw-gradient-stops:var(--tw-gradient-via-stops,var(--tw-gradient-position), var(--tw-gradient-from) var(--tw-gradient-from-position), var(--tw-gradient-to) var(--tw-gradient-to-position))}.via-\\[\\#121316\\]{--tw-gradient-via:#121316;--tw-gradient-via-stops:var(--tw-gradient-position), var(--tw-gradient-from) var(--tw-gradient-from-position), var(--tw-gradient-via) var(--tw-gradient-via-position), var(--tw-gradient-to) var(--tw-gradient-to-position);--tw-gradient-stops:var(--tw-gradient-via-stops)}.to-\\[\\#121316\\]{--tw-gradient-to:#121316;--tw-gradient-stops:var(--tw-gradient-via-stops,var(--tw-gradient-position), var(--tw-gradient-from) var(--tw-gradient-from-position), var(--tw-gradient-to) var(--tw-gradient-to-position))}.to-\\[\\#c58af9\\]\\/15{--tw-gradient-to:oklab(73.4696% .100082 -.131305/.15);--tw-gradient-stops:var(--tw-gradient-via-stops,var(--tw-gradient-position), var(--tw-gradient-from) var(--tw-gradient-from-position), var(--tw-gradient-to) var(--tw-gradient-to-position))}.stroke-\\[2\\.5\\]{stroke-width:2.5px}.object-contain{object-fit:contain}.object-cover{object-fit:cover}.p-0\\.5{padding:calc(var(--spacing) * .5)}.p-1{padding:var(--spacing)}.p-1\\.5{padding:calc(var(--spacing) * 1.5)}.p-2{padding:calc(var(--spacing) * 2)}.p-2\\.5{padding:calc(var(--spacing) * 2.5)}.p-3{padding:calc(var(--spacing) * 3)}.p-3\\.5{padding:calc(var(--spacing) * 3.5)}.p-4{padding:calc(var(--spacing) * 4)}.p-5{padding:calc(var(--spacing) * 5)}.p-6{padding:calc(var(--spacing) * 6)}.p-8{padding:calc(var(--spacing) * 8)}.p-10{padding:calc(var(--spacing) * 10)}.p-12{padding:calc(var(--spacing) * 12)}.px-0\\.5{padding-inline:calc(var(--spacing) * .5)}.px-1{padding-inline:var(--spacing)}.px-1\\.5{padding-inline:calc(var(--spacing) * 1.5)}.px-2{padding-inline:calc(var(--spacing) * 2)}.px-2\\.5{padding-inline:calc(var(--spacing) * 2.5)}.px-3{padding-inline:calc(var(--spacing) * 3)}.px-3\\.5{padding-inline:calc(var(--spacing) * 3.5)}.px-4{padding-inline:calc(var(--spacing) * 4)}.px-5{padding-inline:calc(var(--spacing) * 5)}.px-6{padding-inline:calc(var(--spacing) * 6)}.py-0\\.5{padding-block:calc(var(--spacing) * .5)}.py-1{padding-block:var(--spacing)}.py-1\\.5{padding-block:calc(var(--spacing) * 1.5)}.py-2{padding-block:calc(var(--spacing) * 2)}.py-2\\.5{padding-block:calc(var(--spacing) * 2.5)}.py-3{padding-block:calc(var(--spacing) * 3)}.py-3\\.5{padding-block:calc(var(--spacing) * 3.5)}.py-4{padding-block:calc(var(--spacing) * 4)}.py-5{padding-block:calc(var(--spacing) * 5)}.py-6{padding-block:calc(var(--spacing) * 6)}.py-7{padding-block:calc(var(--spacing) * 7)}.py-8{padding-block:calc(var(--spacing) * 8)}.py-10{padding-block:calc(var(--spacing) * 10)}.py-12{padding-block:calc(var(--spacing) * 12)}.py-\\[1px\\]{padding-block:1px}.pt-0\\.5{padding-top:calc(var(--spacing) * .5)}.pt-1{padding-top:var(--spacing)}.pt-1\\.5{padding-top:calc(var(--spacing) * 1.5)}.pt-2{padding-top:calc(var(--spacing) * 2)}.pt-2\\.5{padding-top:calc(var(--spacing) * 2.5)}.pt-3{padding-top:calc(var(--spacing) * 3)}.pt-3\\.5{padding-top:calc(var(--spacing) * 3.5)}.pt-4{padding-top:calc(var(--spacing) * 4)}.pt-5{padding-top:calc(var(--spacing) * 5)}.pt-11{padding-top:calc(var(--spacing) * 11)}.pr-0\\.5{padding-right:calc(var(--spacing) * .5)}.pr-1{padding-right:var(--spacing)}.pr-2{padding-right:calc(var(--spacing) * 2)}.pr-2\\.5{padding-right:calc(var(--spacing) * 2.5)}.pr-3{padding-right:calc(var(--spacing) * 3)}.pr-6{padding-right:calc(var(--spacing) * 6)}.pr-8{padding-right:calc(var(--spacing) * 8)}.pr-10{padding-right:calc(var(--spacing) * 10)}.pb-1{padding-bottom:var(--spacing)}.pb-1\\.5{padding-bottom:calc(var(--spacing) * 1.5)}.pb-2{padding-bottom:calc(var(--spacing) * 2)}.pb-2\\.5{padding-bottom:calc(var(--spacing) * 2.5)}.pb-3{padding-bottom:calc(var(--spacing) * 3)}.pb-3\\.5{padding-bottom:calc(var(--spacing) * 3.5)}.pb-4{padding-bottom:calc(var(--spacing) * 4)}.pb-5{padding-bottom:calc(var(--spacing) * 5)}.pb-12{padding-bottom:calc(var(--spacing) * 12)}.pl-1{padding-left:var(--spacing)}.pl-2{padding-left:calc(var(--spacing) * 2)}.pl-2\\.5{padding-left:calc(var(--spacing) * 2.5)}.pl-3{padding-left:calc(var(--spacing) * 3)}.pl-4{padding-left:calc(var(--spacing) * 4)}.pl-5{padding-left:calc(var(--spacing) * 5)}.pl-6{padding-left:calc(var(--spacing) * 6)}.pl-8{padding-left:calc(var(--spacing) * 8)}.text-center{text-align:center}.text-left{text-align:left}.text-right{text-align:right}.align-bottom{vertical-align:bottom}.align-top{vertical-align:top}.font-mono{font-family:var(--font-mono)}.font-sans{font-family:var(--font-sans)}.font-serif{font-family:var(--font-serif)}.text-2xl{font-size:var(--text-2xl);line-height:var(--tw-leading,var(--text-2xl--line-height))}.text-3xl{font-size:var(--text-3xl);line-height:var(--tw-leading,var(--text-3xl--line-height))}.text-base{font-size:var(--text-base);line-height:var(--tw-leading,var(--text-base--line-height))}.text-lg{font-size:var(--text-lg);line-height:var(--tw-leading,var(--text-lg--line-height))}.text-sm{font-size:var(--text-sm);line-height:var(--tw-leading,var(--text-sm--line-height))}.text-xl{font-size:var(--text-xl);line-height:var(--tw-leading,var(--text-xl--line-height))}.text-xs{font-size:var(--text-xs);line-height:var(--tw-leading,var(--text-xs--line-height))}.text-\\[8\\.5px\\]{font-size:8.5px}.text-\\[8\\.7px\\]{font-size:8.7px}.text-\\[9\\.5px\\]{font-size:9.5px}.text-\\[9px\\]{font-size:9px}.text-\\[10\\.5px\\]{font-size:10.5px}.text-\\[10px\\]{font-size:10px}.text-\\[11\\.5px\\]{font-size:11.5px}.text-\\[11px\\]{font-size:11px}.text-\\[12\\.5px\\]{font-size:12.5px}.text-\\[12px\\]{font-size:12px}.text-\\[13\\.5px\\]{font-size:13.5px}.text-\\[13px\\]{font-size:13px}.text-\\[14\\.5px\\]{font-size:14.5px}.text-\\[14px\\]{font-size:14px}.text-\\[15\\.5px\\]{font-size:15.5px}.text-\\[15px\\]{font-size:15px}.text-\\[16px\\]{font-size:16px}.text-\\[17px\\]{font-size:17px}.text-\\[18px\\]{font-size:18px}.text-\\[19px\\]{font-size:19px}.text-\\[20px\\]{font-size:20px}.text-\\[22px\\]{font-size:22px}.text-\\[24px\\]{font-size:24px}.leading-\\[1\\.3\\]{--tw-leading:1.3;line-height:1.3}.leading-\\[1\\.5\\]{--tw-leading:1.5;line-height:1.5}.leading-\\[1\\.6\\]{--tw-leading:1.6;line-height:1.6}.leading-\\[1\\.42\\]{--tw-leading:1.42;line-height:1.42}.leading-\\[1\\.45\\]{--tw-leading:1.45;line-height:1.45}.leading-\\[1\\.55\\]{--tw-leading:1.55;line-height:1.55}.leading-\\[1\\.65\\]{--tw-leading:1.65;line-height:1.65}.leading-none{--tw-leading:1;line-height:1}.leading-relaxed{--tw-leading:var(--leading-relaxed);line-height:var(--leading-relaxed)}.leading-snug{--tw-leading:var(--leading-snug);line-height:var(--leading-snug)}.leading-tight{--tw-leading:var(--leading-tight);line-height:var(--leading-tight)}.font-bold{--tw-font-weight:var(--font-weight-bold);font-weight:var(--font-weight-bold)}.font-medium{--tw-font-weight:var(--font-weight-medium);font-weight:var(--font-weight-medium)}.font-normal{--tw-font-weight:var(--font-weight-normal);font-weight:var(--font-weight-normal)}.font-semibold{--tw-font-weight:var(--font-weight-semibold);font-weight:var(--font-weight-semibold)}.tracking-\\[-0\\.01em\\]{--tw-tracking:-.01em;letter-spacing:-.01em}.tracking-\\[0\\.01em\\]{--tw-tracking:.01em;letter-spacing:.01em}.tracking-\\[0\\.1em\\]{--tw-tracking:.1em;letter-spacing:.1em}.tracking-\\[0\\.04em\\]{--tw-tracking:.04em;letter-spacing:.04em}.tracking-\\[0\\.05em\\]{--tw-tracking:.05em;letter-spacing:.05em}.tracking-\\[0\\.06em\\]{--tw-tracking:.06em;letter-spacing:.06em}.tracking-\\[0\\.07em\\]{--tw-tracking:.07em;letter-spacing:.07em}.tracking-\\[0\\.08em\\]{--tw-tracking:.08em;letter-spacing:.08em}.tracking-\\[0\\.16em\\]{--tw-tracking:.16em;letter-spacing:.16em}.tracking-tight{--tw-tracking:var(--tracking-tight);letter-spacing:var(--tracking-tight)}.tracking-wide{--tw-tracking:var(--tracking-wide);letter-spacing:var(--tracking-wide)}.tracking-wider{--tw-tracking:var(--tracking-wider);letter-spacing:var(--tracking-wider)}.\\[text-wrap\\:balance\\]{text-wrap:balance}.break-words{overflow-wrap:break-word}.break-all{word-break:break-all}.whitespace-nowrap{white-space:nowrap}.whitespace-pre-line{white-space:pre-line}.whitespace-pre-wrap{white-space:pre-wrap}.\\!text-\\[\\#ecfdf5\\]{color:#ecfdf5!important}.text-\\[\\#0b1411\\]{color:#0b1411}.text-\\[\\#1c1326\\]{color:#1c1326}.text-\\[\\#2F3540\\]{color:#2f3540}.text-\\[\\#2d2638\\]{color:#2d2638}.text-\\[\\#3b424f\\]{color:#3b424f}.text-\\[\\#6b7280\\]{color:#6b7280}.text-\\[\\#6c7685\\]{color:#6c7685}.text-\\[\\#7C8696\\]{color:#7c8696}.text-\\[\\#7F8998\\]{color:#7f8998}.text-\\[\\#7c8696\\]{color:#7c8696}.text-\\[\\#7f8a9a\\]{color:#7f8a9a}.text-\\[\\#8E98A8\\]{color:#8e98a8}.text-\\[\\#8a8a8a\\]{color:#8a8a8a}.text-\\[\\#8a94a3\\]{color:#8a94a3}.text-\\[\\#8c96a6\\]{color:#8c96a6}.text-\\[\\#8d98a8\\]{color:#8d98a8}.text-\\[\\#8e98a7\\]{color:#8e98a7}.text-\\[\\#8f99a8\\]{color:#8f99a8}.text-\\[\\#9AA4B2\\],.text-\\[\\#9aa4b2\\]{color:#9aa4b2}.text-\\[\\#9e9e9e\\]{color:#9e9e9e}.text-\\[\\#10B981\\],.text-\\[\\#10b981\\]{color:#10b981}.text-\\[\\#34D399\\],.text-\\[\\#34d399\\]{color:#34d399}.text-\\[\\#60A5FA\\],.text-\\[\\#60a5fa\\]{color:#60a5fa}.text-\\[\\#93c5fd\\]{color:#93c5fd}.text-\\[\\#95a3b3\\]{color:#95a3b3}.text-\\[\\#96a0ae\\]{color:#96a0ae}.text-\\[\\#98a3b3\\]{color:#98a3b3}.text-\\[\\#454D5A\\]{color:#454d5a}.text-\\[\\#626C7C\\]{color:#626c7c}.text-\\[\\#707A89\\]{color:#707a89}.text-\\[\\#838d9c\\]{color:#838d9c}.text-\\[\\#848e9d\\]{color:#848e9d}.text-\\[\\#949ba6\\]{color:#949ba6}.text-\\[\\#8892A2\\]{color:#8892a2}.text-\\[\\#121316\\]{color:#121316}.text-\\[\\#697485\\]{color:#697485}.text-\\[\\#A6AFBC\\]{color:#a6afbc}.text-\\[\\#A7F3D0\\]{color:#a7f3d0}.text-\\[\\#B4BCC8\\]{color:#b4bcc8}.text-\\[\\#C5CCD6\\]{color:#c5ccd6}.text-\\[\\#CBD2DC\\]{color:#cbd2dc}.text-\\[\\#D2D8E0\\]{color:#d2d8e0}.text-\\[\\#D97706\\]{color:#d97706}.text-\\[\\#DCE1E9\\]{color:#dce1e9}.text-\\[\\#ECEFF4\\]{color:#eceff4}.text-\\[\\#ECEFF4\\]\\/90{color:oklab(95.1276% -.00119919 -.00734818/.9)}.text-\\[\\#EF4444\\]{color:#ef4444}.text-\\[\\#F59E0B\\]{color:#f59e0b}.text-\\[\\#F598A1\\]{color:#f598a1}.text-\\[\\#F598A1\\]\\/80{color:oklab(77.6929% .108816 .0265818/.8)}.text-\\[\\#FCA5A5\\]{color:#fca5a5}.text-\\[\\#FECDD3\\]{color:#fecdd3}.text-\\[\\#a6afbc\\]{color:#a6afbc}.text-\\[\\#b5becb\\]{color:#b5becb}.text-\\[\\#b6bfcc\\]{color:#b6bfcc}.text-\\[\\#c5cedb\\]{color:#c5cedb}.text-\\[\\#c7c7c7\\]{color:#c7c7c7}.text-\\[\\#c7d0dc\\]{color:#c7d0dc}.text-\\[\\#c8d0dc\\]{color:#c8d0dc}.text-\\[\\#c58af9\\]{color:#c58af9}.text-\\[\\#cbd3de\\]{color:#cbd3de}.text-\\[\\#cbd5e1\\]{color:#cbd5e1}.text-\\[\\#cccccc\\]{color:#ccc}.text-\\[\\#cfd6e0\\]{color:#cfd6e0}.text-\\[\\#d0d5dd\\]{color:#d0d5dd}.text-\\[\\#d1fae5\\]{color:#d1fae5}.text-\\[\\#d3dae4\\]{color:#d3dae4}.text-\\[\\#d4d4d4\\]{color:#d4d4d4}.text-\\[\\#d4dce6\\]{color:#d4dce6}.text-\\[\\#d5dce6\\]{color:#d5dce6}.text-\\[\\#d6dde8\\]{color:#d6dde8}.text-\\[\\#dce2eb\\]{color:#dce2eb}.text-\\[\\#dcfce7\\]{color:#dcfce7}.text-\\[\\#e0e0e0\\]{color:#e0e0e0}.text-\\[\\#e2e7ef\\]{color:#e2e7ef}.text-\\[\\#e2e8f0\\]{color:#e2e8f0}.text-\\[\\#e4e7ec\\]{color:#e4e7ec}.text-\\[\\#e6e6e6\\]{color:#e6e6e6}.text-\\[\\#e6ebf2\\]{color:#e6ebf2}.text-\\[\\#e6edf5\\]{color:#e6edf5}.text-\\[\\#ead6ff\\]{color:#ead6ff}.text-\\[\\#eceff4\\]{color:#eceff4}.text-\\[\\#ecfdf5\\]{color:#ecfdf5}.text-\\[\\#efefef\\]{color:#efefef}.text-\\[\\#f1f3f5\\]{color:#f1f3f5}.text-\\[\\#f3e8ff\\]{color:#f3e8ff}.text-amber-100{color:var(--color-amber-100)}.text-amber-200{color:var(--color-amber-200)}.text-amber-300{color:var(--color-amber-300)}.text-amber-400{color:var(--color-amber-400)}.text-amber-700{color:var(--color-amber-700)}.text-amber-800{color:var(--color-amber-800)}.text-amber-900{color:var(--color-amber-900)}.text-amber-950{color:var(--color-amber-950)}.text-blue-700{color:var(--color-blue-700)}.text-cyan-300{color:var(--color-cyan-300)}.text-cyan-400{color:var(--color-cyan-400)}.text-emerald-100{color:var(--color-emerald-100)}.text-emerald-200{color:var(--color-emerald-200)}.text-emerald-300{color:var(--color-emerald-300)}.text-emerald-400{color:var(--color-emerald-400)}.text-emerald-600{color:var(--color-emerald-600)}.text-emerald-700{color:var(--color-emerald-700)}.text-emerald-800{color:var(--color-emerald-800)}.text-emerald-900{color:var(--color-emerald-900)}.text-emerald-950{color:var(--color-emerald-950)}.text-gray-100{color:var(--color-gray-100)}.text-gray-200{color:var(--color-gray-200)}.text-gray-300{color:var(--color-gray-300)}.text-gray-400{color:var(--color-gray-400)}.text-orange-200{color:var(--color-orange-200)}.text-purple-100{color:var(--color-purple-100)}.text-purple-300{color:var(--color-purple-300)}.text-purple-400{color:var(--color-purple-400)}.text-purple-600{color:var(--color-purple-600)}.text-purple-900{color:var(--color-purple-900)}.text-rose-100{color:var(--color-rose-100)}.text-rose-200{color:var(--color-rose-200)}.text-rose-300{color:var(--color-rose-300)}.text-rose-600{color:var(--color-rose-600)}.text-rose-700{color:var(--color-rose-700)}.text-rose-800{color:var(--color-rose-800)}.text-rose-900{color:var(--color-rose-900)}.text-sky-100{color:var(--color-sky-100)}.text-sky-200{color:var(--color-sky-200)}.text-slate-100{color:var(--color-slate-100)}.text-slate-200{color:var(--color-slate-200)}.text-slate-300{color:var(--color-slate-300)}.text-slate-300\\/90{color:#cad5e2e6}@supports (color:color-mix(in lab, red, red)){.text-slate-300\\/90{color:color-mix(in oklab, var(--color-slate-300) 90%, transparent)}}.text-slate-400{color:var(--color-slate-400)}.text-slate-400\\/85{color:#90a1b9d9}@supports (color:color-mix(in lab, red, red)){.text-slate-400\\/85{color:color-mix(in oklab, var(--color-slate-400) 85%, transparent)}}.text-slate-500{color:var(--color-slate-500)}.text-slate-600{color:var(--color-slate-600)}.text-slate-700{color:var(--color-slate-700)}.text-slate-800{color:var(--color-slate-800)}.text-slate-900{color:var(--color-slate-900)}.text-stone-400{color:var(--color-stone-400)}.text-violet-300{color:var(--color-violet-300)}.text-violet-400{color:var(--color-violet-400)}.text-white{color:var(--color-white)}.text-white\\/50{color:#ffffff80}@supports (color:color-mix(in lab, red, red)){.text-white\\/50{color:color-mix(in oklab, var(--color-white) 50%, transparent)}}.text-white\\/55{color:#ffffff8c}@supports (color:color-mix(in lab, red, red)){.text-white\\/55{color:color-mix(in oklab, var(--color-white) 55%, transparent)}}.text-white\\/60{color:#fff9}@supports (color:color-mix(in lab, red, red)){.text-white\\/60{color:color-mix(in oklab, var(--color-white) 60%, transparent)}}.text-white\\/65{color:#ffffffa6}@supports (color:color-mix(in lab, red, red)){.text-white\\/65{color:color-mix(in oklab, var(--color-white) 65%, transparent)}}.text-white\\/75{color:#ffffffbf}@supports (color:color-mix(in lab, red, red)){.text-white\\/75{color:color-mix(in oklab, var(--color-white) 75%, transparent)}}.text-white\\/80{color:#fffc}@supports (color:color-mix(in lab, red, red)){.text-white\\/80{color:color-mix(in oklab, var(--color-white) 80%, transparent)}}.text-white\\/85{color:#ffffffd9}@supports (color:color-mix(in lab, red, red)){.text-white\\/85{color:color-mix(in oklab, var(--color-white) 85%, transparent)}}.text-white\\/90{color:#ffffffe6}@supports (color:color-mix(in lab, red, red)){.text-white\\/90{color:color-mix(in oklab, var(--color-white) 90%, transparent)}}.text-white\\/95{color:#fffffff2}@supports (color:color-mix(in lab, red, red)){.text-white\\/95{color:color-mix(in oklab, var(--color-white) 95%, transparent)}}.text-zinc-400{color:var(--color-zinc-400)}.capitalize{text-transform:capitalize}.normal-case{text-transform:none}.uppercase{text-transform:uppercase}.italic{font-style:italic}.tabular-nums{--tw-numeric-spacing:tabular-nums;font-variant-numeric:var(--tw-ordinal, ) var(--tw-slashed-zero, ) var(--tw-numeric-figure, ) var(--tw-numeric-spacing, ) var(--tw-numeric-fraction, )}.line-through{text-decoration-line:line-through}.underline{text-decoration-line:underline}.underline-offset-2{text-underline-offset:2px}.underline-offset-4{text-underline-offset:4px}.antialiased{-webkit-font-smoothing:antialiased;-moz-osx-font-smoothing:grayscale}.placeholder-\\[\\#6c7685\\]::placeholder{color:#6c7685}.placeholder-\\[\\#6d7787\\]::placeholder{color:#6d7787}.placeholder-\\[\\#7C8696\\]::placeholder{color:#7c8696}.placeholder-\\[\\#8e8e8e\\]::placeholder{color:#8e8e8e}.placeholder-\\[\\#626C7C\\]::placeholder{color:#626c7c}.placeholder-\\[\\#646e7d\\]::placeholder{color:#646e7d}.placeholder-\\[\\#667080\\]::placeholder{color:#667080}.placeholder-gray-500::placeholder{color:var(--color-gray-500)}.placeholder-white\\/40::placeholder{color:#fff6}@supports (color:color-mix(in lab, red, red)){.placeholder-white\\/40::placeholder{color:color-mix(in oklab, var(--color-white) 40%, transparent)}}.accent-\\[\\#2e6ff2\\]{accent-color:#2e6ff2}.accent-\\[\\#10B981\\],.accent-\\[\\#10b981\\]{accent-color:#10b981}.accent-\\[\\#2563EB\\]{accent-color:#2563eb}.opacity-0{opacity:0}.opacity-40{opacity:.4}.opacity-45{opacity:.45}.opacity-60{opacity:.6}.opacity-70{opacity:.7}.opacity-75{opacity:.75}.opacity-80{opacity:.8}.opacity-85{opacity:.85}.opacity-90{opacity:.9}.opacity-100{opacity:1}.shadow{--tw-shadow:0 1px 3px 0 var(--tw-shadow-color,#0000001a), 0 1px 2px -1px var(--tw-shadow-color,#0000001a);box-shadow:var(--tw-inset-shadow), var(--tw-inset-ring-shadow), var(--tw-ring-offset-shadow), var(--tw-ring-shadow), var(--tw-shadow)}.shadow-2xl{--tw-shadow:0 25px 50px -12px var(--tw-shadow-color,#00000040);box-shadow:var(--tw-inset-shadow), var(--tw-inset-ring-shadow), var(--tw-ring-offset-shadow), var(--tw-ring-shadow), var(--tw-shadow)}.shadow-2xs{--tw-shadow:0 1px var(--tw-shadow-color,#0000000d);box-shadow:var(--tw-inset-shadow), var(--tw-inset-ring-shadow), var(--tw-ring-offset-shadow), var(--tw-ring-shadow), var(--tw-shadow)}.shadow-\\[0_0_8px_rgba\\(52\\,211\\,153\\,0\\.7\\)\\]{--tw-shadow:0 0 8px var(--tw-shadow-color,#34d399b3);box-shadow:var(--tw-inset-shadow), var(--tw-inset-ring-shadow), var(--tw-ring-offset-shadow), var(--tw-ring-shadow), var(--tw-shadow)}.shadow-\\[0_0_30px_rgba\\(255\\,255\\,255\\,0\\.22\\)\\]{--tw-shadow:0 0 30px var(--tw-shadow-color,#ffffff38);box-shadow:var(--tw-inset-shadow), var(--tw-inset-ring-shadow), var(--tw-ring-offset-shadow), var(--tw-ring-shadow), var(--tw-shadow)}.shadow-\\[0_4px_14px_rgba\\(0\\,0\\,0\\,0\\.28\\)\\]{--tw-shadow:0 4px 14px var(--tw-shadow-color,#00000047);box-shadow:var(--tw-inset-shadow), var(--tw-inset-ring-shadow), var(--tw-ring-offset-shadow), var(--tw-ring-shadow), var(--tw-shadow)}.shadow-\\[0_10px_30px_rgba\\(0\\,0\\,0\\,0\\.45\\)\\]{--tw-shadow:0 10px 30px var(--tw-shadow-color,#00000073);box-shadow:var(--tw-inset-shadow), var(--tw-inset-ring-shadow), var(--tw-ring-offset-shadow), var(--tw-ring-shadow), var(--tw-shadow)}.shadow-\\[0_16px_36px_rgba\\(0\\,0\\,0\\,0\\.6\\)\\]{--tw-shadow:0 16px 36px var(--tw-shadow-color,#0009);box-shadow:var(--tw-inset-shadow), var(--tw-inset-ring-shadow), var(--tw-ring-offset-shadow), var(--tw-ring-shadow), var(--tw-shadow)}.shadow-\\[0_20px_44px_rgba\\(0\\,0\\,0\\,0\\.65\\)\\]{--tw-shadow:0 20px 44px var(--tw-shadow-color,#000000a6);box-shadow:var(--tw-inset-shadow), var(--tw-inset-ring-shadow), var(--tw-ring-offset-shadow), var(--tw-ring-shadow), var(--tw-shadow)}.shadow-\\[0_22px_54px_rgba\\(0\\,0\\,0\\,0\\.72\\)\\]{--tw-shadow:0 22px 54px var(--tw-shadow-color,#000000b8);box-shadow:var(--tw-inset-shadow), var(--tw-inset-ring-shadow), var(--tw-ring-offset-shadow), var(--tw-ring-shadow), var(--tw-shadow)}.shadow-\\[0_24px_64px_rgba\\(0\\,0\\,0\\,0\\.72\\)\\,0_0_0_1px_rgba\\(255\\,255\\,255\\,0\\.05\\)\\]{--tw-shadow:0 24px 64px var(--tw-shadow-color,#000000b8), 0 0 0 1px var(--tw-shadow-color,#ffffff0d);box-shadow:var(--tw-inset-shadow), var(--tw-inset-ring-shadow), var(--tw-ring-offset-shadow), var(--tw-ring-shadow), var(--tw-shadow)}.shadow-\\[0_32px_80px_rgba\\(0\\,0\\,0\\,0\\.85\\)\\,0_0_0_1\\.5px_\\#c58af9\\]{--tw-shadow:0 32px 80px var(--tw-shadow-color,#000000d9), 0 0 0 1.5px var(--tw-shadow-color,#c58af9);box-shadow:var(--tw-inset-shadow), var(--tw-inset-ring-shadow), var(--tw-ring-offset-shadow), var(--tw-ring-shadow), var(--tw-shadow)}.shadow-lg{--tw-shadow:0 10px 15px -3px var(--tw-shadow-color,#0000001a), 0 4px 6px -4px var(--tw-shadow-color,#0000001a);box-shadow:var(--tw-inset-shadow), var(--tw-inset-ring-shadow), var(--tw-ring-offset-shadow), var(--tw-ring-shadow), var(--tw-shadow)}.shadow-sm{--tw-shadow:0 1px 3px 0 var(--tw-shadow-color,#0000001a), 0 1px 2px -1px var(--tw-shadow-color,#0000001a);box-shadow:var(--tw-inset-shadow), var(--tw-inset-ring-shadow), var(--tw-ring-offset-shadow), var(--tw-ring-shadow), var(--tw-shadow)}.shadow-xl{--tw-shadow:0 20px 25px -5px var(--tw-shadow-color,#0000001a), 0 8px 10px -6px var(--tw-shadow-color,#0000001a);box-shadow:var(--tw-inset-shadow), var(--tw-inset-ring-shadow), var(--tw-ring-offset-shadow), var(--tw-ring-shadow), var(--tw-shadow)}.shadow-xs{--tw-shadow:0 1px 2px 0 var(--tw-shadow-color,#0000000d);box-shadow:var(--tw-inset-shadow), var(--tw-inset-ring-shadow), var(--tw-ring-offset-shadow), var(--tw-ring-shadow), var(--tw-shadow)}.ring,.ring-1{--tw-ring-shadow:var(--tw-ring-inset, ) 0 0 0 calc(1px + var(--tw-ring-offset-width)) var(--tw-ring-color,currentcolor);box-shadow:var(--tw-inset-shadow), var(--tw-inset-ring-shadow), var(--tw-ring-offset-shadow), var(--tw-ring-shadow), var(--tw-shadow)}.ring-2{--tw-ring-shadow:var(--tw-ring-inset, ) 0 0 0 calc(2px + var(--tw-ring-offset-width)) var(--tw-ring-color,currentcolor);box-shadow:var(--tw-inset-shadow), var(--tw-inset-ring-shadow), var(--tw-ring-offset-shadow), var(--tw-ring-shadow), var(--tw-shadow)}.ring-\\[\\#60A5FA\\]\\/60{--tw-ring-color:oklab(71.374% -.0380178 -.138248/.6)}.ring-white{--tw-ring-color:var(--color-white)}.ring-offset-2{--tw-ring-offset-width:2px;--tw-ring-offset-shadow:var(--tw-ring-inset, ) 0 0 0 var(--tw-ring-offset-width) var(--tw-ring-offset-color)}.ring-offset-\\[\\#262626\\]{--tw-ring-offset-color:#262626}.outline{outline-style:var(--tw-outline-style);outline-width:1px}.blur-md{--tw-blur:blur(var(--blur-md));filter:var(--tw-blur, ) var(--tw-brightness, ) var(--tw-contrast, ) var(--tw-grayscale, ) var(--tw-hue-rotate, ) var(--tw-invert, ) var(--tw-saturate, ) var(--tw-sepia, ) var(--tw-drop-shadow, )}.drop-shadow-\\[0_2px_10px_rgba\\(255\\,255\\,255\\,0\\.3\\)\\]{--tw-drop-shadow-size:drop-shadow(0 2px 10px var(--tw-drop-shadow-color,#ffffff4d));--tw-drop-shadow:var(--tw-drop-shadow-size);filter:var(--tw-blur, ) var(--tw-brightness, ) var(--tw-contrast, ) var(--tw-grayscale, ) var(--tw-hue-rotate, ) var(--tw-invert, ) var(--tw-saturate, ) var(--tw-sepia, ) var(--tw-drop-shadow, )}.drop-shadow-\\[0_2px_10px_rgba\\(255\\,255\\,255\\,0\\.28\\)\\]{--tw-drop-shadow-size:drop-shadow(0 2px 10px var(--tw-drop-shadow-color,#ffffff47));--tw-drop-shadow:var(--tw-drop-shadow-size);filter:var(--tw-blur, ) var(--tw-brightness, ) var(--tw-contrast, ) var(--tw-grayscale, ) var(--tw-hue-rotate, ) var(--tw-invert, ) var(--tw-saturate, ) var(--tw-sepia, ) var(--tw-drop-shadow, )}.filter{filter:var(--tw-blur, ) var(--tw-brightness, ) var(--tw-contrast, ) var(--tw-grayscale, ) var(--tw-hue-rotate, ) var(--tw-invert, ) var(--tw-saturate, ) var(--tw-sepia, ) var(--tw-drop-shadow, )}.backdrop-blur-\\[1px\\]{--tw-backdrop-blur:blur(1px);-webkit-backdrop-filter:var(--tw-backdrop-blur, ) var(--tw-backdrop-brightness, ) var(--tw-backdrop-contrast, ) var(--tw-backdrop-grayscale, ) var(--tw-backdrop-hue-rotate, ) var(--tw-backdrop-invert, ) var(--tw-backdrop-opacity, ) var(--tw-backdrop-saturate, ) var(--tw-backdrop-sepia, );backdrop-filter:var(--tw-backdrop-blur, ) var(--tw-backdrop-brightness, ) var(--tw-backdrop-contrast, ) var(--tw-backdrop-grayscale, ) var(--tw-backdrop-hue-rotate, ) var(--tw-backdrop-invert, ) var(--tw-backdrop-opacity, ) var(--tw-backdrop-saturate, ) var(--tw-backdrop-sepia, )}.backdrop-blur-\\[2px\\]{--tw-backdrop-blur:blur(2px);-webkit-backdrop-filter:var(--tw-backdrop-blur, ) var(--tw-backdrop-brightness, ) var(--tw-backdrop-contrast, ) var(--tw-backdrop-grayscale, ) var(--tw-backdrop-hue-rotate, ) var(--tw-backdrop-invert, ) var(--tw-backdrop-opacity, ) var(--tw-backdrop-saturate, ) var(--tw-backdrop-sepia, );backdrop-filter:var(--tw-backdrop-blur, ) var(--tw-backdrop-brightness, ) var(--tw-backdrop-contrast, ) var(--tw-backdrop-grayscale, ) var(--tw-backdrop-hue-rotate, ) var(--tw-backdrop-invert, ) var(--tw-backdrop-opacity, ) var(--tw-backdrop-saturate, ) var(--tw-backdrop-sepia, )}.backdrop-blur-md{--tw-backdrop-blur:blur(var(--blur-md));-webkit-backdrop-filter:var(--tw-backdrop-blur, ) var(--tw-backdrop-brightness, ) var(--tw-backdrop-contrast, ) var(--tw-backdrop-grayscale, ) var(--tw-backdrop-hue-rotate, ) var(--tw-backdrop-invert, ) var(--tw-backdrop-opacity, ) var(--tw-backdrop-saturate, ) var(--tw-backdrop-sepia, );backdrop-filter:var(--tw-backdrop-blur, ) var(--tw-backdrop-brightness, ) var(--tw-backdrop-contrast, ) var(--tw-backdrop-grayscale, ) var(--tw-backdrop-hue-rotate, ) var(--tw-backdrop-invert, ) var(--tw-backdrop-opacity, ) var(--tw-backdrop-saturate, ) var(--tw-backdrop-sepia, )}.backdrop-blur-sm{--tw-backdrop-blur:blur(var(--blur-sm));-webkit-backdrop-filter:var(--tw-backdrop-blur, ) var(--tw-backdrop-brightness, ) var(--tw-backdrop-contrast, ) var(--tw-backdrop-grayscale, ) var(--tw-backdrop-hue-rotate, ) var(--tw-backdrop-invert, ) var(--tw-backdrop-opacity, ) var(--tw-backdrop-saturate, ) var(--tw-backdrop-sepia, );backdrop-filter:var(--tw-backdrop-blur, ) var(--tw-backdrop-brightness, ) var(--tw-backdrop-contrast, ) var(--tw-backdrop-grayscale, ) var(--tw-backdrop-hue-rotate, ) var(--tw-backdrop-invert, ) var(--tw-backdrop-opacity, ) var(--tw-backdrop-saturate, ) var(--tw-backdrop-sepia, )}.backdrop-blur-xs{--tw-backdrop-blur:blur(var(--blur-xs));-webkit-backdrop-filter:var(--tw-backdrop-blur, ) var(--tw-backdrop-brightness, ) var(--tw-backdrop-contrast, ) var(--tw-backdrop-grayscale, ) var(--tw-backdrop-hue-rotate, ) var(--tw-backdrop-invert, ) var(--tw-backdrop-opacity, ) var(--tw-backdrop-saturate, ) var(--tw-backdrop-sepia, );backdrop-filter:var(--tw-backdrop-blur, ) var(--tw-backdrop-brightness, ) var(--tw-backdrop-contrast, ) var(--tw-backdrop-grayscale, ) var(--tw-backdrop-hue-rotate, ) var(--tw-backdrop-invert, ) var(--tw-backdrop-opacity, ) var(--tw-backdrop-saturate, ) var(--tw-backdrop-sepia, )}.transition{transition-property:color,background-color,border-color,outline-color,text-decoration-color,fill,stroke,--tw-gradient-from,--tw-gradient-via,--tw-gradient-to,opacity,box-shadow,transform,translate,scale,rotate,filter,-webkit-backdrop-filter,backdrop-filter,display,content-visibility,overlay,pointer-events;transition-timing-function:var(--tw-ease,var(--default-transition-timing-function));transition-duration:var(--tw-duration,var(--default-transition-duration))}.transition-\\[max-width\\]{transition-property:max-width;transition-timing-function:var(--tw-ease,var(--default-transition-timing-function));transition-duration:var(--tw-duration,var(--default-transition-duration))}.transition-all{transition-property:all;transition-timing-function:var(--tw-ease,var(--default-transition-timing-function));transition-duration:var(--tw-duration,var(--default-transition-duration))}.transition-colors{transition-property:color,background-color,border-color,outline-color,text-decoration-color,fill,stroke,--tw-gradient-from,--tw-gradient-via,--tw-gradient-to;transition-timing-function:var(--tw-ease,var(--default-transition-timing-function));transition-duration:var(--tw-duration,var(--default-transition-duration))}.transition-opacity{transition-property:opacity;transition-timing-function:var(--tw-ease,var(--default-transition-timing-function));transition-duration:var(--tw-duration,var(--default-transition-duration))}.transition-shadow{transition-property:box-shadow;transition-timing-function:var(--tw-ease,var(--default-transition-timing-function));transition-duration:var(--tw-duration,var(--default-transition-duration))}.transition-transform{transition-property:transform,translate,scale,rotate;transition-timing-function:var(--tw-ease,var(--default-transition-timing-function));transition-duration:var(--tw-duration,var(--default-transition-duration))}.duration-150{--tw-duration:.15s;transition-duration:.15s}.duration-200{--tw-duration:.2s;transition-duration:.2s}.duration-300{--tw-duration:.3s;transition-duration:.3s}.outline-none{--tw-outline-style:none;outline-style:none}.select-all{-webkit-user-select:all;user-select:all}.select-none{-webkit-user-select:none;user-select:none}.select-text{-webkit-user-select:text;user-select:text}@media (hover:hover){:is(:where(.group):hover .group-hover\\:flex){display:flex}:is(:where(.group):hover .group-hover\\:hidden){display:none}:is(:where(.group):hover .group-hover\\:text-white){color:var(--color-white)}:is(:where(.group):hover .group-hover\\:opacity-100){opacity:1}}.selection\\:bg-slate-900 ::selection{background-color:var(--color-slate-900)}.selection\\:bg-slate-900::selection{background-color:var(--color-slate-900)}.selection\\:text-white ::selection{color:var(--color-white)}.selection\\:text-white::selection{color:var(--color-white)}.placeholder\\:font-sans::placeholder{font-family:var(--font-sans)}.placeholder\\:text-\\[\\#6B7482\\]::placeholder{color:#6b7482}.placeholder\\:text-\\[\\#6b7280\\]::placeholder{color:#6b7280}.placeholder\\:text-\\[\\#7C8696\\]::placeholder{color:#7c8696}.placeholder\\:text-\\[\\#707A89\\]::placeholder{color:#707a89}.placeholder\\:text-\\[\\#66707F\\]::placeholder{color:#66707f}.placeholder\\:text-slate-400::placeholder{color:var(--color-slate-400)}.first\\:pt-0:first-child{padding-top:0}.last\\:border-r-0:last-child{border-right-style:var(--tw-border-style);border-right-width:0}.last\\:border-b-0:last-child{border-bottom-style:var(--tw-border-style);border-bottom-width:0}.last\\:pb-0:last-child{padding-bottom:0}.empty\\:before\\:text-white\\/40:empty:before{content:var(--tw-content);color:#fff6}@supports (color:color-mix(in lab, red, red)){.empty\\:before\\:text-white\\/40:empty:before{color:color-mix(in oklab, var(--color-white) 40%, transparent)}}.empty\\:before\\:content-\\[attr\\(data-placeholder\\)\\]:empty:before{--tw-content:attr(data-placeholder);content:var(--tw-content)}@media (hover:hover){.hover\\:h-6:hover{height:calc(var(--spacing) * 6)}.hover\\:scale-110:hover{--tw-scale-x:110%;--tw-scale-y:110%;--tw-scale-z:110%;scale:var(--tw-scale-x) var(--tw-scale-y)}.hover\\:scale-125:hover{--tw-scale-x:125%;--tw-scale-y:125%;--tw-scale-z:125%;scale:var(--tw-scale-x) var(--tw-scale-y)}.hover\\:border-\\[\\#2B3038\\]:hover{border-color:#2b3038}.hover\\:border-\\[\\#3d4251\\]:hover{border-color:#3d4251}.hover\\:border-\\[\\#535e70\\]:hover{border-color:#535e70}.hover\\:border-\\[\\#404958\\]:hover{border-color:#404958}.hover\\:border-\\[\\#495365\\]:hover{border-color:#495365}.hover\\:border-\\[\\#DC2626\\]:hover{border-color:#dc2626}.hover\\:border-\\[\\#c58af9\\]:hover{border-color:#c58af9}.hover\\:border-amber-700:hover{border-color:var(--color-amber-700)}.hover\\:border-emerald-400:hover{border-color:var(--color-emerald-400)}.hover\\:border-emerald-700:hover{border-color:var(--color-emerald-700)}.hover\\:border-rose-600:hover{border-color:var(--color-rose-600)}.hover\\:border-rose-700:hover{border-color:var(--color-rose-700)}.hover\\:border-slate-300:hover{border-color:var(--color-slate-300)}.hover\\:border-slate-400:hover{border-color:var(--color-slate-400)}.hover\\:border-slate-900:hover{border-color:var(--color-slate-900)}.hover\\:bg-\\[\\#1B1E23\\]:hover{background-color:#1b1e23}.hover\\:bg-\\[\\#1C2026\\]:hover{background-color:#1c2026}.hover\\:bg-\\[\\#1D4ED8\\]:hover{background-color:#1d4ed8}.hover\\:bg-\\[\\#1E2228\\]:hover{background-color:#1e2228}.hover\\:bg-\\[\\#1F2329\\]:hover{background-color:#1f2329}.hover\\:bg-\\[\\#1d4ed8\\]:hover{background-color:#1d4ed8}.hover\\:bg-\\[\\#1e312b\\]:hover{background-color:#1e312b}.hover\\:bg-\\[\\#2A2F37\\]:hover{background-color:#2a2f37}.hover\\:bg-\\[\\#2A2F38\\]:hover{background-color:#2a2f38}.hover\\:bg-\\[\\#2B1B1D\\]:hover{background-color:#2b1b1d}.hover\\:bg-\\[\\#2B3038\\]:hover{background-color:#2b3038}.hover\\:bg-\\[\\#2a2f37\\]:hover{background-color:#2a2f37}.hover\\:bg-\\[\\#2a3038\\]:hover{background-color:#2a3038}.hover\\:bg-\\[\\#2b313a\\]:hover{background-color:#2b313a}.hover\\:bg-\\[\\#2f2f2f\\]:hover{background-color:#2f2f2f}.hover\\:bg-\\[\\#3B82F6\\]:hover,.hover\\:bg-\\[\\#3b82f6\\]:hover{background-color:#3b82f6}.hover\\:bg-\\[\\#3b82f6\\]\\/30:hover{background-color:oklab(62.3083% -.0332476 -.185052/.3)}.hover\\:bg-\\[\\#3c3c3c\\]:hover{background-color:#3c3c3c}.hover\\:bg-\\[\\#10B981\\]\\/25:hover{background-color:oklab(69.5873% -.142158 .0448781/.25)}.hover\\:bg-\\[\\#10B981\\]\\/50:hover{background-color:oklab(69.5873% -.142158 .0448781/.5)}.hover\\:bg-\\[\\#262B33\\]:hover{background-color:#262b33}.hover\\:bg-\\[\\#272a32\\]:hover{background-color:#272a32}.hover\\:bg-\\[\\#292f37\\]:hover{background-color:#292f37}.hover\\:bg-\\[\\#20242B\\]:hover{background-color:#20242b}.hover\\:bg-\\[\\#22262C\\]:hover,.hover\\:bg-\\[\\#22262c\\]:hover{background-color:#22262c}.hover\\:bg-\\[\\#059669\\]:hover{background-color:#059669}.hover\\:bg-\\[\\#202228\\]:hover{background-color:#202228}.hover\\:bg-\\[\\#343434\\]:hover{background-color:#343434}.hover\\:bg-\\[\\#353535\\]:hover{background-color:#353535}.hover\\:bg-\\[\\#363636\\]:hover{background-color:#363636}.hover\\:bg-\\[\\#382124\\]:hover{background-color:#382124}.hover\\:bg-\\[\\#B91C1C\\]:hover{background-color:#b91c1c}.hover\\:bg-\\[\\#EF4444\\]\\/25:hover{background-color:oklab(63.6834% .187864 .0889285/.25)}.hover\\:bg-\\[\\#c42b1c\\]:hover{background-color:#c42b1c}.hover\\:bg-\\[\\#d2a1fb\\]:hover{background-color:#d2a1fb}.hover\\:bg-amber-100:hover{background-color:var(--color-amber-100)}.hover\\:bg-amber-500\\/20:hover{background-color:#f99c0033}@supports (color:color-mix(in lab, red, red)){.hover\\:bg-amber-500\\/20:hover{background-color:color-mix(in oklab, var(--color-amber-500) 20%, transparent)}}.hover\\:bg-amber-800:hover{background-color:var(--color-amber-800)}.hover\\:bg-black\\/35:hover{background-color:#00000059}@supports (color:color-mix(in lab, red, red)){.hover\\:bg-black\\/35:hover{background-color:color-mix(in oklab, var(--color-black) 35%, transparent)}}.hover\\:bg-black\\/40:hover{background-color:#0006}@supports (color:color-mix(in lab, red, red)){.hover\\:bg-black\\/40:hover{background-color:color-mix(in oklab, var(--color-black) 40%, transparent)}}.hover\\:bg-emerald-50:hover{background-color:var(--color-emerald-50)}.hover\\:bg-emerald-100:hover{background-color:var(--color-emerald-100)}.hover\\:bg-emerald-500\\/25:hover{background-color:#00bb7f40}@supports (color:color-mix(in lab, red, red)){.hover\\:bg-emerald-500\\/25:hover{background-color:color-mix(in oklab, var(--color-emerald-500) 25%, transparent)}}.hover\\:bg-emerald-900:hover{background-color:var(--color-emerald-900)}.hover\\:bg-purple-100:hover{background-color:var(--color-purple-100)}.hover\\:bg-purple-700:hover{background-color:var(--color-purple-700)}.hover\\:bg-red-500\\/20:hover{background-color:#fb2c3633}@supports (color:color-mix(in lab, red, red)){.hover\\:bg-red-500\\/20:hover{background-color:color-mix(in oklab, var(--color-red-500) 20%, transparent)}}.hover\\:bg-rose-50:hover{background-color:var(--color-rose-50)}.hover\\:bg-rose-100:hover{background-color:var(--color-rose-100)}.hover\\:bg-rose-600:hover{background-color:var(--color-rose-600)}.hover\\:bg-rose-800:hover{background-color:var(--color-rose-800)}.hover\\:bg-slate-50:hover{background-color:var(--color-slate-50)}.hover\\:bg-slate-50\\/70:hover{background-color:#f8fafcb3}@supports (color:color-mix(in lab, red, red)){.hover\\:bg-slate-50\\/70:hover{background-color:color-mix(in oklab, var(--color-slate-50) 70%, transparent)}}.hover\\:bg-slate-100:hover{background-color:var(--color-slate-100)}.hover\\:bg-slate-200:hover{background-color:var(--color-slate-200)}.hover\\:bg-slate-200\\/60:hover{background-color:#e2e8f099}@supports (color:color-mix(in lab, red, red)){.hover\\:bg-slate-200\\/60:hover{background-color:color-mix(in oklab, var(--color-slate-200) 60%, transparent)}}.hover\\:bg-slate-300:hover{background-color:var(--color-slate-300)}.hover\\:bg-slate-800:hover{background-color:var(--color-slate-800)}.hover\\:bg-violet-500\\/20:hover{background-color:#8d54ff33}@supports (color:color-mix(in lab, red, red)){.hover\\:bg-violet-500\\/20:hover{background-color:color-mix(in oklab, var(--color-violet-500) 20%, transparent)}}.hover\\:bg-white\\/15:hover{background-color:#ffffff26}@supports (color:color-mix(in lab, red, red)){.hover\\:bg-white\\/15:hover{background-color:color-mix(in oklab, var(--color-white) 15%, transparent)}}.hover\\:bg-white\\/\\[0\\.07\\]:hover{background-color:#ffffff12}@supports (color:color-mix(in lab, red, red)){.hover\\:bg-white\\/\\[0\\.07\\]:hover{background-color:color-mix(in oklab, var(--color-white) 7.0%, transparent)}}.hover\\:bg-white\\/\\[0\\.08\\]:hover{background-color:#ffffff14}@supports (color:color-mix(in lab, red, red)){.hover\\:bg-white\\/\\[0\\.08\\]:hover{background-color:color-mix(in oklab, var(--color-white) 8%, transparent)}}.hover\\:text-\\[\\#34D399\\]:hover,.hover\\:text-\\[\\#34d399\\]:hover{color:#34d399}.hover\\:text-\\[\\#60A5FA\\]:hover{color:#60a5fa}.hover\\:text-\\[\\#949ba6\\]:hover{color:#949ba6}.hover\\:text-\\[\\#DCE1E9\\]:hover{color:#dce1e9}.hover\\:text-\\[\\#ECEFF4\\]:hover{color:#eceff4}.hover\\:text-\\[\\#EF4444\\]:hover{color:#ef4444}.hover\\:text-\\[\\#F598A1\\]:hover{color:#f598a1}.hover\\:text-\\[\\#FCA5A5\\]:hover{color:#fca5a5}.hover\\:text-\\[\\#dce2eb\\]:hover{color:#dce2eb}.hover\\:text-\\[\\#eceff4\\]:hover{color:#eceff4}.hover\\:text-\\[\\#f1f3f5\\]:hover{color:#f1f3f5}.hover\\:text-purple-200:hover{color:var(--color-purple-200)}.hover\\:text-purple-700:hover{color:var(--color-purple-700)}.hover\\:text-red-300:hover{color:var(--color-red-300)}.hover\\:text-rose-300:hover{color:var(--color-rose-300)}.hover\\:text-rose-400:hover{color:var(--color-rose-400)}.hover\\:text-rose-600:hover{color:var(--color-rose-600)}.hover\\:text-rose-700:hover{color:var(--color-rose-700)}.hover\\:text-rose-950:hover{color:var(--color-rose-950)}.hover\\:text-slate-700:hover{color:var(--color-slate-700)}.hover\\:text-slate-800:hover{color:var(--color-slate-800)}.hover\\:text-slate-900:hover{color:var(--color-slate-900)}.hover\\:text-slate-950:hover{color:var(--color-slate-950)}.hover\\:text-white:hover{color:var(--color-white)}.hover\\:underline:hover{text-decoration-line:underline}.hover\\:brightness-105:hover{--tw-brightness:brightness(105%);filter:var(--tw-blur, ) var(--tw-brightness, ) var(--tw-contrast, ) var(--tw-grayscale, ) var(--tw-hue-rotate, ) var(--tw-invert, ) var(--tw-saturate, ) var(--tw-sepia, ) var(--tw-drop-shadow, )}}.focus\\:border-\\[\\#2e6ff2\\]:focus{border-color:#2e6ff2}.focus\\:border-\\[\\#3b82f6\\]:focus{border-color:#3b82f6}.focus\\:border-\\[\\#8ab4f8\\]:focus{border-color:#8ab4f8}.focus\\:border-\\[\\#60A5FA\\]:focus{border-color:#60a5fa}.focus\\:border-\\[\\#2563EB\\]:focus{border-color:#2563eb}.focus\\:border-\\[\\#c58af9\\]:focus{border-color:#c58af9}.focus\\:border-amber-600:focus{border-color:var(--color-amber-600)}.focus\\:border-rose-600:focus{border-color:var(--color-rose-600)}.focus\\:border-slate-400:focus{border-color:var(--color-slate-400)}.focus\\:border-slate-900:focus{border-color:var(--color-slate-900)}.focus\\:border-white\\/35:focus{border-color:#ffffff59}@supports (color:color-mix(in lab, red, red)){.focus\\:border-white\\/35:focus{border-color:color-mix(in oklab, var(--color-white) 35%, transparent)}}.focus\\:border-white\\/40:focus{border-color:#fff6}@supports (color:color-mix(in lab, red, red)){.focus\\:border-white\\/40:focus{border-color:color-mix(in oklab, var(--color-white) 40%, transparent)}}.focus\\:opacity-100:focus{opacity:1}.focus\\:ring-1:focus{--tw-ring-shadow:var(--tw-ring-inset, ) 0 0 0 calc(1px + var(--tw-ring-offset-width)) var(--tw-ring-color,currentcolor);box-shadow:var(--tw-inset-shadow), var(--tw-inset-ring-shadow), var(--tw-ring-offset-shadow), var(--tw-ring-shadow), var(--tw-shadow)}.focus\\:ring-slate-900:focus{--tw-ring-color:var(--color-slate-900)}.focus\\:outline-none:focus{--tw-outline-style:none;outline-style:none}.focus-visible\\:border-\\[\\#10B981\\]:focus-visible{border-color:#10b981}.focus-visible\\:ring-1:focus-visible{--tw-ring-shadow:var(--tw-ring-inset, ) 0 0 0 calc(1px + var(--tw-ring-offset-width)) var(--tw-ring-color,currentcolor);box-shadow:var(--tw-inset-shadow), var(--tw-inset-ring-shadow), var(--tw-ring-offset-shadow), var(--tw-ring-shadow), var(--tw-shadow)}.focus-visible\\:ring-\\[\\#10B981\\]:focus-visible{--tw-ring-color:#10b981}.focus-visible\\:outline-2:focus-visible{outline-style:var(--tw-outline-style);outline-width:2px}.focus-visible\\:outline-offset-2:focus-visible{outline-offset:2px}.focus-visible\\:outline-slate-900:focus-visible{outline-color:var(--color-slate-900)}.focus-visible\\:outline-white:focus-visible{outline-color:var(--color-white)}.focus-visible\\:outline-none:focus-visible{--tw-outline-style:none;outline-style:none}.active\\:scale-\\[0\\.99\\]:active{scale:.99}.active\\:cursor-grabbing:active{cursor:grabbing}.active\\:bg-\\[\\#262626\\]:active{background-color:#262626}.active\\:bg-slate-950:active{background-color:var(--color-slate-950)}.active\\:bg-white\\/\\[0\\.04\\]:active{background-color:#ffffff0a}@supports (color:color-mix(in lab, red, red)){.active\\:bg-white\\/\\[0\\.04\\]:active{background-color:color-mix(in oklab, var(--color-white) 4%, transparent)}}.disabled\\:pointer-events-none:disabled{pointer-events:none}.disabled\\:cursor-not-allowed:disabled{cursor:not-allowed}.disabled\\:bg-slate-50:disabled{background-color:var(--color-slate-50)}.disabled\\:text-slate-500:disabled{color:var(--color-slate-500)}.disabled\\:opacity-25:disabled{opacity:.25}.disabled\\:opacity-30:disabled{opacity:.3}.disabled\\:opacity-35:disabled{opacity:.35}.disabled\\:opacity-40:disabled{opacity:.4}.disabled\\:opacity-45:disabled{opacity:.45}.disabled\\:opacity-50:disabled{opacity:.5}.disabled\\:opacity-60:disabled{opacity:.6}@media (width>=480px){.min-\\[480px\\]\\:items-center{align-items:center}}@media (width>=40rem){.sm\\:col-span-1{grid-column:span 1/span 1}.sm\\:col-span-2{grid-column:span 2/span 2}.sm\\:col-span-3{grid-column:span 3/span 3}.sm\\:inline{display:inline}.sm\\:inline-block{display:inline-block}.sm\\:w-64{width:calc(var(--spacing) * 64)}.sm\\:w-72{width:calc(var(--spacing) * 72)}.sm\\:max-w-\\[130px\\]{max-width:130px}.sm\\:grid-cols-2{grid-template-columns:repeat(2,minmax(0,1fr))}.sm\\:grid-cols-3{grid-template-columns:repeat(3,minmax(0,1fr))}.sm\\:grid-cols-4{grid-template-columns:repeat(4,minmax(0,1fr))}.sm\\:grid-cols-5{grid-template-columns:repeat(5,minmax(0,1fr))}.sm\\:grid-cols-\\[1fr_auto\\]{grid-template-columns:1fr auto}.sm\\:flex-row{flex-direction:row}.sm\\:items-center{align-items:center}:where(.sm\\:divide-x>:not(:last-child)){--tw-divide-x-reverse:0;border-inline-style:var(--tw-border-style);border-inline-start-width:calc(1px * var(--tw-divide-x-reverse));border-inline-end-width:calc(1px * calc(1 - var(--tw-divide-x-reverse)))}:where(.sm\\:divide-y-0>:not(:last-child)){--tw-divide-y-reverse:0;border-bottom-style:var(--tw-border-style);border-top-style:var(--tw-border-style);border-top-width:calc(0px * var(--tw-divide-y-reverse));border-bottom-width:calc(0px * calc(1 - var(--tw-divide-y-reverse)))}.sm\\:border-r{border-right-style:var(--tw-border-style);border-right-width:1px}.sm\\:border-b-0{border-bottom-style:var(--tw-border-style);border-bottom-width:0}.sm\\:px-6{padding-inline:calc(var(--spacing) * 6)}.sm\\:pt-0{padding-top:0}.sm\\:text-4xl{font-size:var(--text-4xl);line-height:var(--tw-leading,var(--text-4xl--line-height))}.sm\\:text-base{font-size:var(--text-base);line-height:var(--tw-leading,var(--text-base--line-height))}.sm\\:text-lg{font-size:var(--text-lg);line-height:var(--tw-leading,var(--text-lg--line-height))}.sm\\:text-sm{font-size:var(--text-sm);line-height:var(--tw-leading,var(--text-sm--line-height))}}@media (width>=48rem){.md\\:sticky{position:sticky}.md\\:top-14{top:calc(var(--spacing) * 14)}.md\\:col-span-2{grid-column:span 2/span 2}.md\\:col-span-3{grid-column:span 3/span 3}.md\\:block{display:block}.md\\:inline{display:inline}.md\\:w-\\[220px\\]{width:220px}.md\\:grid-cols-2{grid-template-columns:repeat(2,minmax(0,1fr))}.md\\:grid-cols-3{grid-template-columns:repeat(3,minmax(0,1fr))}.md\\:grid-cols-4{grid-template-columns:repeat(4,minmax(0,1fr))}.md\\:grid-cols-5{grid-template-columns:repeat(5,minmax(0,1fr))}.md\\:grid-cols-\\[292px_minmax\\(0\\,1fr\\)\\]{grid-template-columns:292px minmax(0,1fr)}.md\\:flex-col{flex-direction:column}.md\\:flex-row{flex-direction:row}.md\\:items-start{align-items:flex-start}.md\\:justify-end{justify-content:flex-end}:where(.md\\:divide-x>:not(:last-child)){--tw-divide-x-reverse:0;border-inline-style:var(--tw-border-style);border-inline-start-width:calc(1px * var(--tw-divide-x-reverse));border-inline-end-width:calc(1px * calc(1 - var(--tw-divide-x-reverse)))}:where(.md\\:divide-y-0>:not(:last-child)){--tw-divide-y-reverse:0;border-bottom-style:var(--tw-border-style);border-top-style:var(--tw-border-style);border-top-width:calc(0px * var(--tw-divide-y-reverse));border-bottom-width:calc(0px * calc(1 - var(--tw-divide-y-reverse)))}.md\\:overflow-y-auto{overflow-y:auto}.md\\:border-r{border-right-style:var(--tw-border-style);border-right-width:1px}.md\\:border-b-0{border-bottom-style:var(--tw-border-style);border-bottom-width:0}.md\\:p-5{padding:calc(var(--spacing) * 5)}}@media (width>=64rem){.lg\\:col-span-4{grid-column:span 4/span 4}.lg\\:col-span-6{grid-column:span 6/span 6}.lg\\:col-span-8{grid-column:span 8/span 8}.lg\\:flex{display:flex}.lg\\:hidden{display:none}.lg\\:inline{display:inline}.lg\\:grid-cols-2{grid-template-columns:repeat(2,minmax(0,1fr))}.lg\\:grid-cols-3{grid-template-columns:repeat(3,minmax(0,1fr))}.lg\\:grid-cols-4{grid-template-columns:repeat(4,minmax(0,1fr))}.lg\\:grid-cols-5{grid-template-columns:repeat(5,minmax(0,1fr))}.lg\\:grid-cols-6{grid-template-columns:repeat(6,minmax(0,1fr))}.lg\\:grid-cols-12{grid-template-columns:repeat(12,minmax(0,1fr))}.lg\\:grid-cols-\\[260px_minmax\\(0\\,1fr\\)_520px\\]{grid-template-columns:260px minmax(0,1fr) 520px}.lg\\:grid-cols-\\[320px_1fr\\]{grid-template-columns:320px 1fr}.lg\\:flex-row{flex-direction:row}.lg\\:items-center{align-items:center}.lg\\:self-center{align-self:center}.lg\\:border-t-0{border-top-style:var(--tw-border-style);border-top-width:0}.lg\\:border-b-0{border-bottom-style:var(--tw-border-style);border-bottom-width:0}.lg\\:border-l{border-left-style:var(--tw-border-style);border-left-width:1px}}@media (width>=80rem){.xl\\:col-span-2{grid-column:span 2/span 2}.xl\\:col-span-3{grid-column:span 3/span 3}.xl\\:col-span-4{grid-column:span 4/span 4}.xl\\:col-span-5{grid-column:span 5/span 5}.xl\\:col-span-7{grid-column:span 7/span 7}.xl\\:col-span-8{grid-column:span 8/span 8}.xl\\:col-span-9{grid-column:span 9/span 9}.xl\\:inline{display:inline}.xl\\:grid-cols-2{grid-template-columns:repeat(2,minmax(0,1fr))}.xl\\:grid-cols-3{grid-template-columns:repeat(3,minmax(0,1fr))}.xl\\:grid-cols-12{grid-template-columns:repeat(12,minmax(0,1fr))}.xl\\:grid-cols-\\[270px_minmax\\(0\\,1fr\\)_570px\\]{grid-template-columns:270px minmax(0,1fr) 570px}.xl\\:border-r{border-right-style:var(--tw-border-style);border-right-width:1px}.xl\\:border-b-0{border-bottom-style:var(--tw-border-style);border-bottom-width:0}}.\\[\\&\\:\\:-webkit-scrollbar\\]\\:hidden::-webkit-scrollbar{display:none}}:host{--lightningcss-light: ;--lightningcss-dark:initial;color-scheme:dark;--iw-bg:#141619;--iw-surface:#1b1e23;--iw-elevated:#22262c;--iw-border:#2b3038;--iw-ink:#eceff4;--iw-ink-muted:#9aa4b2;--iw-accent:#10b981;--iw-primary:#2563eb;-webkit-font-smoothing:antialiased;-moz-osx-font-smoothing:grayscale;letter-spacing:.005em;width:100%;height:100%;font-family:DM Sans,Plus Jakarta Sans,system-ui,-apple-system,sans-serif;display:block}*,:before,:after{box-sizing:border-box}.iw-root{font-family:DM Sans,Plus Jakarta Sans,system-ui,-apple-system,sans-serif}.iw-display{text-wrap:balance;font-family:Plus Jakarta Sans,DM Sans,system-ui,-apple-system,sans-serif}.iw-mono{font-family:JetBrains Mono,ui-monospace,SFMono-Regular,Menlo,monospace}.iw-canvas-dots{background-color:#121417;background-image:radial-gradient(circle,#252a32 1px,#0000 1px);background-size:20px 20px}::-webkit-scrollbar{width:7px;height:7px}::-webkit-scrollbar-track{background:#141619}::-webkit-scrollbar-thumb{background:#2e343e;border-radius:3px}::-webkit-scrollbar-thumb:hover{background:#3f4754}@media (prefers-reduced-motion:reduce){*,:before,:after{transition-duration:.01ms!important;animation-duration:.01ms!important}}@property --tw-translate-x{syntax:\"*\";inherits:false;initial-value:0}@property --tw-translate-y{syntax:\"*\";inherits:false;initial-value:0}@property --tw-translate-z{syntax:\"*\";inherits:false;initial-value:0}@property --tw-scale-x{syntax:\"*\";inherits:false;initial-value:1}@property --tw-scale-y{syntax:\"*\";inherits:false;initial-value:1}@property --tw-scale-z{syntax:\"*\";inherits:false;initial-value:1}@property --tw-rotate-x{syntax:\"*\";inherits:false}@property --tw-rotate-y{syntax:\"*\";inherits:false}@property --tw-rotate-z{syntax:\"*\";inherits:false}@property --tw-skew-x{syntax:\"*\";inherits:false}@property --tw-skew-y{syntax:\"*\";inherits:false}@property --tw-space-y-reverse{syntax:\"*\";inherits:false;initial-value:0}@property --tw-divide-y-reverse{syntax:\"*\";inherits:false;initial-value:0}@property --tw-border-style{syntax:\"*\";inherits:false;initial-value:solid}@property --tw-gradient-position{syntax:\"*\";inherits:false}@property --tw-gradient-from{syntax:\"<color>\";inherits:false;initial-value:#0000}@property --tw-gradient-via{syntax:\"<color>\";inherits:false;initial-value:#0000}@property --tw-gradient-to{syntax:\"<color>\";inherits:false;initial-value:#0000}@property --tw-gradient-stops{syntax:\"*\";inherits:false}@property --tw-gradient-via-stops{syntax:\"*\";inherits:false}@property --tw-gradient-from-position{syntax:\"<length-percentage>\";inherits:false;initial-value:0%}@property --tw-gradient-via-position{syntax:\"<length-percentage>\";inherits:false;initial-value:50%}@property --tw-gradient-to-position{syntax:\"<length-percentage>\";inherits:false;initial-value:100%}@property --tw-leading{syntax:\"*\";inherits:false}@property --tw-font-weight{syntax:\"*\";inherits:false}@property --tw-tracking{syntax:\"*\";inherits:false}@property --tw-ordinal{syntax:\"*\";inherits:false}@property --tw-slashed-zero{syntax:\"*\";inherits:false}@property --tw-numeric-figure{syntax:\"*\";inherits:false}@property --tw-numeric-spacing{syntax:\"*\";inherits:false}@property --tw-numeric-fraction{syntax:\"*\";inherits:false}@property --tw-shadow{syntax:\"*\";inherits:false;initial-value:0 0 #0000}@property --tw-shadow-color{syntax:\"*\";inherits:false}@property --tw-shadow-alpha{syntax:\"<percentage>\";inherits:false;initial-value:100%}@property --tw-inset-shadow{syntax:\"*\";inherits:false;initial-value:0 0 #0000}@property --tw-inset-shadow-color{syntax:\"*\";inherits:false}@property --tw-inset-shadow-alpha{syntax:\"<percentage>\";inherits:false;initial-value:100%}@property --tw-ring-color{syntax:\"*\";inherits:false}@property --tw-ring-shadow{syntax:\"*\";inherits:false;initial-value:0 0 #0000}@property --tw-inset-ring-color{syntax:\"*\";inherits:false}@property --tw-inset-ring-shadow{syntax:\"*\";inherits:false;initial-value:0 0 #0000}@property --tw-ring-inset{syntax:\"*\";inherits:false}@property --tw-ring-offset-width{syntax:\"<length>\";inherits:false;initial-value:0}@property --tw-ring-offset-color{syntax:\"*\";inherits:false;initial-value:#fff}@property --tw-ring-offset-shadow{syntax:\"*\";inherits:false;initial-value:0 0 #0000}@property --tw-outline-style{syntax:\"*\";inherits:false;initial-value:solid}@property --tw-blur{syntax:\"*\";inherits:false}@property --tw-brightness{syntax:\"*\";inherits:false}@property --tw-contrast{syntax:\"*\";inherits:false}@property --tw-grayscale{syntax:\"*\";inherits:false}@property --tw-hue-rotate{syntax:\"*\";inherits:false}@property --tw-invert{syntax:\"*\";inherits:false}@property --tw-opacity{syntax:\"*\";inherits:false}@property --tw-saturate{syntax:\"*\";inherits:false}@property --tw-sepia{syntax:\"*\";inherits:false}@property --tw-drop-shadow{syntax:\"*\";inherits:false}@property --tw-drop-shadow-color{syntax:\"*\";inherits:false}@property --tw-drop-shadow-alpha{syntax:\"<percentage>\";inherits:false;initial-value:100%}@property --tw-drop-shadow-size{syntax:\"*\";inherits:false}@property --tw-backdrop-blur{syntax:\"*\";inherits:false}@property --tw-backdrop-brightness{syntax:\"*\";inherits:false}@property --tw-backdrop-contrast{syntax:\"*\";inherits:false}@property --tw-backdrop-grayscale{syntax:\"*\";inherits:false}@property --tw-backdrop-hue-rotate{syntax:\"*\";inherits:false}@property --tw-backdrop-invert{syntax:\"*\";inherits:false}@property --tw-backdrop-opacity{syntax:\"*\";inherits:false}@property --tw-backdrop-saturate{syntax:\"*\";inherits:false}@property --tw-backdrop-sepia{syntax:\"*\";inherits:false}@property --tw-duration{syntax:\"*\";inherits:false}@property --tw-content{syntax:\"*\";inherits:false;initial-value:\"\"}@property --tw-divide-x-reverse{syntax:\"*\";inherits:false;initial-value:0}@keyframes spin{to{transform:rotate(360deg)}}";
// src/core/shared/shadowDom.ts
function Dn(e, t) {
	if (typeof document > "u" || document.getElementById(t)) return;
	let n = [], r = /@property\s+--[^{]+\{[^}]*\}/g, i;
	for (; (i = r.exec(e)) !== null;) n.push(i[0]);
	if (n.length === 0) return;
	let a = document.createElement("style");
	a.id = t, a.textContent = n.join("\n"), document.head.appendChild(a);
}
// src/interview/mount.tsx
var On = "ce-interview-tw-properties";
function kn(e, t) {
	Dn(En, On);
	let n = e.shadowRoot || e.attachShadow({ mode: "open" });
	n.replaceChildren();
	let r = document.createElement("style");
	r.textContent = En, n.appendChild(r);
	let i = document.createElement("div");
	i.style.width = "100%", i.style.height = "100%", n.appendChild(i);
	let a = { current: t }, o = { current: null }, s = (0, D.createRoot)(i);
	return s.render(x.createElement(Tn, {
		bridgeRef: a,
		controllerRef: o
	})), {
		updateBridge: (e) => {
			a.current = e;
		},
		notifyTargetSettings: (e) => {
			o.current?.notifyTargetSettings(e);
		},
		runAction: (e) => {
			o.current?.runAction(e);
		},
		getExportSnapshot: (e) => o.current ? o.current.getExportSnapshot(e) : {
			title: "Interview Workspace",
			markdown: "",
			json: "{}",
			company: t.getTargetSettings().companyName,
			position: t.getTargetSettings().jobTitle,
			employerSafe: e !== "internal-backup"
		},
		openJobSession: (e) => {
			o.current?.openJobSession(e);
		},
		setActiveVisible: (e) => {
			o.current?.setActiveVisible(e);
		},
		unmount: () => {
			s?.unmount(), s = null, n.replaceChildren();
		}
	};
}
typeof window < "u" && (window.__ceInterviewWorkspace = { mount: kn });
export { kn as default, kn as mountInterviewWorkspace };
