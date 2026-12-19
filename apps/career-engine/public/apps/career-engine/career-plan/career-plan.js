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
	function x(e, t, n) {
		this.props = e, this.context = t, this.refs = v, this.updater = n || g;
	}
	var ee = x.prototype = new b();
	ee.constructor = x, _(ee, y.prototype), ee.isPureReactComponent = !0;
	var S = Array.isArray;
	function te() {}
	var C = {
		H: null,
		A: null,
		T: null,
		S: null
	}, ne = Object.prototype.hasOwnProperty;
	function w(e, n, r) {
		var i = r.ref;
		return {
			$$typeof: t,
			type: e,
			key: n,
			ref: i === void 0 ? null : i,
			props: r
		};
	}
	function T(e, t) {
		return w(e.type, t, e.props);
	}
	function re(e) {
		return typeof e == "object" && !!e && e.$$typeof === t;
	}
	function ie(e) {
		var t = {
			"=": "=0",
			":": "=2"
		};
		return "$" + e.replace(/[=:]/g, function(e) {
			return t[e];
		});
	}
	var ae = /\/+/g;
	function oe(e, t) {
		return typeof e == "object" && e && e.key != null ? ie("" + e.key) : t.toString(36);
	}
	function se(e) {
		switch (e.status) {
			case "fulfilled": return e.value;
			case "rejected": throw e.reason;
			default: switch (typeof e.status == "string" ? e.then(te, te) : (e.status = "pending", e.then(function(t) {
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
	function ce(e, r, i, a, o) {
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
				case d: return c = e._init, ce(c(e._payload), r, i, a, o);
			}
		}
		if (c) return o = o(e), c = a === "" ? "." + oe(e, 0) : a, S(o) ? (i = "", c != null && (i = c.replace(ae, "$&/") + "/"), ce(o, r, i, "", function(e) {
			return e;
		})) : o != null && (re(o) && (o = T(o, i + (o.key == null || e && e.key === o.key ? "" : ("" + o.key).replace(ae, "$&/") + "/") + c)), r.push(o)), 1;
		c = 0;
		var l = a === "" ? "." : a + ":";
		if (S(e)) for (var u = 0; u < e.length; u++) a = e[u], s = l + oe(a, u), c += ce(a, r, i, s, o);
		else if (u = h(e), typeof u == "function") for (e = u.call(e), u = 0; !(a = e.next()).done;) a = a.value, s = l + oe(a, u++), c += ce(a, r, i, s, o);
		else if (s === "object") {
			if (typeof e.then == "function") return ce(se(e), r, i, a, o);
			throw r = String(e), Error("Objects are not valid as a React child (found: " + (r === "[object Object]" ? "object with keys {" + Object.keys(e).join(", ") + "}" : r) + "). If you meant to render a collection of children, use an array instead.");
		}
		return c;
	}
	function le(e, t, n) {
		if (e == null) return e;
		var r = [], i = 0;
		return ce(e, r, "", "", function(e) {
			return t.call(n, e, i++);
		}), r;
	}
	function ue(e) {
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
	var de = typeof reportError == "function" ? reportError : function(e) {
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
	function fe(e) {
		var t = C.T, n = {};
		n.types = t === null ? null : t.types, C.T = n;
		try {
			var r = e(), i = C.S;
			i !== null && i(n, r), typeof r == "object" && r && typeof r.then == "function" && r.then(te, de);
		} catch (e) {
			de(e);
		} finally {
			t !== null && n.types !== null && (t.types = n.types), C.T = t;
		}
	}
	function pe(e) {
		var t = C.T;
		if (t !== null) {
			var n = t.types;
			n === null ? t.types = [e] : n.indexOf(e) === -1 && n.push(e);
		} else fe(pe.bind(null, e));
	}
	var me = {
		map: le,
		forEach: function(e, t, n) {
			le(e, function() {
				t.apply(this, arguments);
			}, n);
		},
		count: function(e) {
			var t = 0;
			return le(e, function() {
				t++;
			}), t;
		},
		toArray: function(e) {
			return le(e, function(e) {
				return e;
			}) || [];
		},
		only: function(e) {
			if (!re(e)) throw Error("React.Children.only expected to receive a single React element child.");
			return e;
		}
	};
	e.Activity = f, e.Children = me, e.Component = y, e.Fragment = r, e.Profiler = a, e.PureComponent = x, e.StrictMode = i, e.Suspense = l, e.ViewTransition = p, e.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE = C, e.__COMPILER_RUNTIME = {
		__proto__: null,
		c: function(e) {
			return C.H.useMemoCache(e);
		}
	}, e.addTransitionType = pe, e.cache = function(e) {
		return function() {
			return e.apply(null, arguments);
		};
	}, e.cacheSignal = function() {
		return null;
	}, e.cloneElement = function(e, t, n) {
		if (e == null) throw Error("The argument must be a React element, but you passed " + e + ".");
		var r = _({}, e.props), i = e.key;
		if (t != null) for (a in t.key !== void 0 && (i = "" + t.key), t) !ne.call(t, a) || a === "key" || a === "__self" || a === "__source" || a === "ref" && t.ref === void 0 || (r[a] = t[a]);
		var a = arguments.length - 2;
		if (a === 1) r.children = n;
		else if (1 < a) {
			for (var o = Array(a), s = 0; s < a; s++) o[s] = arguments[s + 2];
			r.children = o;
		}
		return w(e.type, i, r);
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
		if (t != null) for (r in t.key !== void 0 && (a = "" + t.key), t) ne.call(t, r) && r !== "key" && r !== "__self" && r !== "__source" && (i[r] = t[r]);
		var o = arguments.length - 2;
		if (o === 1) i.children = n;
		else if (1 < o) {
			for (var s = Array(o), c = 0; c < o; c++) s[c] = arguments[c + 2];
			i.children = s;
		}
		if (e && e.defaultProps) for (r in o = e.defaultProps, o) i[r] === void 0 && (i[r] = o[r]);
		return w(e, a, i);
	}, e.createRef = function() {
		return { current: null };
	}, e.forwardRef = function(e) {
		return {
			$$typeof: c,
			render: e
		};
	}, e.isValidElement = re, e.lazy = function(e) {
		return {
			$$typeof: d,
			_payload: {
				_status: -1,
				_result: e
			},
			_init: ue
		};
	}, e.memo = function(e, t) {
		return {
			$$typeof: u,
			type: e,
			compare: t === void 0 ? null : t
		};
	}, e.startTransition = fe, e.unstable_useCacheRefresh = function() {
		return C.H.useCacheRefresh();
	}, e.use = function(e) {
		return C.H.use(e);
	}, e.useActionState = function(e, t, n) {
		return C.H.useActionState(e, t, n);
	}, e.useCallback = function(e, t) {
		return C.H.useCallback(e, t);
	}, e.useContext = function(e) {
		return C.H.useContext(e);
	}, e.useDebugValue = function() {}, e.useDeferredValue = function(e, t) {
		return C.H.useDeferredValue(e, t);
	}, e.useEffect = function(e, t) {
		return C.H.useEffect(e, t);
	}, e.useEffectEvent = function(e) {
		return C.H.useEffectEvent(e);
	}, e.useId = function() {
		return C.H.useId();
	}, e.useImperativeHandle = function(e, t, n) {
		return C.H.useImperativeHandle(e, t, n);
	}, e.useInsertionEffect = function(e, t) {
		return C.H.useInsertionEffect(e, t);
	}, e.useLayoutEffect = function(e, t) {
		return C.H.useLayoutEffect(e, t);
	}, e.useMemo = function(e, t) {
		return C.H.useMemo(e, t);
	}, e.useOptimistic = function(e, t) {
		return C.H.useOptimistic(e, t);
	}, e.useReducer = function(e, t, n) {
		return C.H.useReducer(e, t, n);
	}, e.useRef = function(e) {
		return C.H.useRef(e);
	}, e.useState = function(e) {
		return C.H.useState(e);
	}, e.useSyncExternalStore = function(e, t, n) {
		return C.H.useSyncExternalStore(e, t, n);
	}, e.useTransition = function() {
		return C.H.useTransition();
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
	function x(e) {
		if (h = !1, b(e), !m) {
			if (n(c) !== null) m = !0, ee || (ee = !0, T());
			else {
				var t = n(l);
				t !== null && ae(x, t.startTime - e);
			}
		}
	}
	var ee = !1, S = -1, te = 5, C = -1;
	function ne() {
		return g ? !0 : !(e.unstable_now() - C < te);
	}
	function w() {
		if (g = !1, ee) {
			var t = e.unstable_now();
			C = t;
			var i = !0;
			try {
				e: {
					m = !1, h && (h = !1, v(S), S = -1), p = !0;
					var a = f;
					try {
						t: {
							for (b(t), d = n(c); d !== null && !(d.expirationTime > t && ne());) {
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
								u !== null && ae(x, u.startTime - t), i = !1;
							}
						}
						break e;
					} finally {
						d = null, f = a, p = !1;
					}
					i = void 0;
				}
			} finally {
				i ? T() : ee = !1;
			}
		}
	}
	var T;
	if (typeof y == "function") T = function() {
		y(w);
	};
	else if (typeof MessageChannel < "u") {
		var re = new MessageChannel(), ie = re.port2;
		re.port1.onmessage = w, T = function() {
			ie.postMessage(null);
		};
	} else T = function() {
		_(w, 0);
	};
	function ae(t, n) {
		S = _(function() {
			t(e.unstable_now());
		}, n);
	}
	e.unstable_IdlePriority = 5, e.unstable_ImmediatePriority = 1, e.unstable_LowPriority = 4, e.unstable_NormalPriority = 3, e.unstable_Profiling = null, e.unstable_UserBlockingPriority = 2, e.unstable_cancelCallback = function(e) {
		e.callback = null;
	}, e.unstable_forceFrameRate = function(e) {
		0 > e || 125 < e ? console.error("forceFrameRate takes a positive int between 0 and 125, forcing frame rates higher than 125 fps is not supported") : te = 0 < e ? Math.floor(1e3 / e) : 5;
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
		}, a > o ? (r.sortIndex = a, t(l, r), n(c) === null && r === n(l) && (h ? (v(S), S = -1) : h = !0, ae(x, a - o))) : (r.sortIndex = s, t(c, r), m || p || (m = !0, ee || (ee = !0, T()))), r;
	}, e.unstable_shouldYield = ne, e.unstable_wrapCallback = function(e) {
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
	var x = null, ee = null;
	function S(e, t, n) {
		return e === n || e === t && (x = e, !0);
	}
	function te(e, t, n) {
		return e === n ? (ee = e, !1) : e === t && (ee !== null && (x = e), !0);
	}
	function C(e) {
		if (e === null) return null;
		do
			e = e === null ? null : e.return;
		while (e && e.tag !== 5 && e.tag !== 27 && e.tag !== 3);
		return e || null;
	}
	function ne(e, t, n) {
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
	var w = Object.assign, T = Symbol.for("react.element"), re = Symbol.for("react.transitional.element"), ie = Symbol.for("react.portal"), ae = Symbol.for("react.fragment"), oe = Symbol.for("react.strict_mode"), se = Symbol.for("react.profiler"), ce = Symbol.for("react.consumer"), le = Symbol.for("react.context"), ue = Symbol.for("react.forward_ref"), de = Symbol.for("react.suspense"), fe = Symbol.for("react.suspense_list"), pe = Symbol.for("react.memo"), me = Symbol.for("react.lazy"), he = Symbol.for("react.activity"), ge = Symbol.for("react.legacy_hidden"), _e = Symbol.for("react.memo_cache_sentinel"), ve = Symbol.for("react.view_transition"), ye = Symbol.for("react.recoverable"), be = Symbol.iterator;
	function xe(e) {
		return typeof e != "object" || !e ? null : (e = be && e[be] || e["@@iterator"], typeof e == "function" ? e : null);
	}
	var Se = Symbol.for("react.client.reference");
	function Ce(e) {
		if (e == null) return null;
		if (typeof e == "function") return e.$$typeof === Se ? null : e.displayName || e.name || null;
		if (typeof e == "string") return e;
		switch (e) {
			case ae: return "Fragment";
			case se: return "Profiler";
			case oe: return "StrictMode";
			case de: return "Suspense";
			case fe: return "SuspenseList";
			case he: return "Activity";
			case ve: return "ViewTransition";
		}
		if (typeof e == "object") switch (e.$$typeof) {
			case ie: return "Portal";
			case le: return e.displayName || "Context";
			case ce: return (e._context.displayName || "Context") + ".Consumer";
			case ue:
				var t = e.render;
				return e = e.displayName, e ||= (e = t.displayName || t.name || "", e === "" ? "ForwardRef" : "ForwardRef(" + e + ")");
			case pe: return t = e.displayName || null, t === null ? Ce(e.type) || "Memo" : t;
			case me:
				t = e._payload, e = e._init;
				try {
					return Ce(e(t));
				} catch {}
		}
		return null;
	}
	var we = Array.isArray, E = n.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE, D = r.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE, Te = {
		pending: !1,
		data: null,
		method: null,
		action: null
	}, Ee = [], De = -1;
	function Oe(e) {
		return { current: e };
	}
	function O(e) {
		0 > De || (e.current = Ee[De], Ee[De] = null, De--);
	}
	function k(e, t) {
		De++, Ee[De] = e.current, e.current = t;
	}
	var ke = Oe(null), Ae = Oe(null), je = Oe(null), Me = Oe(null);
	function Ne(e, t) {
		switch (k(je, t), k(Ae, e), k(ke, null), t.nodeType) {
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
		O(ke), k(ke, e);
	}
	function Pe() {
		O(ke), O(Ae), O(je);
	}
	function Fe(e) {
		var t = e.memoizedState;
		t !== null && (sh._currentValue = t.memoizedState, k(Me, e)), t = ke.current;
		var n = dp(t, e.type);
		t !== n && (k(Ae, e), k(ke, n));
	}
	function A(e) {
		Ae.current === e && (O(ke), O(Ae)), Me.current === e && (O(Me), sh._currentValue = Te);
	}
	var Ie, Le;
	function Re(e) {
		if (Ie === void 0) try {
			throw Error();
		} catch (e) {
			var t = e.stack.trim().match(/\n( *(at )?)/);
			Ie = t && t[1] || "", Le = -1 < e.stack.indexOf("\n    at") ? " (<anonymous>)" : -1 < e.stack.indexOf("@") ? "@unknown:0:0" : "";
		}
		return "\n" + Ie + e + Le;
	}
	var ze = !1;
	function Be(e, t) {
		if (!e || ze) return "";
		ze = !0;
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
			ze = !1, Error.prepareStackTrace = n;
		}
		return (n = e ? e.displayName || e.name : "") ? Re(n) : "";
	}
	function Ve(e, t) {
		switch (e.tag) {
			case 26:
			case 27:
			case 5: return Re(e.type);
			case 16: return Re("Lazy");
			case 13: return e.child !== t && t !== null ? Re("Suspense Fallback") : Re("Suspense");
			case 19: return Re("SuspenseList");
			case 0:
			case 15: return Be(e.type, !1);
			case 11: return Be(e.type.render, !1);
			case 1: return Be(e.type, !0);
			case 31: return Re("Activity");
			case 30: return Re("ViewTransition");
			default: return "";
		}
	}
	function He(e) {
		try {
			var t = "", n = null;
			do
				t += Ve(e, n), n = e, e = e.return;
			while (e);
			return t;
		} catch (e) {
			return "\nError generating stack: " + e.message + "\n" + e.stack;
		}
	}
	var Ue = Object.prototype.hasOwnProperty, We = t.unstable_scheduleCallback, Ge = t.unstable_cancelCallback, Ke = t.unstable_shouldYield, qe = t.unstable_requestPaint, Je = t.unstable_now, j = t.unstable_getCurrentPriorityLevel, Ye = t.unstable_ImmediatePriority, M = t.unstable_UserBlockingPriority, Xe = t.unstable_NormalPriority, Ze = t.unstable_LowPriority, Qe = t.unstable_IdlePriority, $e = t.log, et = t.unstable_setDisableYieldValue, tt = null, nt = null;
	function rt(e) {
		if (typeof $e == "function" && et(e), nt && typeof nt.setStrictMode == "function") try {
			nt.setStrictMode(tt, e);
		} catch {}
	}
	var it = Math.clz32 ? Math.clz32 : st, at = Math.log, ot = Math.LN2;
	function st(e) {
		return e >>>= 0, e === 0 ? 32 : 31 - (at(e) / ot | 0) | 0;
	}
	var ct = 256, lt = 262144, ut = 4194304;
	function dt(e) {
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
	function ft(e, t, n) {
		var r = e.pendingLanes;
		if (r === 0) return 0;
		var i = 0, a = e.suspendedLanes, o = e.pingedLanes;
		e = e.warmLanes;
		var s = r & 0x7ffffff;
		return s === 0 ? (s = r & ~a, s === 0 ? o === 0 ? n || (n = r & ~e, n !== 0 && (i = dt(n))) : i = dt(o) : i = dt(s)) : (r = s & ~a, r === 0 ? (o &= s, o === 0 ? n || (n = s & ~e, n !== 0 && (i = dt(n))) : i = dt(o)) : i = dt(r)), i === 0 ? 0 : t !== 0 && t !== i && (t & a) === 0 && (a = i & -i, n = t & -t, a >= n || a === 32 && n & 4194048) ? t : i;
	}
	function pt(e, t) {
		return (e.pendingLanes & ~(e.suspendedLanes & ~e.pingedLanes) & t) === 0;
	}
	function mt(e, t) {
		t & 8 && (t |= t & 32);
		var n = e.entangledLanes;
		if (n !== 0) for (e = e.entanglements, n &= t; 0 < n;) {
			var r = 31 - it(n), i = 1 << r;
			t |= e[r], n &= ~i;
		}
		return t;
	}
	function ht(e, t) {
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
	function gt() {
		var e = ut;
		return ut <<= 1, !(ut & 62914560) && (ut = 4194304), e;
	}
	function _t(e) {
		for (var t = [], n = 0; 31 > n; n++) t.push(e);
		return t;
	}
	function vt(e, t) {
		e.pendingLanes |= t, t !== 268435456 && (e.suspendedLanes = 0, e.pingedLanes = 0, e.warmLanes = 0);
	}
	function yt(e, t, n, r, i, a) {
		var o = e.pendingLanes;
		e.pendingLanes = n, e.suspendedLanes = 0, e.pingedLanes = 0, e.warmLanes = 0, e.expiredLanes &= n, e.entangledLanes &= n, e.errorRecoveryDisabledLanes &= n, e.shellSuspendCounter = 0;
		var s = e.entanglements, c = e.expirationTimes, l = e.hiddenUpdates;
		for (n = o & ~n; 0 < n;) {
			var u = 31 - it(n), d = 1 << u;
			s[u] = 0, c[u] = -1;
			var f = l[u];
			if (f !== null) for (l[u] = null, u = 0; u < f.length; u++) {
				var p = f[u];
				p !== null && (p.lane &= -536870913);
			}
			n &= ~d;
		}
		r !== 0 && bt(e, r, 0), a !== 0 && i === 0 && e.tag !== 0 && (e.suspendedLanes |= a & ~(o & ~t));
	}
	function bt(e, t, n) {
		e.pendingLanes |= t, e.suspendedLanes &= ~t;
		var r = 31 - it(t);
		e.entangledLanes |= t, e.entanglements[r] = e.entanglements[r] | 0x40000000 | n & 261930;
	}
	function xt(e, t) {
		var n = e.entangledLanes |= t;
		for (e = e.entanglements; n;) {
			var r = 31 - it(n), i = 1 << r;
			i & t | e[r] & t && (e[r] |= t), n &= ~i;
		}
	}
	function St(e, t) {
		var n = t & -t;
		return n = n & 42 ? 1 : Ct(n), (n & (e.suspendedLanes | t)) === 0 ? n : 0;
	}
	function Ct(e) {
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
	function wt(e) {
		return e &= -e, 2 < e ? 8 < e ? e & 0x7ffffff ? 32 : 268435456 : 8 : 2;
	}
	function Tt() {
		var e = D.p;
		return e === 0 ? (e = window.event, e === void 0 ? 32 : Ch(e.type)) : e;
	}
	function Et(e, t) {
		var n = D.p;
		try {
			return D.p = e, t();
		} finally {
			D.p = n;
		}
	}
	var Dt = Math.random().toString(36).slice(2), Ot = "__reactFiber$" + Dt, kt = "__reactProps$" + Dt, At = "__reactContainer$" + Dt, jt = "__reactEvents$" + Dt, Mt = "__reactListeners$" + Dt, Nt = "__reactHandles$" + Dt, Pt = "__reactResources$" + Dt, Ft = "__reactMarker$" + Dt, It = "__reactLoad$" + Dt;
	function Lt(e) {
		delete e[Ot], delete e[kt], delete e[Mt], delete e[Nt];
	}
	function Rt(e) {
		var t;
		if (t = e[Ot]) return t;
		for (var n = e.parentNode; n;) {
			if (t = n[At] || n[Ot]) {
				if (n = t.alternate, t.child !== null || n !== null && n.child !== null) for (e = fm(e); e !== null;) {
					if (n = e[Ot]) return n;
					e = fm(e);
				}
				return t;
			}
			e = n, n = e.parentNode;
		}
		return null;
	}
	function zt(e) {
		if (e = e[Ot] || e[At]) {
			var t = e.tag;
			if (t === 5 || t === 6 || t === 13 || t === 31 || t === 26 || t === 27 || t === 3) return e;
		}
		return null;
	}
	function Bt(e) {
		var t = e.tag;
		if (t === 5 || t === 26 || t === 27 || t === 6) return e.stateNode;
		throw Error(i(33));
	}
	function Vt(e) {
		var t = e[Pt];
		return t ||= e[Pt] = {
			hoistableStyles: /* @__PURE__ */ new Map(),
			hoistableScripts: /* @__PURE__ */ new Map()
		};
	}
	function Ht(e) {
		e[Ft] = !0;
	}
	function Ut(e) {
		e[It] = void 0;
	}
	var Wt = /* @__PURE__ */ new Set(), Gt = {};
	function Kt(e, t) {
		qt(e, t), qt(e + "Capture", t);
	}
	function qt(e, t) {
		for (Gt[e] = t, e = 0; e < t.length; e++) Wt.add(t[e]);
	}
	var Jt = RegExp("^[:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD][:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD\\-.0-9\\u00B7\\u0300-\\u036F\\u203F-\\u2040]*$"), Yt = {}, Xt = {};
	function Zt(e) {
		return Ue.call(Xt, e) ? !0 : Ue.call(Yt, e) ? !1 : Jt.test(e) ? Xt[e] = !0 : (Yt[e] = !0, !1);
	}
	var N = !1;
	function Qt() {
		var e = N;
		return N = !1, e;
	}
	function $t(e, t, n) {
		if (Zt(t)) {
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
	function en(e, t, n) {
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
	function P(e, t, n, r) {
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
	function F(e) {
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
	function tn(e) {
		var t = e.type;
		return (e = e.nodeName) && e.toLowerCase() === "input" && (t === "checkbox" || t === "radio");
	}
	function nn(e, t, n) {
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
	function rn(e) {
		if (!e._valueTracker) {
			var t = tn(e) ? "checked" : "value";
			e._valueTracker = nn(e, t, "" + e[t]);
		}
	}
	function an(e) {
		if (!e) return !1;
		var t = e._valueTracker;
		if (!t) return !0;
		var n = t.getValue(), r = "";
		return e && (r = tn(e) ? e.checked ? "true" : "false" : e.value), e = r, e !== n && (t.setValue(e), !0);
	}
	var on = /[\n"\\]/g;
	function sn(e) {
		return e.replace(on, function(e) {
			return "\\" + e.charCodeAt(0).toString(16) + " ";
		});
	}
	function cn(e, t, n, r, i, a, o, s) {
		e.name = "", o != null && typeof o != "function" && typeof o != "symbol" && typeof o != "boolean" ? e.type = o : e.removeAttribute("type"), t == null ? o !== "submit" && o !== "reset" || e.removeAttribute("value") : o === "number" ? (t === 0 && e.value === "" || e.value != t) && (e.value = "" + F(t)) : e.value !== "" + F(t) && (e.value = "" + F(t)), t == null ? n == null ? r != null && e.removeAttribute("value") : un(e, F(n)) : o === "number" && e.value == t ? un(e, F(e.value)) : un(e, F(t)), i == null && a != null && (e.defaultChecked = !!a), i != null && (e.checked = i && typeof i != "function" && typeof i != "symbol"), s != null && typeof s != "function" && typeof s != "symbol" && typeof s != "boolean" ? e.name = "" + F(s) : e.removeAttribute("name");
	}
	function ln(e, t, n, r, i, a, o, s) {
		if (a != null && typeof a != "function" && typeof a != "symbol" && typeof a != "boolean" && (e.type = a), t != null || n != null) {
			if (!(a !== "submit" && a !== "reset" || t != null)) {
				rn(e);
				return;
			}
			n = n == null ? "" : "" + F(n), t = t == null ? n : "" + F(t), s || t === e.value || (e.value = t), e.defaultValue = t;
		}
		r ??= i, r = typeof r != "function" && typeof r != "symbol" && !!r, e.checked = s ? e.checked : !!r, e.defaultChecked = !!r, o != null && typeof o != "function" && typeof o != "symbol" && typeof o != "boolean" && (e.name = o), rn(e);
	}
	function un(e, t) {
		e.defaultValue !== "" + t && (e.defaultValue = "" + t);
	}
	function dn(e, t, n, r) {
		if (e = e.options, t) {
			t = {};
			for (var i = 0; i < n.length; i++) t["$" + n[i]] = !0;
			for (n = 0; n < e.length; n++) i = t.hasOwnProperty("$" + e[n].value), e[n].selected !== i && (e[n].selected = i), i && r && (e[n].defaultSelected = !0);
		} else {
			for (n = "" + F(n), t = null, i = 0; i < e.length; i++) {
				if (e[i].value === n) {
					e[i].selected = !0, r && (e[i].defaultSelected = !0);
					return;
				}
				t !== null || e[i].disabled || (t = e[i]);
			}
			t !== null && (t.selected = !0);
		}
	}
	function fn(e, t, n) {
		t != null && (t = "" + F(t), t !== e.value && (e.value = t), n == null) ? e.defaultValue !== t && (e.defaultValue = t) : e.defaultValue = n == null ? "" : "" + F(n);
	}
	function pn(e, t, n, r) {
		if (t == null) {
			if (r != null) {
				if (n != null) throw Error(i(92));
				if (we(r)) {
					if (1 < r.length) throw Error(i(93));
					r = r[0];
				}
				n = r;
			}
			n ??= "", t = n;
		}
		n = F(t), e.defaultValue = n, r = e.textContent, r === n && r !== "" && r !== null && (e.value = r), rn(e);
	}
	function mn(e, t) {
		if (t) {
			var n = e.firstChild;
			if (n && n === e.lastChild && n.nodeType === 3) {
				n.nodeValue = t;
				return;
			}
		}
		e.textContent = t;
	}
	var hn = new Set("animationIterationCount aspectRatio borderImageOutset borderImageSlice borderImageWidth boxFlex boxFlexGroup boxOrdinalGroup columnCount columns flex flexGrow flexPositive flexShrink flexNegative flexOrder gridArea gridRow gridRowEnd gridRowSpan gridRowStart gridColumn gridColumnEnd gridColumnSpan gridColumnStart fontWeight lineClamp lineHeight opacity order orphans scale tabSize widows zIndex zoom fillOpacity floodOpacity stopOpacity strokeDasharray strokeDashoffset strokeMiterlimit strokeOpacity strokeWidth MozAnimationIterationCount MozBoxFlex MozBoxFlexGroup MozLineClamp msAnimationIterationCount msFlex msZoom msFlexGrow msFlexNegative msFlexOrder msFlexPositive msFlexShrink msGridColumn msGridColumnSpan msGridRow msGridRowSpan WebkitAnimationIterationCount WebkitBoxFlex WebKitBoxFlexGroup WebkitBoxOrdinalGroup WebkitColumnCount WebkitColumns WebkitFlex WebkitFlexGrow WebkitFlexPositive WebkitFlexShrink WebkitLineClamp".split(" "));
	function gn(e, t, n) {
		var r = t.indexOf("--") === 0;
		n == null || typeof n == "boolean" || n === "" ? r ? e.setProperty(t, "") : t === "float" ? e.cssFloat = "" : e[t] = "" : r ? e.setProperty(t, n) : typeof n != "number" || n === 0 || hn.has(t) ? t === "float" ? e.cssFloat = n : e[t] = ("" + n).trim() : e[t] = n + "px";
	}
	function _n(e, t, n) {
		if (t != null && typeof t != "object") throw Error(i(62));
		if (e = e.style, n != null) {
			for (var r in n) !n.hasOwnProperty(r) || t != null && t.hasOwnProperty(r) || (r.indexOf("--") === 0 ? e.setProperty(r, "") : r === "float" ? e.cssFloat = "" : e[r] = "", N = !0);
			for (var a in t) r = t[a], t.hasOwnProperty(a) && n[a] !== r && (gn(e, a, r), N = !0);
		} else for (var o in t) t.hasOwnProperty(o) && gn(e, o, t[o]);
	}
	function vn(e) {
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
	var yn = /* @__PURE__ */ new Map([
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
	]), bn = /^[\u0000-\u001F ]*j[\r\n\t]*a[\r\n\t]*v[\r\n\t]*a[\r\n\t]*s[\r\n\t]*c[\r\n\t]*r[\r\n\t]*i[\r\n\t]*p[\r\n\t]*t[\r\n\t]*:/i;
	function xn(e) {
		return bn.test("" + e) ? "javascript:throw new Error('React has blocked a javascript: URL as a security precaution.')" : e;
	}
	function Sn() {}
	var Cn = null;
	function wn(e) {
		return e = e.target || e.srcElement || window, e.correspondingUseElement && (e = e.correspondingUseElement), e.nodeType === 3 ? e.parentNode : e;
	}
	var Tn = null, En = null;
	function Dn(e) {
		var t = zt(e);
		if (t && (e = t.stateNode)) {
			var n = e[kt] || null;
			switch (e = t.stateNode, t.type) {
				case "input":
					if (cn(e, n.value, n.defaultValue, n.defaultValue, n.checked, n.defaultChecked, n.type, n.name), t = n.name, n.type === "radio" && t != null) {
						for (n = e; n.parentNode;) n = n.parentNode;
						for (n = n.querySelectorAll("input[name=\"" + sn("" + t) + "\"][type=\"radio\"]"), t = 0; t < n.length; t++) {
							var r = n[t];
							if (r !== e && r.form === e.form) {
								var a = r[kt] || null;
								if (!a) throw Error(i(90));
								cn(r, a.value, a.defaultValue, a.defaultValue, a.checked, a.defaultChecked, a.type, a.name);
							}
						}
						for (t = 0; t < n.length; t++) r = n[t], r.form === e.form && an(r);
					}
					break;
				case "textarea":
					fn(e, n.value, n.defaultValue);
					break;
				case "select": t = n.value, t != null && dn(e, !!n.multiple, t, !1);
			}
		}
	}
	var On = !1;
	function kn(e, t, n) {
		if (On) return e(t, n);
		On = !0;
		try {
			return e(t);
		} finally {
			if (On = !1, (Tn !== null || En !== null) && (zd(), Tn && (t = Tn, e = En, En = Tn = null, Dn(t), e))) for (t = 0; t < e.length; t++) Dn(e[t]);
		}
	}
	function An(e, t) {
		var n = e.stateNode;
		if (n === null) return null;
		var r = n[kt] || null;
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
	var jn = typeof window < "u" && window.document !== void 0 && window.document.createElement !== void 0, Mn = !1;
	if (jn) try {
		var Nn = {};
		Object.defineProperty(Nn, "passive", { get: function() {
			Mn = !0;
		} }), window.addEventListener("test", Nn, Nn), window.removeEventListener("test", Nn, Nn);
	} catch {
		Mn = !1;
	}
	var Pn = null, Fn = null, In = null;
	function Ln() {
		if (In) return In;
		var e, t = Fn, n = t.length, r, i = "value" in Pn ? Pn.value : Pn.textContent, a = i.length;
		for (e = 0; e < n && t[e] === i[e]; e++);
		var o = n - e;
		for (r = 1; r <= o && t[n - r] === i[a - r]; r++);
		return In = i.slice(e, 1 < r ? 1 - r : void 0);
	}
	function Rn(e) {
		var t = e.keyCode;
		return "charCode" in e ? (e = e.charCode, e === 0 && t === 13 && (e = 13)) : e = t, e === 10 && (e = 13), 32 <= e || e === 13 ? e : 0;
	}
	function zn() {
		return !0;
	}
	function Bn() {
		return !1;
	}
	function I(e) {
		function t(t, n, r, i, a) {
			for (var o in this._reactName = t, this._targetInst = r, this.type = n, this.nativeEvent = i, this.target = a, this.currentTarget = null, e) e.hasOwnProperty(o) && (t = e[o], this[o] = t ? t(i) : i[o]);
			return this.isDefaultPrevented = (i.defaultPrevented == null ? !1 === i.returnValue : i.defaultPrevented) ? zn : Bn, this.isPropagationStopped = Bn, this;
		}
		return w(t.prototype, {
			preventDefault: function() {
				this.defaultPrevented = !0;
				var e = this.nativeEvent;
				e && (e.preventDefault ? e.preventDefault() : typeof e.returnValue != "unknown" && (e.returnValue = !1), this.isDefaultPrevented = zn);
			},
			stopPropagation: function() {
				var e = this.nativeEvent;
				e && (e.stopPropagation ? e.stopPropagation() : typeof e.cancelBubble != "unknown" && (e.cancelBubble = !0), this.isPropagationStopped = zn);
			},
			persist: function() {},
			isPersistent: zn
		}), t;
	}
	var L = {
		eventPhase: 0,
		bubbles: 0,
		cancelable: 0,
		timeStamp: function(e) {
			return e.timeStamp || Date.now();
		},
		defaultPrevented: 0,
		isTrusted: 0
	}, Vn = I(L), Hn = w({}, L, {
		view: 0,
		detail: 0
	}), Un = I(Hn), Wn, Gn, R, Kn = w({}, Hn, {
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
		getModifierState: nr,
		button: 0,
		buttons: 0,
		relatedTarget: function(e) {
			return e.relatedTarget === void 0 ? e.fromElement === e.srcElement ? e.toElement : e.fromElement : e.relatedTarget;
		},
		movementX: function(e) {
			return "movementX" in e ? e.movementX : (e !== R && (R && e.type === "mousemove" ? (Wn = e.screenX - R.screenX, Gn = e.screenY - R.screenY) : Gn = Wn = 0, R = e), Wn);
		},
		movementY: function(e) {
			return "movementY" in e ? e.movementY : Gn;
		}
	}), qn = I(Kn), z = I(w({}, Kn, { dataTransfer: 0 })), Jn = I(w({}, Hn, { relatedTarget: 0 })), Yn = I(w({}, L, {
		animationName: 0,
		elapsedTime: 0,
		pseudoElement: 0
	})), Xn = I(w({}, L, { clipboardData: function(e) {
		return "clipboardData" in e ? e.clipboardData : window.clipboardData;
	} })), Zn = I(w({}, L, { data: 0 })), Qn = {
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
	}, $n = {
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
	}, er = {
		Alt: "altKey",
		Control: "ctrlKey",
		Meta: "metaKey",
		Shift: "shiftKey"
	};
	function tr(e) {
		var t = this.nativeEvent;
		return t.getModifierState ? t.getModifierState(e) : (e = er[e]) ? !!t[e] : !1;
	}
	function nr() {
		return tr;
	}
	var rr = I(w({}, Hn, {
		key: function(e) {
			if (e.key) {
				var t = Qn[e.key] || e.key;
				if (t !== "Unidentified") return t;
			}
			return e.type === "keypress" ? (e = Rn(e), e === 13 ? "Enter" : String.fromCharCode(e)) : e.type === "keydown" || e.type === "keyup" ? $n[e.keyCode] || "Unidentified" : "";
		},
		code: 0,
		location: 0,
		ctrlKey: 0,
		shiftKey: 0,
		altKey: 0,
		metaKey: 0,
		repeat: 0,
		locale: 0,
		getModifierState: nr,
		charCode: function(e) {
			return e.type === "keypress" ? Rn(e) : 0;
		},
		keyCode: function(e) {
			return e.type === "keydown" || e.type === "keyup" ? e.keyCode : 0;
		},
		which: function(e) {
			return e.type === "keypress" ? Rn(e) : e.type === "keydown" || e.type === "keyup" ? e.keyCode : 0;
		}
	})), ir = I(w({}, Kn, {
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
	})), ar = I(w({}, L, { submitter: 0 })), or = I(w({}, Hn, {
		touches: 0,
		targetTouches: 0,
		changedTouches: 0,
		altKey: 0,
		metaKey: 0,
		ctrlKey: 0,
		shiftKey: 0,
		getModifierState: nr
	})), sr = I(w({}, L, {
		propertyName: 0,
		elapsedTime: 0,
		pseudoElement: 0
	})), cr = I(w({}, Kn, {
		deltaX: function(e) {
			return "deltaX" in e ? e.deltaX : "wheelDeltaX" in e ? -e.wheelDeltaX : 0;
		},
		deltaY: function(e) {
			return "deltaY" in e ? e.deltaY : "wheelDeltaY" in e ? -e.wheelDeltaY : "wheelDelta" in e ? -e.wheelDelta : 0;
		},
		deltaZ: 0,
		deltaMode: 0
	})), lr = I(w({}, L, {
		newState: 0,
		oldState: 0,
		source: 0
	})), ur = [
		9,
		13,
		27,
		32
	], dr = jn && "CompositionEvent" in window, fr = null;
	jn && "documentMode" in document && (fr = document.documentMode);
	var pr = jn && "TextEvent" in window && !fr, mr = jn && (!dr || fr && 8 < fr && 11 >= fr), hr = " ", gr = !1;
	function _r(e, t) {
		switch (e) {
			case "keyup": return ur.indexOf(t.keyCode) !== -1;
			case "keydown": return t.keyCode !== 229;
			case "keypress":
			case "mousedown":
			case "focusout": return !0;
			default: return !1;
		}
	}
	function vr(e) {
		return e = e.detail, typeof e == "object" && "data" in e ? e.data : null;
	}
	var yr = !1;
	function br(e, t) {
		switch (e) {
			case "compositionend": return vr(t);
			case "keypress": return t.which === 32 ? (gr = !0, hr) : null;
			case "textInput": return e = t.data, e === hr && gr ? null : e;
			default: return null;
		}
	}
	function xr(e, t) {
		if (yr) return e === "compositionend" || !dr && _r(e, t) ? (e = Ln(), In = Fn = Pn = null, yr = !1, e) : null;
		switch (e) {
			case "paste": return null;
			case "keypress":
				if (!(t.ctrlKey || t.altKey || t.metaKey) || t.ctrlKey && t.altKey) {
					if (t.char && 1 < t.char.length) return t.char;
					if (t.which) return String.fromCharCode(t.which);
				}
				return null;
			case "compositionend": return mr && t.locale !== "ko" ? null : t.data;
			default: return null;
		}
	}
	var Sr = {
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
	function Cr(e) {
		var t = e && e.nodeName && e.nodeName.toLowerCase();
		return t === "input" ? !!Sr[e.type] : t === "textarea";
	}
	function wr(e, t, n, r) {
		Tn ? En ? En.push(r) : En = [r] : Tn = r, t = Jf(t, "onChange"), 0 < t.length && (n = new Vn("onChange", "change", null, n, r), e.push({
			event: n,
			listeners: t
		}));
	}
	var Tr = null, Er = null;
	function Dr(e) {
		Vf(e, 0);
	}
	function Or(e) {
		if (an(Bt(e))) return e;
	}
	function kr(e, t) {
		if (e === "change") return t;
	}
	var Ar = !1;
	if (jn) {
		var jr;
		if (jn) {
			var Mr = "oninput" in document;
			if (!Mr) {
				var Nr = document.createElement("div");
				Nr.setAttribute("oninput", "return;"), Mr = typeof Nr.oninput == "function";
			}
			jr = Mr;
		} else jr = !1;
		Ar = jr && (!document.documentMode || 9 < document.documentMode);
	}
	function Pr() {
		Tr && (Tr.detachEvent("onpropertychange", Fr), Er = Tr = null);
	}
	function Fr(e) {
		if (e.propertyName === "value" && Or(Er)) {
			var t = [];
			wr(t, Er, e, wn(e)), kn(Dr, t);
		}
	}
	function Ir(e, t, n) {
		e === "focusin" ? (Pr(), Tr = t, Er = n, Tr.attachEvent("onpropertychange", Fr)) : e === "focusout" && Pr();
	}
	function Lr(e) {
		if (e === "selectionchange" || e === "keyup" || e === "keydown") return Or(Er);
	}
	function Rr(e, t) {
		if (e === "click") return Or(t);
	}
	function zr(e, t) {
		if (e === "input" || e === "change") return Or(t);
	}
	function Br(e, t) {
		return e === t && (e !== 0 || 1 / e == 1 / t) || e !== e && t !== t;
	}
	var Vr = typeof Object.is == "function" ? Object.is : Br;
	function Hr(e, t) {
		if (Vr(e, t)) return !0;
		if (typeof e != "object" || !e || typeof t != "object" || !t) return !1;
		var n = Object.keys(e), r = Object.keys(t);
		if (n.length !== r.length) return !1;
		for (r = 0; r < n.length; r++) {
			var i = n[r];
			if (!Ue.call(t, i) || !Vr(e[i], t[i])) return !1;
		}
		return !0;
	}
	function Ur(e) {
		if (e ||= typeof document < "u" ? document : void 0, e === void 0) return null;
		try {
			return e.activeElement || e.body;
		} catch {
			return e.body;
		}
	}
	function Wr(e) {
		for (; e && e.firstChild;) e = e.firstChild;
		return e;
	}
	function Gr(e, t) {
		var n = Wr(e);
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
			n = Wr(n);
		}
	}
	function Kr(e, t) {
		return e && t ? e === t ? !0 : e && e.nodeType === 3 ? !1 : t && t.nodeType === 3 ? Kr(e, t.parentNode) : "contains" in e ? e.contains(t) : e.compareDocumentPosition ? !!(e.compareDocumentPosition(t) & 16) : !1 : !1;
	}
	function qr(e) {
		e = e != null && e.ownerDocument != null && e.ownerDocument.defaultView != null ? e.ownerDocument.defaultView : window;
		for (var t = Ur(e.document); t instanceof e.HTMLIFrameElement;) {
			try {
				var n = typeof t.contentWindow.location.href == "string";
			} catch {
				n = !1;
			}
			if (n) e = t.contentWindow;
			else break;
			t = Ur(e.document);
		}
		return t;
	}
	function Jr(e) {
		var t = e && e.nodeName && e.nodeName.toLowerCase();
		return t && (t === "input" && (e.type === "text" || e.type === "search" || e.type === "tel" || e.type === "url" || e.type === "password") || t === "textarea" || e.contentEditable === "true");
	}
	var Yr = jn && "documentMode" in document && 11 >= document.documentMode, Xr = null, Zr = null, Qr = null, $r = !1;
	function ei(e, t, n) {
		var r = n.window === n ? n.document : n.nodeType === 9 ? n : n.ownerDocument;
		$r || Xr == null || Xr !== Ur(r) || (r = Xr, "selectionStart" in r && Jr(r) ? r = {
			start: r.selectionStart,
			end: r.selectionEnd
		} : (r = (r.ownerDocument && r.ownerDocument.defaultView || window).getSelection(), r = {
			anchorNode: r.anchorNode,
			anchorOffset: r.anchorOffset,
			focusNode: r.focusNode,
			focusOffset: r.focusOffset
		}), Qr && Hr(Qr, r) || (Qr = r, r = Jf(Zr, "onSelect"), 0 < r.length && (t = new Vn("onSelect", "select", null, t, n), e.push({
			event: t,
			listeners: r
		}), t.target = Xr)));
	}
	function ti(e, t) {
		var n = {};
		return n[e.toLowerCase()] = t.toLowerCase(), n["Webkit" + e] = "webkit" + t, n["Moz" + e] = "moz" + t, n;
	}
	var ni = {
		animationend: ti("Animation", "AnimationEnd"),
		animationiteration: ti("Animation", "AnimationIteration"),
		animationstart: ti("Animation", "AnimationStart"),
		transitionrun: ti("Transition", "TransitionRun"),
		transitionstart: ti("Transition", "TransitionStart"),
		transitioncancel: ti("Transition", "TransitionCancel"),
		transitionend: ti("Transition", "TransitionEnd")
	}, ri = {}, ii = {};
	jn && (ii = document.createElement("div").style, "AnimationEvent" in window || (delete ni.animationend.animation, delete ni.animationiteration.animation, delete ni.animationstart.animation), "TransitionEvent" in window || delete ni.transitionend.transition);
	function ai(e) {
		if (ri[e]) return ri[e];
		if (!ni[e]) return e;
		var t = ni[e], n;
		for (n in t) if (t.hasOwnProperty(n) && n in ii) return ri[e] = t[n];
		return e;
	}
	var oi = ai("animationend"), si = ai("animationiteration"), ci = ai("animationstart"), li = ai("transitionrun"), ui = ai("transitionstart"), di = ai("transitioncancel"), fi = ai("transitionend"), pi = /* @__PURE__ */ new Map(), mi = "abort auxClick beforeToggle cancel canPlay canPlayThrough click close contextMenu copy cut drag dragEnd dragEnter dragExit dragLeave dragOver dragStart drop durationChange emptied encrypted ended error fullscreenChange fullscreenError gotPointerCapture input invalid keyDown keyPress keyUp load loadedData loadedMetadata loadStart lostPointerCapture mouseDown mouseMove mouseOut mouseOver mouseUp paste pause play playing pointerCancel pointerDown pointerMove pointerOut pointerOver pointerUp progress rateChange reset resize seeked seeking stalled submit suspend timeUpdate touchCancel touchEnd touchStart volumeChange scroll toggle touchMove waiting wheel".split(" ");
	mi.push("scrollEnd");
	function hi(e, t) {
		pi.set(e, t), Kt(t, [e]);
	}
	var gi = 0;
	function _i(e, t) {
		if (e.name != null && e.name !== "auto") return e.name;
		if (t.autoName !== null) return t.autoName;
		e = bd.identifierPrefix;
		var n = gi++;
		return e = "_" + e + "t_" + n.toString(32) + "_", t.autoName = e;
	}
	function vi(e) {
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
	function yi(e, t) {
		return e = vi(e), t = vi(t), t == null ? e === "auto" ? null : e : t === "auto" ? null : t;
	}
	var bi = typeof reportError == "function" ? reportError : function(e) {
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
	}, xi = [], Si = 0, Ci = 0;
	function wi() {
		for (var e = Si, t = Ci = Si = 0; t < e;) {
			var n = xi[t];
			xi[t++] = null;
			var r = xi[t];
			xi[t++] = null;
			var i = xi[t];
			xi[t++] = null;
			var a = xi[t];
			if (xi[t++] = null, r !== null && i !== null) {
				var o = r.pending;
				o === null ? i.next = i : (i.next = o.next, o.next = i), r.pending = i;
			}
			a !== 0 && Oi(n, i, a);
		}
	}
	function Ti(e, t, n, r) {
		xi[Si++] = e, xi[Si++] = t, xi[Si++] = n, xi[Si++] = r, Ci |= r, e.lanes |= r, e = e.alternate, e !== null && (e.lanes |= r);
	}
	function Ei(e, t, n, r) {
		return Ti(e, t, n, r), ki(e);
	}
	function Di(e, t) {
		return Ti(e, null, null, t), ki(e);
	}
	function Oi(e, t, n) {
		e.lanes |= n;
		var r = e.alternate;
		r !== null && (r.lanes |= n);
		for (var i = !1, a = e.return; a !== null;) a.childLanes |= n, r = a.alternate, r !== null && (r.childLanes |= n), a.tag === 22 && (e = a.stateNode, e === null || e._visibility & 1 || (i = !0)), e = a, a = a.return;
		return e.tag === 3 ? (a = e.stateNode, i && t !== null && (i = 31 - it(n), e = a.hiddenUpdates, r = e[i], r === null ? e[i] = [t] : r.push(t), t.lane = n | 536870912), a) : null;
	}
	function ki(e) {
		if (50 < kd) throw kd = 0, Ad = null, Error(i(185));
		for (var t = e.return; t !== null;) e = t, t = e.return;
		return e.tag === 3 ? e.stateNode : null;
	}
	var Ai = {};
	function ji(e, t, n, r) {
		this.tag = e, this.key = n, this.sibling = this.child = this.return = this.stateNode = this.type = this.elementType = null, this.index = 0, this.refCleanup = this.ref = null, this.pendingProps = t, this.dependencies = this.memoizedState = this.updateQueue = this.memoizedProps = null, this.mode = r, this.subtreeFlags = this.flags = 0, this.deletions = null, this.childLanes = this.lanes = 0, this.alternate = null;
	}
	function Mi(e, t, n, r) {
		return new ji(e, t, n, r);
	}
	function Ni(e) {
		return e = e.prototype, !(!e || !e.isReactComponent);
	}
	function Pi(e, t) {
		var n = e.alternate;
		return n === null ? (n = Mi(e.tag, t, e.key, e.mode), n.elementType = e.elementType, n.type = e.type, n.stateNode = e.stateNode, n.alternate = e, e.alternate = n) : (n.pendingProps = t, n.type = e.type, n.flags = 0, n.subtreeFlags = 0, n.deletions = null), n.flags = e.flags & 0x47f00000, n.childLanes = e.childLanes, n.lanes = e.lanes, n.child = e.child, n.memoizedProps = e.memoizedProps, n.memoizedState = e.memoizedState, n.updateQueue = e.updateQueue, t = e.dependencies, n.dependencies = t === null ? null : {
			lanes: t.lanes,
			firstContext: t.firstContext
		}, n.sibling = e.sibling, n.index = e.index, n.ref = e.ref, n.refCleanup = e.refCleanup, n;
	}
	function Fi(e, t) {
		e.flags &= 0x47f00002;
		var n = e.alternate;
		return n === null ? (e.childLanes = 0, e.lanes = t, e.child = null, e.subtreeFlags = 0, e.memoizedProps = null, e.memoizedState = null, e.updateQueue = null, e.dependencies = null, e.stateNode = null) : (e.childLanes = n.childLanes, e.lanes = n.lanes, e.child = n.child, e.subtreeFlags = 0, e.deletions = null, e.memoizedProps = n.memoizedProps, e.memoizedState = n.memoizedState, e.updateQueue = n.updateQueue, e.type = n.type, t = n.dependencies, e.dependencies = t === null ? null : {
			lanes: t.lanes,
			firstContext: t.firstContext
		}), e;
	}
	function Ii(e, t, n, r, a, o) {
		var s = 0;
		if (r = e, typeof r == "function") Ni(r) && (s = 1);
		else if (typeof r == "string") s = qm(e, n, ke.current) ? 26 : e === "html" || e === "head" || e === "body" ? 27 : 5;
		else e: switch (r) {
			case he: return e = Mi(31, n, t, a), e.elementType = he, e.lanes = o, e;
			case ae: return Li(n.children, a, o, t);
			case oe:
				s = 8, a |= 24;
				break;
			case se: return e = Mi(12, n, t, a | 2), e.elementType = se, e.lanes = o, e;
			case de: return e = Mi(13, n, t, a), e.elementType = de, e.lanes = o, e;
			case fe: return e = Mi(19, n, t, a), e.elementType = fe, e.lanes = o, e;
			case ge:
			case ve: return e = a | 32, e = Mi(30, n, t, e), e.elementType = ve, e.lanes = o, e.stateNode = {
				autoName: null,
				paired: null,
				clones: null,
				ref: null
			}, e;
			default:
				if (typeof r == "object" && r) switch (r.$$typeof) {
					case le:
						s = 10;
						break e;
					case ce:
						s = 9;
						break e;
					case ue:
						s = 11;
						break e;
					case pe:
						s = 14;
						break e;
					case me:
						s = 16, r = null;
						break e;
				}
				s = 29, n = Error(i(130, e === null ? "null" : typeof e, "")), r = null;
		}
		return t = Mi(s, n, t, a), t.elementType = e, t.type = r, t.lanes = o, t;
	}
	function Li(e, t, n, r) {
		return e = Mi(7, e, r, t), e.lanes = n, e;
	}
	function Ri(e, t, n) {
		return e = Mi(6, e, null, t), e.lanes = n, e;
	}
	function zi(e) {
		var t = Mi(18, null, null, 0);
		return t.stateNode = e, t;
	}
	function Bi(e, t, n) {
		return t = Mi(4, e.children === null ? [] : e.children, e.key, t), t.lanes = n, t.stateNode = {
			containerInfo: e.containerInfo,
			pendingChildren: null,
			implementation: e.implementation
		}, t;
	}
	var Vi = /* @__PURE__ */ new WeakMap();
	function Hi(e, t) {
		if (typeof e == "object" && e) {
			var n = Vi.get(e);
			return n === void 0 ? (t = {
				value: e,
				source: t,
				stack: He(t)
			}, Vi.set(e, t), t) : n;
		}
		return {
			value: e,
			source: t,
			stack: He(t)
		};
	}
	var Ui = [], Wi = 0, Gi = null, Ki = 0, qi = [], Ji = 0, Yi = null, Xi = 1, Zi = "";
	function Qi(e, t) {
		Ui[Wi++] = Ki, Ui[Wi++] = Gi, Gi = e, Ki = t;
	}
	function $i(e, t, n) {
		qi[Ji++] = Xi, qi[Ji++] = Zi, qi[Ji++] = Yi, Yi = e;
		var r = Xi;
		e = Zi;
		var i = 32 - it(r) - 1;
		r &= ~(1 << i), n += 1;
		var a = 32 - it(t) + i;
		if (30 < a) {
			var o = i - i % 5;
			a = (r & (1 << o) - 1).toString(32), r >>= o, i -= o, Xi = 1 << 32 - it(t) + i | n << i | r, Zi = a + e;
		} else Xi = 1 << a | n << i | r, Zi = e;
	}
	function ea(e) {
		e.return !== null && (Qi(e, 1), $i(e, 1, 0));
	}
	function ta(e) {
		for (; e === Gi;) Gi = Ui[--Wi], Ui[Wi] = null, Ki = Ui[--Wi], Ui[Wi] = null;
		for (; e === Yi;) Yi = qi[--Ji], qi[Ji] = null, Zi = qi[--Ji], qi[Ji] = null, Xi = qi[--Ji], qi[Ji] = null;
	}
	function na(e, t) {
		qi[Ji++] = Xi, qi[Ji++] = Zi, qi[Ji++] = Yi, Xi = t.id, Zi = t.overflow, Yi = e;
	}
	var ra = null, B = null, V = !1, ia = null, aa = !1, oa = Error(i(519));
	function sa(e) {
		throw pa(Hi(Error(i(418, 1 < arguments.length && arguments[1] !== void 0 && arguments[1] ? "text" : "HTML", "")), e)), oa;
	}
	function ca(e) {
		var t = e.stateNode, n = e.type, r = e.memoizedProps;
		switch (t[Ot] = e, t[kt] = r, n) {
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
				Q("invalid", t), ln(t, r.value, r.defaultValue, r.checked, r.defaultChecked, r.type, r.name, !0);
				break;
			case "select":
				Q("invalid", t);
				break;
			case "textarea": Q("invalid", t), pn(t, r.value, r.defaultValue, r.children);
		}
		n = r.children, typeof n != "string" && typeof n != "number" && typeof n != "bigint" || t.textContent === "" + n || !0 === r.suppressHydrationWarning || ep(t.textContent, n) ? (r.popover != null && (Q("beforetoggle", t), Q("toggle", t)), r.onScroll != null && Q("scroll", t), r.onScrollEnd != null && Q("scrollend", t), r.onClick != null && (t.onclick = Sn), t = !0) : t = !1, t || sa(e, !0);
	}
	function la(e) {
		for (ra = e.return; ra;) switch (ra.tag) {
			case 5:
			case 31:
			case 13:
				aa = !1;
				return;
			case 27:
			case 3:
				aa = !0;
				return;
			default: ra = ra.return;
		}
	}
	function ua(e) {
		if (e !== ra) return !1;
		if (!V) return la(e), V = !0, !1;
		var t = e.tag, n;
		if ((n = t !== 3 && t !== 27) && ((n = t === 5) && (n = e.type, n = n === "form" || n === "button" || pp(e.type, e.memoizedProps)), n = !n), n && B && sa(e), la(e), t === 13) {
			if (e = e.memoizedState, e = e === null ? null : e.dehydrated, !e) throw Error(i(317));
			B = dm(e);
		} else if (t === 31) {
			if (e = e.memoizedState, e = e === null ? null : e.dehydrated, !e) throw Error(i(317));
			B = dm(e);
		} else t === 27 ? (t = B, Sp(e.type) ? (e = um, um = null, B = e) : B = t) : B = ra ? lm(e.stateNode.nextSibling) : null;
		return !0;
	}
	function da() {
		B = ra = null, V = !1;
	}
	function fa() {
		var e = ia;
		return e !== null && (fd === null ? fd = e : fd.push.apply(fd, e), ia = null), e;
	}
	function pa(e) {
		ia === null ? ia = [e] : ia.push(e);
	}
	var ma = Oe(null), ha = null, ga = null;
	function _a(e, t, n) {
		k(ma, t._currentValue), t._currentValue = n;
	}
	function va(e) {
		e._currentValue = ma.current, O(ma);
	}
	function ya(e, t, n) {
		for (; e !== null;) {
			var r = e.alternate;
			if ((e.childLanes & t) === t ? r !== null && (r.childLanes & t) !== t && (r.childLanes |= t) : (e.childLanes |= t, r !== null && (r.childLanes |= t)), e === n) break;
			e = e.return;
		}
	}
	function ba(e, t, n, r) {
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
						o.lanes |= n, c = o.alternate, c !== null && (c.lanes |= n), ya(o.return, n, e), r || (s = null);
						break e;
					}
					o = c.next;
				}
			} else if (a.tag === 18) {
				if (s = a.return, s === null) throw Error(i(341));
				s.lanes |= n, o = s.alternate, o !== null && (o.lanes |= n), ya(s, n, e), s = null;
			} else a.tag === 13 && a.memoizedState !== null && a.memoizedState.dehydrated === null ? (a.lanes |= n, s = a.alternate, s !== null && (s.lanes |= n), ya(a.return, n, e), s = a.child, s = s === null ? null : s.sibling) : s = a.child;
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
	function xa(e, t, n, r) {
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
					Vr(a.pendingProps.value, s.value) || (e === null ? e = [c] : e.push(c));
				}
			} else if (a === Me.current) {
				if (s = a.alternate, s === null) throw Error(i(387));
				s.memoizedState.memoizedState !== a.memoizedState.memoizedState && (e === null ? e = [sh] : e.push(sh));
			}
			a = a.return;
		}
		return e !== null && ba(t, e, n, r), t.flags |= 262144, e !== null;
	}
	function Sa(e) {
		for (e = e.firstContext; e !== null;) {
			if (!Vr(e.context._currentValue, e.memoizedValue)) return !0;
			e = e.next;
		}
		return !1;
	}
	function Ca(e) {
		ha = e, ga = null, e = e.dependencies, e !== null && (e.firstContext = null);
	}
	function wa(e) {
		return Ea(ha, e);
	}
	function Ta(e, t) {
		return ha === null && Ca(e), Ea(e, t);
	}
	function Ea(e, t) {
		var n = t._currentValue;
		if (t = {
			context: t,
			memoizedValue: n,
			next: null
		}, ga === null) {
			if (e === null) throw Error(i(308));
			ga = t, e.dependencies = {
				lanes: 0,
				firstContext: t
			}, e.flags |= 524288;
		} else ga = ga.next = t;
		return n;
	}
	var Da = typeof AbortController < "u" ? AbortController : function() {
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
	}, Oa = t.unstable_scheduleCallback, ka = t.unstable_NormalPriority, Aa = {
		$$typeof: le,
		Consumer: null,
		Provider: null,
		_currentValue: null,
		_currentValue2: null,
		_threadCount: 0
	};
	function ja() {
		return {
			controller: new Da(),
			data: /* @__PURE__ */ new Map(),
			refCount: 0
		};
	}
	function Ma(e) {
		e.refCount--, e.refCount === 0 && Oa(ka, function() {
			e.controller.abort();
		});
	}
	function Na(e, t) {
		if (e.pendingLanes & 4194048) {
			var n = e.transitionTypes;
			for (n === null && (n = e.transitionTypes = []), e = 0; e < t.length; e++) {
				var r = t[e];
				n.indexOf(r) === -1 && n.push(r);
			}
		}
	}
	var Pa = null;
	function Fa(e) {
		var t = e.transitionTypes;
		return e.transitionTypes = null, t;
	}
	var Ia = null, La = 0, Ra = 0, za = null;
	function Ba(e, t) {
		if (Ia === null) {
			var n = Ia = [];
			La = 0, Ra = Pf(), za = {
				status: "pending",
				value: void 0,
				then: function(e) {
					n.push(e);
				}
			};
		}
		return La++, t.then(Va, Va), t;
	}
	function Va() {
		if (--La === 0 && (Pa = null, Ia !== null)) {
			za !== null && (za.status = "fulfilled");
			var e = Ia;
			Ia = null, Ra = 0, za = null;
			for (var t = 0; t < e.length; t++) (0, e[t])();
		}
	}
	function Ha(e, t) {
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
	var Ua = E.S;
	E.S = function(e, t) {
		if (hd = Je(), typeof t == "object" && t && typeof t.then == "function" && Ba(e, t), Pa !== null) for (var n = bf; n !== null;) Na(n, Pa), n = n.next;
		if (n = e.types, n !== null) {
			for (var r = bf; r !== null;) Na(r, n), r = r.next;
			if (Ra !== 0) {
				r = Pa, r === null && (r = Pa = []);
				for (var i = 0; i < n.length; i++) {
					var a = n[i];
					r.indexOf(a) === -1 && r.push(a);
				}
			}
		}
		Ua !== null && Ua(e, t);
	};
	var Wa = Oe(null);
	function Ga() {
		var e = Wa.current;
		return e === null ? q.pooledCache : e;
	}
	function Ka(e, t) {
		t === null ? k(Wa, Wa.current) : k(Wa, t.pool);
	}
	function qa() {
		var e = Ga();
		return e === null ? null : {
			parent: Aa._currentValue,
			pool: e
		};
	}
	var Ja = Error(i(460)), Ya = Error(i(474)), Xa = Error(i(542)), Za = { then: function() {} };
	function Qa(e) {
		return e = e.status, e === "fulfilled" || e === "rejected";
	}
	function $a(e, t, n) {
		switch (n = e[n], n === void 0 ? e.push(t) : n !== t && (t.then(Sn, Sn), t = n), t.status) {
			case "fulfilled": return t.value;
			case "rejected": throw e = t.reason, ro(e), e === void 0 && !("reason" in t) ? Error(i(600)) : e;
			default:
				if (typeof t.status == "string") t.then(Sn, Sn);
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
					case "rejected": throw e = t.reason, ro(e), e;
				}
				throw to = t, Ja;
		}
	}
	function eo(e) {
		try {
			return (0, e._init)(e._payload);
		} catch (e) {
			throw typeof e == "object" && e && typeof e.then == "function" ? (to = e, Ja) : e;
		}
	}
	var to = null;
	function no() {
		if (to === null) throw Error(i(459));
		var e = to;
		return to = null, e;
	}
	function ro(e) {
		if (e === Ja || e === Xa) throw Error(i(483));
	}
	var io = null, ao = 0;
	function oo(e) {
		var t = ao;
		return ao += 1, io === null && (io = []), $a(io, e, t);
	}
	function so(e, t) {
		t = t.props.ref, e.ref = t === void 0 ? null : t;
	}
	function co(e, t) {
		throw t.$$typeof === T ? Error(i(525)) : (e = Object.prototype.toString.call(t), Error(i(31, e === "[object Object]" ? "object with keys {" + Object.keys(t).join(", ") + "}" : e)));
	}
	function lo(e) {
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
			return e = Pi(e, t), e.index = 0, e.sibling = null, e;
		}
		function o(t, n, r) {
			return t.index = r, e ? (r = t.alternate, r === null ? (t.flags |= 0x8000002, n) : (r = r.index, r < n ? (t.flags |= 2, n) : r)) : (t.flags |= 1048576, n);
		}
		function s(t) {
			return e && t.alternate === null && (t.flags |= 0x8000002), t;
		}
		function c(e, t, n, r) {
			return t === null || t.tag !== 6 ? (t = Ri(n, e.mode, r), t.return = e, t) : (t = a(t, n), t.return = e, t);
		}
		function l(e, t, n, r) {
			var i = n.type;
			return i === ae ? (e = d(e, t, n.props.children, r, n.key), so(e, n), e) : t !== null && (t.elementType === i || typeof i == "object" && i && i.$$typeof === me && eo(i) === t.type) ? (t = a(t, n.props), so(t, n), t.return = e, t) : (t = Ii(n.type, n.key, n.props, null, e.mode, r), so(t, n), t.return = e, t);
		}
		function u(e, t, n, r) {
			return t === null || t.tag !== 4 || t.stateNode.containerInfo !== n.containerInfo || t.stateNode.implementation !== n.implementation ? (t = Bi(n, e.mode, r), t.return = e, t) : (t = a(t, n.children || []), t.return = e, t);
		}
		function d(e, t, n, r, i) {
			return t === null || t.tag !== 7 ? (t = Li(n, e.mode, r, i), t.return = e, t) : (t = a(t, n), t.return = e, t);
		}
		function f(e, t, n) {
			if (typeof t == "string" && t !== "" || typeof t == "number" || typeof t == "bigint") return t = Ri("" + t, e.mode, n), t.return = e, t;
			if (typeof t == "object" && t) {
				switch (t.$$typeof) {
					case re: return n = Ii(t.type, t.key, t.props, null, e.mode, n), so(n, t), n.return = e, n;
					case ie: return t = Bi(t, e.mode, n), t.return = e, t;
					case me: return t = eo(t), f(e, t, n);
				}
				if (we(t) || xe(t)) return t = Li(t, e.mode, n, null), t.return = e, t;
				if (typeof t.then == "function") return f(e, oo(t), n);
				if (t.$$typeof === le) return f(e, Ta(e, t), n);
				co(e, t);
			}
			return null;
		}
		function p(e, t, n, r) {
			var i = t === null ? null : t.key;
			if (typeof n == "string" && n !== "" || typeof n == "number" || typeof n == "bigint") return i === null ? c(e, t, "" + n, r) : null;
			if (typeof n == "object" && n) {
				switch (n.$$typeof) {
					case re: return n.key === i ? l(e, t, n, r) : null;
					case ie: return n.key === i ? u(e, t, n, r) : null;
					case me: return n = eo(n), p(e, t, n, r);
				}
				if (we(n) || xe(n)) return i === null ? d(e, t, n, r, null) : null;
				if (typeof n.then == "function") return p(e, t, oo(n), r);
				if (n.$$typeof === le) return p(e, t, Ta(e, n), r);
				co(e, n);
			}
			return null;
		}
		function m(e, t, n, r, i) {
			if (typeof r == "string" && r !== "" || typeof r == "number" || typeof r == "bigint") return e = e.get(n) || null, c(t, e, "" + r, i);
			if (typeof r == "object" && r) {
				switch (r.$$typeof) {
					case re: return e = e.get(r.key === null ? n : r.key) || null, l(t, e, r, i);
					case ie: return e = e.get(r.key === null ? n : r.key) || null, u(t, e, r, i);
					case me: return r = eo(r), m(e, t, n, r, i);
				}
				if (we(r) || xe(r)) return e = e.get(n) || null, d(t, e, r, i, null);
				if (typeof r.then == "function") return m(e, t, n, oo(r), i);
				if (r.$$typeof === le) return m(e, t, n, Ta(t, r), i);
				co(t, r);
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
			if (h === s.length) return n(i, d), V && Qi(i, h), l;
			if (d === null) {
				for (; h < s.length; h++) d = f(i, s[h], c), d !== null && (a = o(d, a, h), u === null ? l = d : u.sibling = d, u = d);
				return V && Qi(i, h), l;
			}
			for (d = r(d); h < s.length; h++) g = m(d, i, h, s[h], c), g !== null && (e && (_ = g.alternate, _ !== null && d.delete(_.key === null ? h : _.key)), a = o(g, a, h), u === null ? l = g : u.sibling = g, u = g);
			return e && d.forEach(function(e) {
				return t(i, e);
			}), V && Qi(i, h), l;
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
			if (v.done) return n(a, h), V && Qi(a, g), u;
			if (h === null) {
				for (; !v.done; g++, v = c.next()) v = f(a, v.value, l), v !== null && (s = o(v, s, g), d === null ? u = v : d.sibling = v, d = v);
				return V && Qi(a, g), u;
			}
			for (h = r(h); !v.done; g++, v = c.next()) v = m(h, a, g, v.value, l), v !== null && (e && (_ = v.alternate, _ !== null && h.delete(_.key === null ? g : _.key)), s = o(v, s, g), d === null ? u = v : d.sibling = v, d = v);
			return e && h.forEach(function(e) {
				return t(a, e);
			}), V && Qi(a, g), u;
		}
		function _(e, r, o, c) {
			if (typeof o == "object" && o && o.type === ae && o.key === null && o.props.ref === void 0 && (o = o.props.children), typeof o == "object" && o) {
				switch (o.$$typeof) {
					case re:
						e: {
							for (var l = o.key; r !== null;) {
								if (r.key === l) {
									if (l = o.type, l === ae) {
										if (r.tag === 7) {
											n(e, r.sibling), c = a(r, o.props.children), so(c, o), c.return = e, e = c;
											break e;
										}
									} else if (r.elementType === l || typeof l == "object" && l && l.$$typeof === me && eo(l) === r.type) {
										n(e, r.sibling), c = a(r, o.props), so(c, o), c.return = e, e = c;
										break e;
									}
									n(e, r);
									break;
								}
								t(e, r), r = r.sibling;
							}
							o.type === ae ? (c = Li(o.props.children, e.mode, c, o.key), so(c, o), c.return = e, e = c) : (c = Ii(o.type, o.key, o.props, null, e.mode, c), so(c, o), c.return = e, e = c);
						}
						return s(e);
					case ie:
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
							c = Bi(o, e.mode, c), c.return = e, e = c;
						}
						return s(e);
					case me: return o = eo(o), _(e, r, o, c);
				}
				if (we(o)) return h(e, r, o, c);
				if (xe(o)) {
					if (l = xe(o), typeof l != "function") throw Error(i(150));
					return o = l.call(o), g(e, r, o, c);
				}
				if (typeof o.then == "function") return _(e, r, oo(o), c);
				if (o.$$typeof === le) return _(e, r, Ta(e, o), c);
				co(e, o);
			}
			return typeof o == "string" && o !== "" || typeof o == "number" || typeof o == "bigint" ? (o = "" + o, r !== null && r.tag === 6 ? (n(e, r.sibling), c = a(r, o), c.return = e, e = c) : (n(e, r), c = Ri(o, e.mode, c), c.return = e, e = c), s(e)) : n(e, r);
		}
		return function(e, t, n, r) {
			try {
				ao = 0;
				var i = _(e, t, n, r);
				return io = null, i;
			} catch (t) {
				if (t === Ja || t === Xa) throw t;
				var a = Mi(29, t, null, e.mode);
				return a.lanes = r, a.return = e, a;
			}
		};
	}
	var uo = lo(!0), fo = lo(!1), po = !1;
	function mo(e) {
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
	function ho(e, t) {
		e = e.updateQueue, t.updateQueue === e && (t.updateQueue = {
			baseState: e.baseState,
			firstBaseUpdate: e.firstBaseUpdate,
			lastBaseUpdate: e.lastBaseUpdate,
			shared: e.shared,
			callbacks: null
		});
	}
	function go(e) {
		return {
			lane: e,
			tag: 0,
			payload: null,
			callback: null,
			next: null
		};
	}
	function _o(e, t, n) {
		var r = e.updateQueue;
		if (r === null) return null;
		if (r = r.shared, K & 2) {
			var i = r.pending;
			return i === null ? t.next = t : (t.next = i.next, i.next = t), r.pending = t, t = ki(e), Oi(e, null, n), t;
		}
		return Ti(e, r, t, n), ki(e);
	}
	function vo(e, t, n) {
		if (t = t.updateQueue, t !== null && (t = t.shared, n & 4194048)) {
			var r = t.lanes;
			r &= e.pendingLanes, n |= r, t.lanes = n, xt(e, n);
		}
	}
	function yo(e, t) {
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
	var bo = !1;
	function xo() {
		if (bo) {
			var e = za;
			if (e !== null) throw e;
		}
	}
	function So(e, t, n, r) {
		bo = !1;
		var i = e.updateQueue;
		po = !1;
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
					f !== 0 && f === Ra && (bo = !0), u !== null && (u = u.next = {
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
								d = w({}, d, f);
								break e;
							case 2: po = !0;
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
	function Co(e, t) {
		if (typeof e != "function") throw Error(i(191, e));
		e.call(t);
	}
	function wo(e, t) {
		var n = e.callbacks;
		if (n !== null) for (e.callbacks = null, e = 0; e < n.length; e++) Co(n[e], t);
	}
	var To = Oe(null), Eo = Oe(0);
	function Do(e, t) {
		e = id, k(Eo, e), k(To, t), id = e | t.baseLanes;
	}
	function Oo() {
		k(Eo, id), k(To, To.current);
	}
	function ko() {
		id = Eo.current, O(To), O(Eo);
	}
	var Ao = Oe(null), jo = null;
	function Mo(e) {
		var t = e.alternate;
		k(Lo, Lo.current & 1), k(Ao, e), jo === null && (t === null || To.current !== null || t.memoizedState !== null) && (jo = e);
	}
	function No(e) {
		k(Lo, Lo.current), k(Ao, e), jo === null && (jo = e);
	}
	function Po(e) {
		e.tag === 22 ? (k(Lo, Lo.current), k(Ao, e), jo === null && (jo = e)) : Fo();
	}
	function Fo() {
		k(Lo, Lo.current), k(Ao, Ao.current);
	}
	function Io(e) {
		O(Ao), jo === e && (jo = null), O(Lo);
	}
	var Lo = Oe(0);
	function Ro(e, t) {
		k(Ao, Ao.current), k(Lo, t);
	}
	function zo(e) {
		O(Lo), O(Ao), jo === e && (jo = null);
	}
	function Bo(e) {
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
	var Vo = 0, H = null, U = null, Ho = null, Uo = !1, Wo = !1, Go = !1, Ko = 0, qo = 0, Jo = null, Yo = 0;
	function Xo() {
		throw Error(i(321));
	}
	function Zo(e, t) {
		if (t === null) return !1;
		for (var n = 0; n < t.length && n < e.length; n++) if (!Vr(e[n], t[n])) return !1;
		return !0;
	}
	function Qo(e, t, n, r, i, a) {
		return Vo = a, H = t, t.memoizedState = null, t.updateQueue = null, t.lanes = 0, E.H = e === null || e.memoizedState === null ? hc : gc, Go = !1, a = n(r, i), Go = !1, Wo && (a = es(t, n, r, i)), $o(e), a;
	}
	function $o(e) {
		E.H = mc;
		var t = U !== null && U.next !== null;
		if (Vo = 0, Ho = U = H = null, Uo = !1, qo = 0, Jo = null, t) throw Error(i(300));
		e === null || Nc || (e = e.dependencies, e !== null && Sa(e) && (Nc = !0));
	}
	function es(e, t, n, r) {
		H = e;
		var a = 0;
		do {
			if (Wo && (Jo = null), qo = 0, Wo = !1, 25 <= a) throw Error(i(301));
			if (a += 1, Ho = U = null, e.updateQueue != null) {
				var o = e.updateQueue;
				o.lastEffect = null, o.events = null, o.stores = null, o.memoCache != null && (o.memoCache.index = 0);
			}
			E.H = _c, o = t(n, r);
		} while (Wo);
		return o;
	}
	function ts() {
		var e = E.H, t = e.useState()[0];
		return t = typeof t.then == "function" ? cs(t) : t, e = e.useState()[0], (U === null ? null : U.memoizedState) !== e && (H.flags |= 1024), t;
	}
	function ns() {
		var e = Ko !== 0;
		return Ko = 0, e;
	}
	function rs(e, t, n) {
		t.updateQueue = e.updateQueue, t.flags &= -2053, e.lanes &= ~n;
	}
	function is(e) {
		if (Uo) {
			for (e = e.memoizedState; e !== null;) {
				var t = e.queue;
				t !== null && (t.pending = null), e = e.next;
			}
			Uo = !1;
		}
		Vo = 0, Ho = U = H = null, Wo = !1, qo = Ko = 0, Jo = null;
	}
	function as() {
		var e = {
			memoizedState: null,
			baseState: null,
			baseQueue: null,
			queue: null,
			next: null
		};
		return Ho === null ? H.memoizedState = Ho = e : Ho = Ho.next = e, Ho;
	}
	function os() {
		if (U === null) {
			var e = H.alternate;
			e = e === null ? null : e.memoizedState;
		} else e = U.next;
		var t = Ho === null ? H.memoizedState : Ho.next;
		if (t !== null) Ho = t, U = e;
		else {
			if (e === null) throw H.alternate === null ? Error(i(467)) : Error(i(310));
			U = e, e = {
				memoizedState: U.memoizedState,
				baseState: U.baseState,
				baseQueue: U.baseQueue,
				queue: U.queue,
				next: null
			}, Ho === null ? H.memoizedState = Ho = e : Ho = Ho.next = e;
		}
		return Ho;
	}
	function ss() {
		return {
			lastEffect: null,
			events: null,
			stores: null,
			memoCache: null
		};
	}
	function cs(e) {
		var t = qo;
		return qo += 1, Jo === null && (Jo = []), e = $a(Jo, e, t), t = H, (Ho === null ? t.memoizedState : Ho.next) === null && (t = t.alternate, E.H = t === null || t.memoizedState === null ? hc : gc), e;
	}
	function ls(e) {
		if (typeof e == "object" && e) {
			if (typeof e.then == "function") return cs(e);
			if (e.$$typeof === ye) return;
			if (e.$$typeof === le) return wa(e);
		}
		throw Error(i(438, String(e)));
	}
	function us(e) {
		var t = null, n = H.updateQueue;
		if (n !== null && (t = n.memoCache), t == null) {
			var r = H.alternate;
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
		}, n === null && (n = ss(), H.updateQueue = n), n.memoCache = t, n = t.data[t.index], n === void 0) for (n = t.data[t.index] = Array(e), r = 0; r < e; r++) n[r] = _e;
		return t.index++, n;
	}
	function ds(e, t) {
		return typeof t == "function" ? t(e) : t;
	}
	function fs(e) {
		return ps(os(), U, e);
	}
	function ps(e, t, n) {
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
				if (f === u.lane ? (Vo & f) === f : (Y & f) === f) {
					var p = u.revertLane;
					if (p === 0) l !== null && (l = l.next = {
						lane: 0,
						revertLane: 0,
						gesture: null,
						action: u.action,
						hasEagerState: u.hasEagerState,
						eagerState: u.eagerState,
						next: null
					}), f === Ra && (d = !0);
					else if ((Vo & p) === p) {
						u = u.next, p === Ra && (d = !0);
						continue;
					} else f = {
						lane: 0,
						revertLane: u.revertLane,
						gesture: null,
						action: u.action,
						hasEagerState: u.hasEagerState,
						eagerState: u.eagerState,
						next: null
					}, l === null ? (c = l = f, s = o) : l = l.next = f, H.lanes |= p, od |= p;
					f = u.action, Go && n(o, f), o = u.hasEagerState ? u.eagerState : n(o, f);
				} else p = {
					lane: f,
					revertLane: u.revertLane,
					gesture: u.gesture,
					action: u.action,
					hasEagerState: u.hasEagerState,
					eagerState: u.eagerState,
					next: null
				}, l === null ? (c = l = p, s = o) : l = l.next = p, H.lanes |= f, od |= f;
				u = u.next;
			} while (u !== null && u !== t);
			if (l === null ? s = o : l.next = c, !Vr(o, e.memoizedState) && (Nc = !0, d && (n = za, n !== null))) throw n;
			e.memoizedState = o, e.baseState = s, e.baseQueue = l, r.lastRenderedState = o;
		}
		return a === null && (r.lanes = 0), [e.memoizedState, r.dispatch];
	}
	function ms(e) {
		var t = os(), n = t.queue;
		if (n === null) throw Error(i(311));
		n.lastRenderedReducer = e;
		var r = n.dispatch, a = n.pending, o = t.memoizedState;
		if (a !== null) {
			n.pending = null;
			var s = a = a.next;
			do
				o = e(o, s.action), s = s.next;
			while (s !== a);
			Vr(o, t.memoizedState) || (Nc = !0), t.memoizedState = o, t.baseQueue === null && (t.baseState = o), n.lastRenderedState = o;
		}
		return [o, r];
	}
	function hs(e, t, n) {
		var r = H, a = os(), o = V;
		if (o) {
			if (n === void 0) throw Error(i(407));
			n = n();
		} else n = t();
		var s = !Vr((U || a).memoizedState, n);
		if (s && (a.memoizedState = n, Nc = !0), a = a.queue, Bs(vs.bind(null, r, a, e), [e]), e = a.getSnapshot !== t || s || Ho !== null && !!(Ho.memoizedState.tag & 1), Fs(e ? 9 : 8, { destroy: void 0 }, _s.bind(null, r, a, n, t), null), e) {
			if (r.flags |= 2048, q === null) throw Error(i(349));
			o || Vo & 127 || gs(r, t, n);
		}
		return n;
	}
	function gs(e, t, n) {
		e.flags |= 16384, e = {
			getSnapshot: t,
			value: n
		}, t = H.updateQueue, t === null ? (t = ss(), H.updateQueue = t, t.stores = [e]) : (n = t.stores, n === null ? t.stores = [e] : n.push(e));
	}
	function _s(e, t, n, r) {
		t.value = n, t.getSnapshot = r, ys(t) && bs(e);
	}
	function vs(e, t, n) {
		return n(function() {
			ys(t) && bs(e);
		});
	}
	function ys(e) {
		var t = e.getSnapshot;
		e = e.value;
		try {
			var n = t();
			return !Vr(e, n);
		} catch {
			return !0;
		}
	}
	function bs(e) {
		var t = Di(e, 2);
		t !== null && Pd(t, e, 2);
	}
	function xs(e) {
		var t = as();
		if (typeof e == "function") {
			var n = e;
			if (e = n(), Go) {
				rt(!0);
				try {
					n();
				} finally {
					rt(!1);
				}
			}
		}
		return t.memoizedState = t.baseState = e, t.queue = {
			pending: null,
			lanes: 0,
			dispatch: null,
			lastRenderedReducer: ds,
			lastRenderedState: e
		}, t;
	}
	function Ss(e, t, n, r) {
		return e.baseState = n, ps(e, U, typeof r == "function" ? r : ds);
	}
	function Cs(e, t, n, r, a) {
		if (dc(e)) throw Error(i(485));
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
			E.T === null ? o.isTransition = !1 : n(!0), r(o), n = t.pending, n === null ? (o.next = t.pending = o, ws(t, o)) : (o.next = n.next, t.pending = n.next = o);
		}
	}
	function ws(e, t) {
		var n = t.action, r = t.payload, i = e.state;
		if (t.isTransition) {
			var a = E.T, o = {};
			o.types = a === null ? null : a.types, E.T = o;
			try {
				var s = n(i, r), c = E.S;
				c !== null && c(o, s), Ts(e, t, s);
			} catch (n) {
				Ds(e, t, n);
			} finally {
				a !== null && o.types !== null && (a.types = o.types), E.T = a;
			}
		} else try {
			a = n(i, r), Ts(e, t, a);
		} catch (n) {
			Ds(e, t, n);
		}
	}
	function Ts(e, t, n) {
		typeof n == "object" && n && typeof n.then == "function" ? n.then(function(n) {
			Es(e, t, n);
		}, function(n) {
			return Ds(e, t, n);
		}) : Es(e, t, n);
	}
	function Es(e, t, n) {
		t.status = "fulfilled", t.value = n, Os(t), e.state = n, t = e.pending, t !== null && (n = t.next, n === t ? e.pending = null : (n = n.next, t.next = n, ws(e, n)));
	}
	function Ds(e, t, n) {
		var r = e.pending;
		if (e.pending = null, r !== null) {
			r = r.next;
			do
				t.status = "rejected", t.reason = n, Os(t), t = t.next;
			while (t !== r);
		}
		e.action = null;
	}
	function Os(e) {
		e = e.listeners;
		for (var t = 0; t < e.length; t++) (0, e[t])();
	}
	function ks(e, t) {
		return t;
	}
	function As(e, t) {
		if (V) {
			var n = q.formState;
			if (n !== null) {
				e: {
					var r = H;
					if (V) {
						if (B) {
							t: {
								for (var i = B, a = aa; i.nodeType !== 8;) if (!a || (i = lm(i.nextSibling), i === null)) {
									i = null;
									break t;
								}
								a = i.data, i = a === "F!" || a === "F" ? i : null;
							}
							if (i) {
								B = lm(i.nextSibling), r = i.data === "F!";
								break e;
							}
						}
						sa(r);
					}
					r = !1;
				}
				r && (t = n[0]);
			}
		}
		return n = as(), n.memoizedState = n.baseState = t, r = {
			pending: null,
			lanes: 0,
			dispatch: null,
			lastRenderedReducer: ks,
			lastRenderedState: t
		}, n.queue = r, n = cc.bind(null, H, r), r.dispatch = n, r = xs(!1), a = uc.bind(null, H, !1, r.queue), r = as(), i = {
			state: t,
			dispatch: null,
			action: e,
			pending: null
		}, r.queue = i, n = Cs.bind(null, H, i, a, n), i.dispatch = n, r.memoizedState = e, [
			t,
			n,
			!1
		];
	}
	function js(e) {
		return Ms(os(), U, e);
	}
	function Ms(e, t, n) {
		if (t = ps(e, t, ks)[0], e = fs(ds)[0], typeof t == "object" && t && typeof t.then == "function") try {
			var r = cs(t);
		} catch (e) {
			throw e === Ja ? Xa : e;
		}
		else r = t;
		t = os();
		var i = t.queue, a = i.dispatch;
		return n !== t.memoizedState && (H.flags |= 2048, Fs(9, { destroy: void 0 }, Ns.bind(null, i, n), null)), [
			r,
			a,
			e
		];
	}
	function Ns(e, t) {
		e.action = t;
	}
	function Ps(e) {
		var t = os(), n = U;
		if (n !== null) return Ms(t, n, e);
		os(), t = t.memoizedState, n = os();
		var r = n.queue.dispatch;
		return n.memoizedState = e, [
			t,
			r,
			!1
		];
	}
	function Fs(e, t, n, r) {
		return e = {
			tag: e,
			create: n,
			deps: r,
			inst: t,
			next: null
		}, t = H.updateQueue, t === null && (t = ss(), H.updateQueue = t), n = t.lastEffect, n === null ? t.lastEffect = e.next = e : (r = n.next, n.next = e, e.next = r, t.lastEffect = e), e;
	}
	function Is() {
		return os().memoizedState;
	}
	function Ls(e, t, n, r) {
		var i = as();
		H.flags |= e, i.memoizedState = Fs(1 | t, { destroy: void 0 }, n, r === void 0 ? null : r);
	}
	function Rs(e, t, n, r) {
		var i = os();
		r = r === void 0 ? null : r;
		var a = i.memoizedState.inst;
		U !== null && r !== null && Zo(r, U.memoizedState.deps) ? i.memoizedState = Fs(t, a, n, r) : (H.flags |= e, i.memoizedState = Fs(1 | t, a, n, r));
	}
	function zs(e, t) {
		Ls(8390656, 8, e, t);
	}
	function Bs(e, t) {
		Rs(2048, 8, e, t);
	}
	function Vs(e) {
		H.flags |= 4;
		var t = H.updateQueue;
		if (t === null) t = ss(), H.updateQueue = t, t.events = [e];
		else {
			var n = t.events;
			n === null ? t.events = [e] : n.push(e);
		}
	}
	function Hs(e) {
		var t = os().memoizedState;
		return Vs({
			ref: t,
			nextImpl: e
		}), function() {
			if (K & 2) throw Error(i(440));
			return t.impl.apply(void 0, arguments);
		};
	}
	function Us(e, t) {
		return Rs(4, 2, e, t);
	}
	function Ws(e, t) {
		return Rs(4, 4, e, t);
	}
	function Gs(e, t) {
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
	function Ks(e, t, n) {
		n = n == null ? null : n.concat([e]), Rs(4, 4, Gs.bind(null, t, e), n);
	}
	function qs() {}
	function Js(e, t) {
		var n = os();
		t = t === void 0 ? null : t;
		var r = n.memoizedState;
		return t !== null && Zo(t, r[1]) ? r[0] : (n.memoizedState = [e, t], e);
	}
	function Ys(e, t) {
		var n = os();
		t = t === void 0 ? null : t;
		var r = n.memoizedState;
		if (t !== null && Zo(t, r[1])) return r[0];
		if (r = e(), Go) {
			rt(!0);
			try {
				e();
			} finally {
				rt(!1);
			}
		}
		return n.memoizedState = [r, t], r;
	}
	function Xs(e, t, n) {
		return n === void 0 || Vo & 0x40000000 && !(Y & 261930) ? e.memoizedState = t : (e.memoizedState = n, e = Md(), H.lanes |= e, od |= e, n);
	}
	function Zs(e, t, n, r) {
		return Vr(n, t) ? n : To.current === null ? !(Vo & 106) || Vo & 0x40000000 && !(Y & 261930) ? (Nc = !0, e.memoizedState = n) : (e = Md(), H.lanes |= e, od |= e, t) : (e = Xs(e, n, r), Vr(e, t) || (Nc = !0), e);
	}
	function Qs(e, t, n, r, i) {
		var a = D.p;
		D.p = a !== 0 && 8 > a ? a : 8;
		var o = E.T, s = {};
		s.types = o === null ? null : o.types, E.T = s, uc(e, !1, t, n);
		try {
			var c = i(), l = E.S;
			l !== null && l(s, c), typeof c == "object" && c && typeof c.then == "function" ? lc(e, t, Ha(c, r), jd(e)) : lc(e, t, r, jd(e));
		} catch (n) {
			lc(e, t, {
				then: function() {},
				status: "rejected",
				reason: n
			}, jd());
		} finally {
			D.p = a, o !== null && s.types !== null && (o.types = s.types), E.T = o;
		}
	}
	function $s() {}
	function ec(e, t, n, r) {
		if (e.tag !== 5) throw Error(i(476));
		Qs(e, tc(e).queue, t, Te, n === null ? $s : function() {
			return nc(e), n(r);
		});
	}
	function tc(e) {
		var t = e.memoizedState;
		if (t !== null) return t;
		t = {
			memoizedState: Te,
			baseState: Te,
			baseQueue: null,
			queue: {
				pending: null,
				lanes: 0,
				dispatch: null,
				lastRenderedReducer: ds,
				lastRenderedState: Te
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
				lastRenderedReducer: ds,
				lastRenderedState: n
			},
			next: null
		}, e.memoizedState = t, e = e.alternate, e !== null && (e.memoizedState = t), t;
	}
	function nc(e) {
		var t = tc(e);
		t.next === null && (t = e.alternate.memoizedState), lc(e, t.next.queue, {}, jd());
	}
	function rc() {
		return wa(sh);
	}
	function ic() {
		return os().memoizedState;
	}
	function ac() {
		return os().memoizedState;
	}
	function oc(e) {
		for (var t = e.return; t !== null;) {
			switch (t.tag) {
				case 24:
				case 3:
					var n = jd();
					e = go(n);
					var r = _o(t, e, n);
					r !== null && (Pd(r, t, n), vo(r, t, n)), t = { cache: ja() }, e.payload = t;
					return;
			}
			t = t.return;
		}
	}
	function sc(e, t, n) {
		var r = jd();
		n = {
			lane: r,
			revertLane: 0,
			gesture: null,
			action: n,
			hasEagerState: !1,
			eagerState: null,
			next: null
		}, dc(e) ? fc(t, n) : (n = Ei(e, t, n, r), n !== null && (Pd(n, e, r), pc(n, t, r)));
	}
	function cc(e, t, n) {
		lc(e, t, n, jd());
	}
	function lc(e, t, n, r) {
		var i = {
			lane: r,
			revertLane: 0,
			gesture: null,
			action: n,
			hasEagerState: !1,
			eagerState: null,
			next: null
		};
		if (dc(e)) fc(t, i);
		else {
			var a = e.alternate;
			if (e.lanes === 0 && (a === null || a.lanes === 0) && (a = t.lastRenderedReducer, a !== null)) try {
				var o = t.lastRenderedState, s = a(o, n);
				if (i.hasEagerState = !0, i.eagerState = s, Vr(s, o)) return Ti(e, t, i, 0), q === null && wi(), !1;
			} catch {}
			if (n = Ei(e, t, i, r), n !== null) return Pd(n, e, r), pc(n, t, r), !0;
		}
		return !1;
	}
	function uc(e, t, n, r) {
		if (r = {
			lane: 2,
			revertLane: Pf(),
			gesture: null,
			action: r,
			hasEagerState: !1,
			eagerState: null,
			next: null
		}, dc(e)) {
			if (t) throw Error(i(479));
		} else t = Ei(e, n, r, 2), t !== null && Pd(t, e, 2);
	}
	function dc(e) {
		var t = e.alternate;
		return e === H || t !== null && t === H;
	}
	function fc(e, t) {
		Wo = Uo = !0;
		var n = e.pending;
		n === null ? t.next = t : (t.next = n.next, n.next = t), e.pending = t;
	}
	function pc(e, t, n) {
		if (n & 4194048) {
			var r = t.lanes;
			r &= e.pendingLanes, n |= r, t.lanes = n, xt(e, n);
		}
	}
	var mc = {
		readContext: wa,
		use: ls,
		useCallback: Xo,
		useContext: Xo,
		useEffect: Xo,
		useImperativeHandle: Xo,
		useLayoutEffect: Xo,
		useInsertionEffect: Xo,
		useMemo: Xo,
		useReducer: Xo,
		useRef: Xo,
		useState: Xo,
		useDebugValue: Xo,
		useDeferredValue: Xo,
		useTransition: Xo,
		useSyncExternalStore: Xo,
		useId: Xo,
		useHostTransitionStatus: Xo,
		useFormState: Xo,
		useActionState: Xo,
		useOptimistic: Xo,
		useMemoCache: Xo,
		useCacheRefresh: Xo,
		useEffectEvent: Xo
	}, hc = {
		readContext: wa,
		use: ls,
		useCallback: function(e, t) {
			return as().memoizedState = [e, t === void 0 ? null : t], e;
		},
		useContext: wa,
		useEffect: zs,
		useImperativeHandle: function(e, t, n) {
			n = n == null ? null : n.concat([e]), Ls(4194308, 4, Gs.bind(null, t, e), n);
		},
		useLayoutEffect: function(e, t) {
			return Ls(4194308, 4, e, t);
		},
		useInsertionEffect: function(e, t) {
			Ls(4, 2, e, t);
		},
		useMemo: function(e, t) {
			var n = as();
			t = t === void 0 ? null : t;
			var r = e();
			if (Go) {
				rt(!0);
				try {
					e();
				} finally {
					rt(!1);
				}
			}
			return n.memoizedState = [r, t], r;
		},
		useReducer: function(e, t, n) {
			var r = as();
			if (n !== void 0) {
				var i = n(t);
				if (Go) {
					rt(!0);
					try {
						n(t);
					} finally {
						rt(!1);
					}
				}
			} else i = t;
			return r.memoizedState = r.baseState = i, e = {
				pending: null,
				lanes: 0,
				dispatch: null,
				lastRenderedReducer: e,
				lastRenderedState: i
			}, r.queue = e, e = e.dispatch = sc.bind(null, H, e), [r.memoizedState, e];
		},
		useRef: function(e) {
			var t = as();
			return e = { current: e }, t.memoizedState = e;
		},
		useState: function(e) {
			e = xs(e);
			var t = e.queue, n = cc.bind(null, H, t);
			return t.dispatch = n, [e.memoizedState, n];
		},
		useDebugValue: qs,
		useDeferredValue: function(e, t) {
			return Xs(as(), e, t);
		},
		useTransition: function() {
			var e = xs(!1);
			return e = Qs.bind(null, H, e.queue, !0, !1), as().memoizedState = e, [!1, e];
		},
		useSyncExternalStore: function(e, t, n) {
			var r = H, a = as();
			if (V) {
				if (n === void 0) throw Error(i(407));
				n = n();
			} else {
				if (n = t(), q === null) throw Error(i(349));
				Y & 127 || gs(r, t, n);
			}
			a.memoizedState = n;
			var o = {
				value: n,
				getSnapshot: t
			};
			return a.queue = o, zs(vs.bind(null, r, o, e), [e]), r.flags |= 2048, Fs(9, { destroy: void 0 }, _s.bind(null, r, o, n, t), null), n;
		},
		useId: function() {
			var e = as(), t = q.identifierPrefix;
			if (V) {
				var n = Zi, r = Xi;
				n = (r & ~(1 << 32 - it(r) - 1)).toString(32) + n, t = "_" + t + "R_" + n, n = Ko++, 0 < n && (t += "H" + n.toString(32)), t += "_";
			} else n = Yo++, t = "_" + t + "r_" + n.toString(32) + "_";
			return e.memoizedState = t;
		},
		useHostTransitionStatus: rc,
		useFormState: As,
		useActionState: As,
		useOptimistic: function(e) {
			var t = as();
			t.memoizedState = t.baseState = e;
			var n = {
				pending: null,
				lanes: 0,
				dispatch: null,
				lastRenderedReducer: null,
				lastRenderedState: null
			};
			return t.queue = n, t = uc.bind(null, H, !0, n), n.dispatch = t, [e, t];
		},
		useMemoCache: us,
		useCacheRefresh: function() {
			return as().memoizedState = oc.bind(null, H);
		},
		useEffectEvent: function(e) {
			var t = as(), n = { impl: e };
			return t.memoizedState = n, function() {
				if (K & 2) throw Error(i(440));
				return n.impl.apply(void 0, arguments);
			};
		}
	}, gc = {
		readContext: wa,
		use: ls,
		useCallback: Js,
		useContext: wa,
		useEffect: Bs,
		useImperativeHandle: Ks,
		useInsertionEffect: Us,
		useLayoutEffect: Ws,
		useMemo: Ys,
		useReducer: fs,
		useRef: Is,
		useState: function() {
			return fs(ds);
		},
		useDebugValue: qs,
		useDeferredValue: function(e, t) {
			return Zs(os(), U.memoizedState, e, t);
		},
		useTransition: function() {
			var e = fs(ds)[0], t = os().memoizedState;
			return [typeof e == "boolean" ? e : cs(e), t];
		},
		useSyncExternalStore: hs,
		useId: ic,
		useHostTransitionStatus: rc,
		useFormState: js,
		useActionState: js,
		useOptimistic: function(e, t) {
			return Ss(os(), U, e, t);
		},
		useMemoCache: us,
		useCacheRefresh: ac,
		useEffectEvent: Hs
	}, _c = {
		readContext: wa,
		use: ls,
		useCallback: Js,
		useContext: wa,
		useEffect: Bs,
		useImperativeHandle: Ks,
		useInsertionEffect: Us,
		useLayoutEffect: Ws,
		useMemo: Ys,
		useReducer: ms,
		useRef: Is,
		useState: function() {
			return ms(ds);
		},
		useDebugValue: qs,
		useDeferredValue: function(e, t) {
			var n = os();
			return U === null ? Xs(n, e, t) : Zs(n, U.memoizedState, e, t);
		},
		useTransition: function() {
			var e = ms(ds)[0], t = os().memoizedState;
			return [typeof e == "boolean" ? e : cs(e), t];
		},
		useSyncExternalStore: hs,
		useId: ic,
		useHostTransitionStatus: rc,
		useFormState: Ps,
		useActionState: Ps,
		useOptimistic: function(e, t) {
			var n = os();
			return U === null ? (n.baseState = e, [e, n.queue.dispatch]) : Ss(n, U, e, t);
		},
		useMemoCache: us,
		useCacheRefresh: ac,
		useEffectEvent: Hs
	};
	function vc(e, t, n, r) {
		t = e.memoizedState, n = n(r, t), n = n == null ? t : w({}, t, n), e.memoizedState = n, e.lanes === 0 && (e.updateQueue.baseState = n);
	}
	var yc = {
		enqueueSetState: function(e, t, n) {
			e = e._reactInternals;
			var r = jd(), i = go(r);
			i.payload = t, n != null && (i.callback = n), t = _o(e, i, r), t !== null && (Pd(t, e, r), vo(t, e, r));
		},
		enqueueReplaceState: function(e, t, n) {
			e = e._reactInternals;
			var r = jd(), i = go(r);
			i.tag = 1, i.payload = t, n != null && (i.callback = n), t = _o(e, i, r), t !== null && (Pd(t, e, r), vo(t, e, r));
		},
		enqueueForceUpdate: function(e, t) {
			e = e._reactInternals;
			var n = jd(), r = go(n);
			r.tag = 2, t != null && (r.callback = t), t = _o(e, r, n), t !== null && (Pd(t, e, n), vo(t, e, n));
		}
	};
	function bc(e, t, n, r, i, a, o) {
		return e = e.stateNode, typeof e.shouldComponentUpdate == "function" ? e.shouldComponentUpdate(r, a, o) : t.prototype && t.prototype.isPureReactComponent ? !Hr(n, r) || !Hr(i, a) : !0;
	}
	function xc(e, t, n, r) {
		e = t.state, typeof t.componentWillReceiveProps == "function" && t.componentWillReceiveProps(n, r), typeof t.UNSAFE_componentWillReceiveProps == "function" && t.UNSAFE_componentWillReceiveProps(n, r), t.state !== e && yc.enqueueReplaceState(t, t.state, null);
	}
	function Sc(e, t) {
		var n = t;
		if ("ref" in t) for (var r in n = {}, t) r !== "ref" && (n[r] = t[r]);
		if (e = e.defaultProps) for (var i in n === t && (n = w({}, n)), e) n[i] === void 0 && (n[i] = e[i]);
		return n;
	}
	function Cc(e) {
		bi(e);
	}
	function wc(e) {
		console.error(e);
	}
	function Tc(e) {
		bi(e);
	}
	function Ec(e, t) {
		try {
			(0, e.onUncaughtError)(t.value, { componentStack: t.stack });
		} catch (e) {
			setTimeout(function() {
				throw e;
			});
		}
	}
	function Dc(e, t, n) {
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
	function Oc(e, t, n) {
		return n = go(n), n.tag = 3, n.payload = { element: null }, n.callback = function() {
			Ec(e, t);
		}, n;
	}
	function kc(e) {
		return e = go(e), e.tag = 3, e;
	}
	function Ac(e, t, n, r) {
		var i = n.type.getDerivedStateFromError;
		if (typeof i == "function") {
			var a = r.value;
			e.payload = function() {
				return i(a);
			}, e.callback = function() {
				Dc(t, n, r);
			};
		}
		var o = n.stateNode;
		o !== null && typeof o.componentDidCatch == "function" && (e.callback = function() {
			Dc(t, n, r), typeof i != "function" && (vd === null ? vd = /* @__PURE__ */ new Set([this]) : vd.add(this));
			var e = r.stack;
			this.componentDidCatch(r.value, { componentStack: e === null ? "" : e });
		});
	}
	function jc(e, t, n, r, a) {
		if (n.flags |= 32768, typeof r == "object" && r && typeof r.then == "function") {
			if (t = n.alternate, t !== null && xa(t, n, a, !0), n = Ao.current, n !== null) {
				switch (n.tag) {
					case 31:
					case 13:
					case 19: return jo === null ? Kd() : n.alternate === null && ad === 0 && (ad = 3), n.flags &= -257, n.flags |= 65536, n.lanes = a, r === Za ? n.flags |= 16384 : (t = n.updateQueue, t === null ? n.updateQueue = /* @__PURE__ */ new Set([r]) : t.add(r), mf(e, r, a)), !1;
					case 22: return n.flags |= 65536, r === Za ? n.flags |= 16384 : (t = n.updateQueue, t === null ? (t = {
						transitions: null,
						markerInstances: null,
						retryQueue: /* @__PURE__ */ new Set([r])
					}, n.updateQueue = t) : (n = t.retryQueue, n === null ? t.retryQueue = /* @__PURE__ */ new Set([r]) : n.add(r)), mf(e, r, a)), !1;
				}
				throw Error(i(435, n.tag));
			}
			return mf(e, r, a), Kd(), !1;
		}
		if (V) return t = Ao.current, t === null ? (r !== oa && (t = Error(i(423), { cause: r }), pa(Hi(t, n))), e = e.current.alternate, e.flags |= 65536, a &= -a, e.lanes |= a, r = Hi(r, n), a = Oc(e.stateNode, r, a), yo(e, a), ad !== 4 && (ad = 2)) : (!(t.flags & 65536) && (t.flags |= 256), t.flags |= 65536, t.lanes = a, r !== oa && (e = Error(i(422), { cause: r }), pa(Hi(e, n)))), !1;
		var o = Error(i(520), { cause: r });
		if (o = Hi(o, n), dd === null ? dd = [o] : dd.push(o), ad !== 4 && (ad = 2), t === null) return !0;
		r = Hi(r, n), n = t;
		do {
			switch (n.tag) {
				case 3: return n.flags |= 65536, e = a & -a, n.lanes |= e, e = Oc(n.stateNode, r, e), yo(n, e), !1;
				case 1:
					if (t = n.type, o = n.stateNode, !(n.flags & 128) && (typeof t.getDerivedStateFromError == "function" || o !== null && typeof o.componentDidCatch == "function" && (vd === null || !vd.has(o)))) return n.flags |= 65536, a &= -a, n.lanes |= a, a = kc(a), Ac(a, e, n, r), yo(n, a), !1;
					break;
				case 22: if (n.memoizedState !== null) return n.flags |= 65536, !1;
			}
			n = n.return;
		} while (n !== null);
		return !1;
	}
	var Mc = Error(i(461)), Nc = !1;
	function Pc(e, t, n, r) {
		t.child = e === null ? fo(t, null, n, r) : uo(t, e.child, n, r);
	}
	function Fc(e, t, n, r, i) {
		n = n.render;
		var a = t.ref;
		if ("ref" in r) {
			var o = {};
			for (var s in r) s !== "ref" && (o[s] = r[s]);
		} else o = r;
		return Ca(t), r = Qo(e, t, n, o, a, i), s = ns(), e !== null && !Nc ? (rs(e, t, i), ll(e, t, i)) : (V && s && ea(t), t.flags |= 1, Pc(e, t, r, i), t.child);
	}
	function Ic(e, t, n, r, i) {
		if (e === null) {
			var a = n.type;
			return typeof a == "function" && !Ni(a) && a.defaultProps === void 0 && n.compare === null ? (t.tag = 15, t.type = a, Lc(e, t, a, r, i)) : (e = Ii(n.type, null, r, t, t.mode, i), e.ref = t.ref, e.return = t, t.child = e);
		}
		if (a = e.child, !ul(e, i)) {
			var o = a.memoizedProps;
			if (n = n.compare, n = n === null ? Hr : n, n(o, r) && e.ref === t.ref) return ll(e, t, i);
		}
		return t.flags |= 1, e = Pi(a, r), e.ref = t.ref, e.return = t, t.child = e;
	}
	function Lc(e, t, n, r, i) {
		if (e !== null) {
			var a = e.memoizedProps;
			if (Hr(a, r) && e.ref === t.ref) {
				if (Nc = !1, t.pendingProps = r = a, ul(e, i)) e.flags & 131072 && (Nc = !0);
				else return t.lanes = e.lanes, ll(e, t, i);
			}
		}
		return Gc(e, t, n, r, i);
	}
	function Rc(e, t, n, r) {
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
				return Bc(e, t, a, n, r);
			}
			if (n & 536870912) t.memoizedState = {
				baseLanes: 0,
				cachePool: null
			}, e !== null && Ka(t, a === null ? null : a.cachePool), a === null ? Oo() : Do(t, a), Po(t);
			else return r = t.lanes = 536870912, Bc(e, t, a === null ? n : a.baseLanes | n, n, r);
		} else a === null ? (e !== null && Ka(t, null), Oo(), Fo()) : (Ka(t, a.cachePool), Do(t, a), Fo(), t.memoizedState = null);
		return Pc(e, t, i, n), t.child;
	}
	function zc(e, t) {
		return e !== null && e.tag === 22 || t.stateNode !== null || (t.stateNode = {
			_visibility: 1,
			_pendingMarkers: null,
			_retryCache: null,
			_transitions: null
		}), t.sibling;
	}
	function Bc(e, t, n, r, i) {
		var a = Ga();
		return a = a === null ? null : {
			parent: Aa._currentValue,
			pool: a
		}, t.memoizedState = {
			baseLanes: n,
			cachePool: a
		}, e !== null && Ka(t, null), Oo(), Po(t), e !== null && xa(e, t, r, !0), t.childLanes = i, null;
	}
	function Vc(e, t) {
		return t = el({
			mode: t.mode,
			children: t.children
		}, e.mode), t.ref = e.ref, e.child = t, t.return = e, t;
	}
	function Hc(e, t, n) {
		return uo(t, e.child, null, n), e = Vc(t, t.pendingProps), e.flags |= 2, Io(t), t.memoizedState = null, e;
	}
	function Uc(e, t, n) {
		var r = t.pendingProps, a = !!(t.flags & 128);
		if (t.flags &= -129, e === null) {
			if (V) {
				if (r.mode === "hidden") return e = Vc(t, r), t.lanes = 536870912, e.memoizedState = {
					baseLanes: 0,
					cachePool: null
				}, zc(null, e);
				if (No(t), (e = B) ? (e = am(e, aa), e = e !== null && e.data === "&" ? e : null, e !== null && (t.memoizedState = {
					dehydrated: e,
					treeContext: Yi === null ? null : {
						id: Xi,
						overflow: Zi
					},
					retryLane: 536870912,
					hydrationErrors: null
				}, n = zi(e), n.return = t, t.child = n, ra = t, B = null)) : e = null, e === null) throw sa(t);
				return t.lanes = 536870912, null;
			}
			return Vc(t, r);
		}
		var o = e.memoizedState;
		if (o !== null) {
			var s = o.dehydrated;
			if (No(t), a) {
				if (t.flags & 256) t.flags &= -257, t = Hc(e, t, n);
				else if (t.memoizedState !== null) t.child = e.child, t.flags |= 128, t = null;
				else throw Error(i(558));
			} else if (Nc || xa(e, t, n, !1), a = (n & e.childLanes) !== 0, Nc || a) {
				if (To.current === null) {
					if (r = q, r !== null && (s = St(r, n), s !== 0 && s !== o.retryLane)) throw o.retryLane = s, Di(e, s), Pd(r, e, s), Mc;
					Kd();
				}
				t = Hc(e, t, n);
			} else e = o.treeContext, B = lm(s.nextSibling), ra = t, V = !0, ia = null, aa = !1, e !== null && na(t, e), t = Vc(t, r), t.flags |= 0x8001000;
			return t;
		}
		return e = Pi(e.child, {
			mode: r.mode,
			children: r.children
		}), e.ref = t.ref, t.child = e, e.return = t, e;
	}
	function Wc(e, t) {
		var n = t.ref;
		if (n === null) e !== null && e.ref !== null && (t.flags |= 4194816);
		else {
			if (typeof n != "function" && typeof n != "object") throw Error(i(284));
			(e === null || e.ref !== n) && (t.flags |= 4194816);
		}
	}
	function Gc(e, t, n, r, i) {
		return Ca(t), n = Qo(e, t, n, r, void 0, i), r = ns(), e !== null && !Nc ? (rs(e, t, i), ll(e, t, i)) : (V && r && ea(t), t.flags |= 1, Pc(e, t, n, i), t.child);
	}
	function Kc(e, t, n, r, i, a) {
		return Ca(t), t.updateQueue = null, n = es(t, r, n, i), $o(e), r = ns(), e !== null && !Nc ? (rs(e, t, a), ll(e, t, a)) : (V && r && ea(t), t.flags |= 1, Pc(e, t, n, a), t.child);
	}
	function qc(e, t, n, r, i) {
		if (Ca(t), t.stateNode === null) {
			var a = Ai, o = n.contextType;
			typeof o == "object" && o && (a = wa(o)), a = new n(r, a), t.memoizedState = a.state !== null && a.state !== void 0 ? a.state : null, a.updater = yc, t.stateNode = a, a._reactInternals = t, a = t.stateNode, a.props = r, a.state = t.memoizedState, a.refs = {}, mo(t), o = n.contextType, a.context = typeof o == "object" && o ? wa(o) : Ai, a.state = t.memoizedState, o = n.getDerivedStateFromProps, typeof o == "function" && (vc(t, n, o, r), a.state = t.memoizedState), typeof n.getDerivedStateFromProps == "function" || typeof a.getSnapshotBeforeUpdate == "function" || typeof a.UNSAFE_componentWillMount != "function" && typeof a.componentWillMount != "function" || (o = a.state, typeof a.componentWillMount == "function" && a.componentWillMount(), typeof a.UNSAFE_componentWillMount == "function" && a.UNSAFE_componentWillMount(), o !== a.state && yc.enqueueReplaceState(a, a.state, null), So(t, r, a, i), xo(), a.state = t.memoizedState), typeof a.componentDidMount == "function" && (t.flags |= 4194308), r = !0;
		} else if (e === null) {
			a = t.stateNode;
			var s = t.memoizedProps, c = Sc(n, s);
			a.props = c;
			var l = a.context, u = n.contextType;
			o = Ai, typeof u == "object" && u && (o = wa(u));
			var d = n.getDerivedStateFromProps;
			u = typeof d == "function" || typeof a.getSnapshotBeforeUpdate == "function", s = t.pendingProps !== s, u || typeof a.UNSAFE_componentWillReceiveProps != "function" && typeof a.componentWillReceiveProps != "function" || (s || l !== o) && xc(t, a, r, o), po = !1;
			var f = t.memoizedState;
			a.state = f, So(t, r, a, i), xo(), l = t.memoizedState, s || f !== l || po ? (typeof d == "function" && (vc(t, n, d, r), l = t.memoizedState), (c = po || bc(t, n, c, r, f, l, o)) ? (u || typeof a.UNSAFE_componentWillMount != "function" && typeof a.componentWillMount != "function" || (typeof a.componentWillMount == "function" && a.componentWillMount(), typeof a.UNSAFE_componentWillMount == "function" && a.UNSAFE_componentWillMount()), typeof a.componentDidMount == "function" && (t.flags |= 4194308)) : (typeof a.componentDidMount == "function" && (t.flags |= 4194308), t.memoizedProps = r, t.memoizedState = l), a.props = r, a.state = l, a.context = o, r = c) : (typeof a.componentDidMount == "function" && (t.flags |= 4194308), r = !1);
		} else {
			a = t.stateNode, ho(e, t), o = t.memoizedProps, u = Sc(n, o), a.props = u, d = t.pendingProps, f = a.context, l = n.contextType, c = Ai, typeof l == "object" && l && (c = wa(l)), s = n.getDerivedStateFromProps, (l = typeof s == "function" || typeof a.getSnapshotBeforeUpdate == "function") || typeof a.UNSAFE_componentWillReceiveProps != "function" && typeof a.componentWillReceiveProps != "function" || (o !== d || f !== c) && xc(t, a, r, c), po = !1, f = t.memoizedState, a.state = f, So(t, r, a, i), xo();
			var p = t.memoizedState;
			o !== d || f !== p || po || e !== null && e.dependencies !== null && Sa(e.dependencies) ? (typeof s == "function" && (vc(t, n, s, r), p = t.memoizedState), (u = po || bc(t, n, u, r, f, p, c) || e !== null && e.dependencies !== null && Sa(e.dependencies)) ? (l || typeof a.UNSAFE_componentWillUpdate != "function" && typeof a.componentWillUpdate != "function" || (typeof a.componentWillUpdate == "function" && a.componentWillUpdate(r, p, c), typeof a.UNSAFE_componentWillUpdate == "function" && a.UNSAFE_componentWillUpdate(r, p, c)), typeof a.componentDidUpdate == "function" && (t.flags |= 4), typeof a.getSnapshotBeforeUpdate == "function" && (t.flags |= 1024)) : (typeof a.componentDidUpdate != "function" || o === e.memoizedProps && f === e.memoizedState || (t.flags |= 4), typeof a.getSnapshotBeforeUpdate != "function" || o === e.memoizedProps && f === e.memoizedState || (t.flags |= 1024), t.memoizedProps = r, t.memoizedState = p), a.props = r, a.state = p, a.context = c, r = u) : (typeof a.componentDidUpdate != "function" || o === e.memoizedProps && f === e.memoizedState || (t.flags |= 4), typeof a.getSnapshotBeforeUpdate != "function" || o === e.memoizedProps && f === e.memoizedState || (t.flags |= 1024), r = !1);
		}
		return a = r, Wc(e, t), r = !!(t.flags & 128), a || r ? (a = t.stateNode, n = r && typeof n.getDerivedStateFromError != "function" ? null : a.render(), t.flags |= 1, e !== null && r ? (t.child = uo(t, e.child, null, i), t.child = uo(t, null, n, i)) : Pc(e, t, n, i), t.memoizedState = a.state, e = t.child) : e = ll(e, t, i), e;
	}
	function Jc(e, t, n, r) {
		return da(), t.flags |= 256, Pc(e, t, n, r), t.child;
	}
	var Yc = {
		dehydrated: null,
		treeContext: null,
		retryLane: 0,
		hydrationErrors: null
	};
	function Xc(e) {
		return {
			baseLanes: e,
			cachePool: qa()
		};
	}
	function Zc(e, t, n) {
		return e = e === null ? 0 : e.childLanes & ~n, t && (e |= ld), e;
	}
	function Qc(e, t, n) {
		var r = t.pendingProps, i = !1, a = !!(t.flags & 128), o;
		if ((o = a) || (o = e !== null && e.memoizedState === null ? !1 : !!(Lo.current & 2)), o && (i = !0, t.flags &= -129), o = !!(t.flags & 32), t.flags &= -33, e === null) {
			if (V) {
				if (i ? Mo(t) : Fo(), (e = B) ? (e = am(e, aa), e = e !== null && e.data !== "&" ? e : null, e !== null && (t.memoizedState = {
					dehydrated: e,
					treeContext: Yi === null ? null : {
						id: Xi,
						overflow: Zi
					},
					retryLane: 536870912,
					hydrationErrors: null
				}, n = zi(e), n.return = t, t.child = n, ra = t, B = null)) : e = null, e === null) throw sa(t);
				return t.lanes = sm(e) ? 32 : 536870912, null;
			}
			return a = r.children, r = r.fallback, i ? (Fo(), i = t.mode, a = el({
				mode: "hidden",
				children: a
			}, i), r = Li(r, i, n, null), a.return = t, r.return = t, a.sibling = r, t.child = a, r = t.child, r.memoizedState = Xc(n), r.childLanes = Zc(e, o, n), t.memoizedState = Yc, zc(null, r)) : (Mo(t), $c(t, a));
		}
		var s = e.memoizedState;
		if (s !== null) {
			var c = s.dehydrated;
			if (c !== null) return nl(e, t, a, o, r, c, s, n);
		}
		return i ? (Fo(), i = r.fallback, a = t.mode, s = e.child, c = s.sibling, r = Pi(s, {
			mode: "hidden",
			children: r.children
		}), r.subtreeFlags = s.subtreeFlags & 0x47f00000, c === null ? (i = Li(i, a, n, null), i.flags |= 2) : i = Pi(c, i), i.return = t, r.return = t, r.sibling = i, t.child = r, zc(null, r), r = t.child, i = e.child.memoizedState, i === null ? i = Xc(n) : (a = i.cachePool, a === null ? a = qa() : (s = Aa._currentValue, a = a.parent === s ? a : {
			parent: s,
			pool: s
		}), i = {
			baseLanes: i.baseLanes | n,
			cachePool: a
		}), r.memoizedState = i, r.childLanes = Zc(e, o, n), t.memoizedState = Yc, zc(e.child, r)) : (Mo(t), n = e.child, e = n.sibling, n = Pi(n, {
			mode: "visible",
			children: r.children
		}), n.return = t, n.sibling = null, e !== null && (o = t.deletions, o === null ? (t.deletions = [e], t.flags |= 16) : o.push(e)), t.child = n, t.memoizedState = null, n);
	}
	function $c(e, t) {
		return t = el({
			mode: "visible",
			children: t
		}, e.mode), t.return = e, e.child = t;
	}
	function el(e, t) {
		return e = Mi(22, e, null, t), e.lanes = 0, e;
	}
	function tl(e, t, n) {
		return uo(t, e.child, null, n), e = $c(t, t.pendingProps.children), e.flags |= 2, t.memoizedState = null, e;
	}
	function nl(e, t, n, r, a, o, s, c) {
		if (n) return t.flags & 256 ? (Mo(t), t.flags &= -257, tl(e, t, c)) : t.memoizedState === null ? (Fo(), o = a.fallback, s = t.mode, a = el({
			mode: "visible",
			children: a.children
		}, s), o = Li(o, s, c, null), o.flags |= 2, a.return = t, o.return = t, a.sibling = o, t.child = a, uo(t, e.child, null, c), a = t.child, a.memoizedState = Xc(c), a.childLanes = Zc(e, r, c), t.memoizedState = Yc, zc(null, a)) : (Fo(), t.child = e.child, t.flags |= 128, null);
		if (Mo(t), sm(o)) {
			if (r = o.nextSibling && o.nextSibling.dataset) var l = r.dgst;
			return r = l, r !== "" && (a = Error(i(419)), a.stack = "", a.digest = r, pa({
				value: a,
				source: null,
				stack: null
			})), tl(e, t, c);
		}
		if (Nc || xa(e, t, c, !1), r = (c & e.childLanes) !== 0, Nc || r) {
			if (To.current !== null) return tl(e, t, c);
			if (r = q, r !== null && (a = St(r, c), a !== 0 && a !== s.retryLane)) throw s.retryLane = a, Di(e, a), Pd(r, e, a), Mc;
			return om(o) || Kd(), tl(e, t, c);
		}
		return om(o) ? (t.flags |= 192, t.child = e.child, null) : (e = s.treeContext, B = lm(o.nextSibling), ra = t, V = !0, ia = null, aa = !1, e !== null && na(t, e), t = $c(t, a.children), t.flags |= 0x8001000, t);
	}
	function rl(e, t, n) {
		e.lanes |= t;
		var r = e.alternate;
		r !== null && (r.lanes |= t), ya(e.return, t, n);
	}
	function il(e) {
		for (var t = null; e !== null;) {
			var n = e.alternate;
			n !== null && Bo(n) === null && (t = e), e = e.sibling;
		}
		return t;
	}
	function al(e, t, n, r, i, a) {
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
	function ol(e) {
		var t = e.child;
		for (e.child = null; t !== null;) {
			var n = t.sibling;
			t.sibling = e.child, e.child = t, t = n;
		}
	}
	function sl(e, t, n) {
		var r = t.pendingProps, i = r.revealOrder, a = r.tail;
		r = r.children;
		var o = Lo.current;
		if (t.flags & 128) return Ro(t, o), null;
		var s = !!(o & 2);
		if (s ? (o = o & 1 | 2, t.flags |= 128) : o &= 1, Ro(t, o), i === "backwards" && e !== null ? (ol(e), Pc(e, t, r, n), ol(e)) : Pc(e, t, r, n), r = V ? Ki : 0, !s && e !== null && e.flags & 128) e: for (e = t.child; e !== null;) {
			if (e.tag === 13) e.memoizedState !== null && rl(e, n, t);
			else if (e.tag === 19) rl(e, n, t);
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
				n = il(t.child), n === null ? (i = t.child, t.child = null) : (i = n.sibling, n.sibling = null, ol(t)), al(t, !0, i, null, a, r);
				break;
			case "unstable_legacy-backwards":
				for (n = null, i = t.child, t.child = null; i !== null;) {
					if (e = i.alternate, e !== null && Bo(e) === null) {
						t.child = i;
						break;
					}
					e = i.sibling, i.sibling = n, n = i, i = e;
				}
				al(t, !0, n, null, a, r);
				break;
			case "together":
				al(t, !1, null, null, void 0, r);
				break;
			case "independent":
				t.memoizedState = null;
				break;
			default: n = il(t.child), n === null ? (i = t.child, t.child = null) : (i = n.sibling, n.sibling = null), al(t, !1, i, n, a, r);
		}
		return t.child;
	}
	function cl(e, t, n) {
		var r = t.pendingProps;
		return _a(t, t.type, r.value), Pc(e, t, r.children, n), t.child;
	}
	function ll(e, t, n) {
		if (e !== null && (t.dependencies = e.dependencies), od |= t.lanes, (n & t.childLanes) === 0) {
			if (e !== null) {
				if (xa(e, t, n, !1), (n & t.childLanes) === 0) return null;
			} else return null;
		}
		if (e !== null && t.child !== e.child) throw Error(i(153));
		if (t.child !== null) {
			for (e = t.child, n = Pi(e, e.pendingProps), t.child = n, n.return = t; e.sibling !== null;) e = e.sibling, n = n.sibling = Pi(e, e.pendingProps), n.return = t;
			n.sibling = null;
		}
		return t.child;
	}
	function ul(e, t) {
		return (e.lanes & t) !== 0 || (e = e.dependencies, !!(e !== null && Sa(e)));
	}
	function dl(e, t, n) {
		switch (t.tag) {
			case 3:
				Ne(t, t.stateNode.containerInfo), _a(t, Aa, e.memoizedState.cache), da();
				break;
			case 27:
			case 5:
				Fe(t);
				break;
			case 4:
				Ne(t, t.stateNode.containerInfo);
				break;
			case 10:
				_a(t, t.type, t.memoizedProps.value);
				break;
			case 31:
				if (t.memoizedState !== null) return t.flags |= 128, No(t), null;
				break;
			case 13:
				var r = t.memoizedState;
				if (r !== null) {
					if (r.dehydrated !== null) return Mo(t), t.flags |= 128, null;
					r = xa(e, t, n, !1);
					var i = t.child.childLanes;
					return r || (n & i) !== 0 ? Qc(e, t, n) : (Mo(t), e = ll(e, t, n), e === null ? null : e.sibling);
				}
				Mo(t);
				break;
			case 19:
				if (t.flags & 128) return sl(e, t, n);
				if (i = !!(e.flags & 128), r = (n & t.childLanes) !== 0, r ||= (xa(e, t, n, !1), (n & t.childLanes) !== 0), i) {
					if (r) return sl(e, t, n);
					t.flags |= 128;
				}
				if (i = t.memoizedState, i !== null && (i.rendering = null, i.tail = null, i.lastEffect = null), Ro(t, Lo.current), r) break;
				return null;
			case 22: return t.lanes = 0, Rc(e, t, n, t.pendingProps);
			case 24: _a(t, Aa, e.memoizedState.cache);
		}
		return ll(e, t, n);
	}
	function fl(e, t, n) {
		if (e !== null) {
			if (e.memoizedProps !== t.pendingProps) Nc = !0;
			else {
				if (!ul(e, n) && !(t.flags & 128)) return Nc = !1, dl(e, t, n);
				Nc = !!(e.flags & 131072);
			}
		} else Nc = !1, V && t.flags & 1048576 && $i(t, Ki, t.index);
		switch (t.lanes = 0, t.tag) {
			case 16:
				e: {
					var r = t.pendingProps;
					if (e = eo(t.elementType), t.type = e, typeof e == "function") Ni(e) ? (r = Sc(e, r), t.tag = 1, t = qc(null, t, e, r, n)) : (t.tag = 0, t = Gc(null, t, e, r, n));
					else {
						if (e != null) {
							var a = e.$$typeof;
							if (a === ue) {
								t.tag = 11, t = Fc(null, t, e, r, n);
								break e;
							}
							if (a === pe) {
								t.tag = 14, t = Ic(null, t, e, r, n);
								break e;
							}
							if (a === le) {
								t.tag = 10, t.type = e, t = cl(null, t, n);
								break e;
							}
						}
						throw t = Ce(e) || e, Error(i(306, t, ""));
					}
				}
				return t;
			case 0: return Gc(e, t, t.type, t.pendingProps, n);
			case 1: return r = t.type, a = Sc(r, t.pendingProps), qc(e, t, r, a, n);
			case 3:
				e: {
					if (Ne(t, t.stateNode.containerInfo), e === null) throw Error(i(387));
					r = t.pendingProps;
					var o = t.memoizedState;
					a = o.element, ho(e, t), So(t, r, null, n);
					var s = t.memoizedState;
					if (r = s.cache, _a(t, Aa, r), r !== o.cache && ba(t, [Aa], n, !0), xo(), r = s.element, o.isDehydrated) {
						if (o = {
							element: r,
							isDehydrated: !1,
							cache: s.cache
						}, t.updateQueue.baseState = o, t.memoizedState = o, t.flags & 256) {
							t = Jc(e, t, r, n);
							break e;
						}
						if (r !== a) {
							a = Hi(Error(i(424)), t), pa(a), t = Jc(e, t, r, n);
							break e;
						}
						for (e = t.stateNode.containerInfo, e = e.nodeType === 9 ? e.body : e.nodeName === "HTML" ? e.ownerDocument.body : e, B = lm(e.firstChild), ra = t, V = !0, ia = null, aa = !0, n = fo(t, null, r, n), t.child = n; n;) n.flags = n.flags & -3 | 0x8001000, n = n.sibling;
					} else {
						if (da(), r === a) {
							t = ll(e, t, n);
							break e;
						}
						Pc(e, t, r, n);
					}
					t = t.child;
				}
				return t;
			case 26: return Wc(e, t), e === null ? (n = Nm(t.type, null, t.pendingProps, null)) ? t.memoizedState = n : V || (t.stateNode = fp(t.type, t.pendingProps, je.current, t)) : t.memoizedState = Nm(t.type, e.memoizedProps, t.pendingProps, e.memoizedState), null;
			case 27: return Fe(t), e === null && V && (r = t.stateNode = hm(t.type, t.pendingProps, je.current), ra = t, aa = !0, a = B, Sp(t.type) ? (um = a, B = lm(r.firstChild)) : B = a), Pc(e, t, t.pendingProps.children, n), Wc(e, t), e === null && (t.flags |= 4194304), t.child;
			case 5: return e === null && V && ((a = r = B) && (r = rm(r, t.type, t.pendingProps, aa), r === null ? a = !1 : (t.stateNode = r, ra = t, B = lm(r.firstChild), aa = !1, a = !0)), a || sa(t)), Fe(t), a = t.type, o = t.pendingProps, s = e === null ? null : e.memoizedProps, r = o.children, pp(a, o) ? r = null : s !== null && pp(a, s) && (t.flags |= 32), t.memoizedState !== null && (a = Qo(e, t, ts, null, null, n), sh._currentValue = a), Wc(e, t), Pc(e, t, r, n), t.child;
			case 6: return e === null && V && ((e = n = B) && (n = im(n, t.pendingProps, aa), n === null ? e = !1 : (t.stateNode = n, ra = t, B = null, e = !0)), e || sa(t)), null;
			case 13: return Qc(e, t, n);
			case 4: return Ne(t, t.stateNode.containerInfo), r = t.pendingProps, e === null ? t.child = uo(t, null, r, n) : Pc(e, t, r, n), t.child;
			case 11: return Fc(e, t, t.type, t.pendingProps, n);
			case 7: return r = t.pendingProps, Wc(e, t), Pc(e, t, r, n), t.child;
			case 8:
			case 12: return Pc(e, t, t.pendingProps.children, n), t.child;
			case 10: return cl(e, t, n);
			case 9: return a = t.type._context, r = t.pendingProps.children, Ca(t), a = wa(a), r = r(a), t.flags |= 1, Pc(e, t, r, n), t.child;
			case 14: return Ic(e, t, t.type, t.pendingProps, n);
			case 15: return Lc(e, t, t.type, t.pendingProps, n);
			case 19: return sl(e, t, n);
			case 31: return Uc(e, t, n);
			case 22: return Rc(e, t, n, t.pendingProps);
			case 24: return Ca(t), r = wa(Aa), e === null ? (a = Ga(), a === null && (a = q, o = ja(), a.pooledCache = o, o.refCount++, o !== null && (a.pooledCacheLanes |= n), a = o), t.memoizedState = {
				parent: r,
				cache: a
			}, mo(t), _a(t, Aa, a)) : ((e.lanes & n) !== 0 && (ho(e, t), So(t, null, null, n), xo()), a = e.memoizedState, o = t.memoizedState, a.parent === r ? (r = o.cache, _a(t, Aa, r), r !== a.cache && ba(t, [Aa], n, !0)) : (a = {
				parent: r,
				cache: r
			}, t.memoizedState = a, t.lanes === 0 && (t.memoizedState = t.updateQueue.baseState = a), _a(t, Aa, r))), Pc(e, t, t.pendingProps.children, n), t.child;
			case 30: return t.stateNode === null && (t.stateNode = {
				autoName: null,
				paired: null,
				clones: null,
				ref: null
			}), r = t.pendingProps, r.name != null && r.name !== "auto" ? t.flags |= e === null ? 18882560 : 18874368 : V && ea(t), e !== null && e.memoizedProps.name !== r.name ? t.flags |= 4194816 : Wc(e, t), Pc(e, t, r.children, n), t.child;
			case 29: throw t.pendingProps;
		}
		throw Error(i(156, t.tag));
	}
	function pl(e) {
		e.flags |= 4;
	}
	function ml(e, t, n, r, i) {
		var a;
		if ((a = !!(e.mode & 32)) && (a = n === null ? Jm(t, r) : Jm(t, r) && (r.src !== n.src || r.srcSet !== n.srcSet)), a) {
			if (e.flags |= 16777216, (i & 335544128) === i) {
				if (e.stateNode.complete) e.flags |= 8192;
				else if (Ud()) e.flags |= 8192;
				else throw to = Za, Ya;
			}
		} else e.flags &= -16777217;
	}
	function hl(e, t) {
		if (t.type !== "stylesheet" || t.state.loading & 4) e.flags &= -16777217;
		else if (e.flags |= 16777216, !Ym(t)) {
			if (Ud()) e.flags |= 8192;
			else throw to = Za, Ya;
		}
	}
	function gl(e, t) {
		t !== null && (e.flags |= 4), e.flags & 16384 && (t = e.tag === 22 ? 536870912 : gt(), e.lanes |= t, ud |= t);
	}
	function _l(e, t) {
		if (!V) switch (e.tailMode) {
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
	function W(e) {
		var t = e.alternate !== null && e.alternate.child === e.child, n = 0, r = 0;
		if (t) for (var i = e.child; i !== null;) n |= i.lanes | i.childLanes, r |= i.subtreeFlags & 0x47f00000, r |= i.flags & 0x47f00000, i.return = e, i = i.sibling;
		else for (i = e.child; i !== null;) n |= i.lanes | i.childLanes, r |= i.subtreeFlags, r |= i.flags, i.return = e, i = i.sibling;
		return e.subtreeFlags |= r, e.childLanes = n, t;
	}
	function vl(e, t, n) {
		var r = t.pendingProps;
		switch (ta(t), t.tag) {
			case 16:
			case 15:
			case 0:
			case 11:
			case 7:
			case 8:
			case 12:
			case 9:
			case 14:
			case 1: return W(t), null;
			case 3: return n = t.stateNode, r = null, e !== null && (r = e.memoizedState.cache), t.memoizedState.cache !== r && (t.flags |= 2048), va(Aa), Pe(), n.pendingContext && (n.context = n.pendingContext, n.pendingContext = null), (e === null || e.child === null) && (ua(t) ? pl(t) : e === null || e.memoizedState.isDehydrated && !(t.flags & 256) || (t.flags |= 1024, fa())), W(t), null;
			case 26:
				var a = t.type, o = t.memoizedState;
				return e === null ? (pl(t), o === null ? (W(t), ml(t, a, null, r, n)) : (W(t), hl(t, o))) : o ? o === e.memoizedState ? (W(t), t.flags &= -16777217) : (pl(t), W(t), hl(t, o)) : (e = e.memoizedProps, e !== r && pl(t), W(t), ml(t, a, e, r, n)), null;
			case 27:
				if (A(t), n = je.current, a = t.type, e !== null && t.stateNode != null) e.memoizedProps !== r && pl(t);
				else {
					if (!r) {
						if (t.stateNode === null) throw Error(i(166));
						return W(t), t.subtreeFlags &= -33554433, null;
					}
					e = ke.current, ua(t) ? ca(t, e) : (e = hm(a, r, n), t.stateNode = e, pl(t));
				}
				return W(t), t.subtreeFlags &= -33554433, null;
			case 5:
				if (A(t), a = t.type, e !== null && t.stateNode != null) e.memoizedProps !== r && pl(t);
				else {
					if (!r) {
						if (t.stateNode === null) throw Error(i(166));
						return W(t), t.subtreeFlags &= -33554433, null;
					}
					if (o = ke.current, ua(t)) ca(t, o);
					else {
						var s = lp(je.current);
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
						o[Ot] = t, o[kt] = r;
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
						r && pl(t);
					}
				}
				return W(t), t.subtreeFlags &= -33554433, ml(t, t.type, e === null ? null : e.memoizedProps, t.pendingProps, n), null;
			case 6:
				if (e && t.stateNode != null) e.memoizedProps !== r && pl(t);
				else {
					if (typeof r != "string" && t.stateNode === null) throw Error(i(166));
					if (e = je.current, ua(t)) {
						if (e = t.stateNode, n = t.memoizedProps, r = null, a = ra, a !== null) switch (a.tag) {
							case 27:
							case 5: r = a.memoizedProps;
						}
						e[Ot] = t, e = !!(e.nodeValue === n || r !== null && !0 === r.suppressHydrationWarning || ep(e.nodeValue, n)), e || sa(t, !0);
					} else e = lp(e).createTextNode(r), e[Ot] = t, t.stateNode = e;
				}
				return W(t), null;
			case 31:
				if (n = t.memoizedState, e === null || e.memoizedState !== null) {
					if (r = ua(t), n !== null) {
						if (e === null) {
							if (!r) throw Error(i(318));
							if (e = t.memoizedState, e = e === null ? null : e.dehydrated, !e) throw Error(i(557));
							e[Ot] = t;
						} else da(), !(t.flags & 128) && (t.memoizedState = null), t.flags |= 4;
						W(t), e = !1;
					} else n = fa(), e !== null && e.memoizedState !== null && (e.memoizedState.hydrationErrors = n), e = !0;
					if (!e) return t.flags & 256 ? (Io(t), t) : (Io(t), null);
					if (t.flags & 128) throw Error(i(558));
				}
				return W(t), null;
			case 13:
				if (r = t.memoizedState, e === null || e.memoizedState !== null && e.memoizedState.dehydrated !== null) {
					if (a = ua(t), r !== null && r.dehydrated !== null) {
						if (e === null) {
							if (!a) throw Error(i(318));
							if (a = t.memoizedState, a = a === null ? null : a.dehydrated, !a) throw Error(i(317));
							a[Ot] = t;
						} else da(), !(t.flags & 128) && (t.memoizedState = null), t.flags |= 4;
						W(t), a = !1;
					} else a = fa(), e !== null && e.memoizedState !== null && (e.memoizedState.hydrationErrors = a), a = !0;
					if (!a) return t.flags & 256 ? (Io(t), t) : (Io(t), null);
				}
				return Io(t), t.flags & 128 ? (t.lanes = n, t) : (n = r !== null, e = e !== null && e.memoizedState !== null, n && (r = t.child, a = null, r.alternate !== null && r.alternate.memoizedState !== null && r.alternate.memoizedState.cachePool !== null && (a = r.alternate.memoizedState.cachePool.pool), o = null, r.memoizedState !== null && r.memoizedState.cachePool !== null && (o = r.memoizedState.cachePool.pool), o !== a && (r.flags |= 2048)), n !== e && n && (t.child.flags |= 8192), gl(t, t.updateQueue), W(t), null);
			case 4: return Pe(), e === null && Wf(t.stateNode.containerInfo), t.flags |= 67108864, W(t), null;
			case 10: return va(t.type), W(t), null;
			case 19:
				if (zo(t), r = t.memoizedState, r === null) return W(t), null;
				if (a = !!(t.flags & 128), o = r.rendering, o === null) {
					if (a) _l(r, !1);
					else {
						if (ad !== 0 || e !== null && e.flags & 128) for (e = t.child; e !== null;) {
							if (o = Bo(e), o !== null) {
								for (t.flags |= 128, _l(r, !1), e = o.updateQueue, t.updateQueue = e, gl(t, e), t.subtreeFlags = 0, e = n, n = t.child; n !== null;) Fi(n, e), n = n.sibling;
								return Ro(t, Lo.current & 1 | 2), V && Qi(t, r.treeForkCount), t.child;
							}
							e = e.sibling;
						}
						r.tail !== null && Je() > gd && (t.flags |= 128, a = !0, _l(r, !1), t.lanes = 4194304);
					}
				} else {
					if (!a) {
						if (e = Bo(o), e !== null) {
							if (t.flags |= 128, a = !0, e = e.updateQueue, t.updateQueue = e, gl(t, e), _l(r, !0), r.tail === null && r.tailMode !== "collapsed" && r.tailMode !== "visible" && !o.alternate && !V) return W(t), null;
						} else 2 * Je() - r.renderingStartTime > gd && n !== 536870912 && (t.flags |= 128, a = !0, _l(r, !1), t.lanes = 4194304);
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
					return r.rendering = e, r.tail = e.sibling, r.renderingStartTime = Je(), e.sibling = null, o = Lo.current, o = a ? o & 1 | 2 : o & 1, r.tailMode === "visible" || r.tailMode === "collapsed" || !n || V ? Ro(t, o) : (n = o, k(Ao, t), k(Lo, n), jo === null && (jo = t)), V && Qi(t, r.treeForkCount), e;
				}
				return W(t), null;
			case 22:
			case 23: return Io(t), ko(), r = t.memoizedState !== null, e === null ? r && (t.flags |= 8192) : e.memoizedState !== null !== r && (t.flags |= 8192), r ? n & 536870912 && !(t.flags & 128) && (W(t), t.subtreeFlags & 6 && (t.flags |= 8192)) : W(t), n = t.updateQueue, n !== null && gl(t, n.retryQueue), n = null, e !== null && e.memoizedState !== null && e.memoizedState.cachePool !== null && (n = e.memoizedState.cachePool.pool), r = null, t.memoizedState !== null && t.memoizedState.cachePool !== null && (r = t.memoizedState.cachePool.pool), r !== n && (t.flags |= 2048), e !== null && O(Wa), null;
			case 24: return n = null, e !== null && (n = e.memoizedState.cache), t.memoizedState.cache !== n && (t.flags |= 2048), va(Aa), W(t), null;
			case 25: return null;
			case 30: return t.flags |= 33554432, W(t), null;
		}
		throw Error(i(156, t.tag));
	}
	function yl(e, t) {
		switch (ta(t), t.tag) {
			case 1: return e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, t) : null;
			case 3: return va(Aa), Pe(), e = t.flags, e & 65536 && !(e & 128) ? (t.flags = e & -65537 | 128, t) : null;
			case 26:
			case 27:
			case 5: return A(t), null;
			case 31:
				if (t.memoizedState !== null) {
					if (Io(t), t.alternate === null) throw Error(i(340));
					da();
				}
				return e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, t) : null;
			case 13:
				if (Io(t), e = t.memoizedState, e !== null && e.dehydrated !== null) {
					if (t.alternate === null) throw Error(i(340));
					da();
				}
				return e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, t) : null;
			case 19: return zo(t), e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, e = t.memoizedState, e !== null && (e.rendering = null, e.tail = null), t.flags |= 4, t) : null;
			case 4: return Pe(), null;
			case 10: return va(t.type), null;
			case 22:
			case 23: return Io(t), ko(), e !== null && O(Wa), e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, t) : null;
			case 24: return va(Aa), null;
			default: return null;
		}
	}
	function bl(e, t) {
		switch (ta(t), t.tag) {
			case 3:
				va(Aa), Pe();
				break;
			case 26:
			case 27:
			case 5:
				A(t);
				break;
			case 4:
				Pe();
				break;
			case 31:
				t.memoizedState !== null && Io(t);
				break;
			case 13:
				Io(t);
				break;
			case 19:
				zo(t);
				break;
			case 10:
				va(t.type);
				break;
			case 22:
			case 23:
				Io(t), ko(), e !== null && O(Wa);
				break;
			case 24: va(Aa);
		}
	}
	function xl(e, t) {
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
	function Sl(e, t, n) {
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
	function Cl(e) {
		var t = e.updateQueue;
		if (t !== null) {
			var n = e.stateNode;
			try {
				wo(t, n);
			} catch (t) {
				Z(e, e.return, t);
			}
		}
	}
	function wl(e, t, n) {
		n.props = Sc(e.type, e.memoizedProps), n.state = e.memoizedState;
		try {
			n.componentWillUnmount();
		} catch (n) {
			Z(e, t, n);
		}
	}
	function Tl(e, t) {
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
						var i = e.stateNode, a = _i(e.memoizedProps, i);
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
	function El(e, t) {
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
	function Dl(e, t) {
		if ((e.tag === 5 || e.tag === 27 || e.tag === 6) && e.alternate === null && t !== null) for (var n = 0; n < t.length; n++) em(e.stateNode, t[n]);
	}
	function Ol(e) {
		for (var t = e.return; t !== null && (jl(t) && em(e.stateNode, t.stateNode), !Al(t));) t = t.return;
	}
	function kl(e) {
		for (var t = e.return; t !== null && (jl(t) && tm(e.stateNode, t.stateNode), !Al(t));) t = t.return;
	}
	function Al(e) {
		return e.tag === 5 || e.tag === 3 || e.tag === 27;
	}
	function jl(e) {
		return e && e.tag === 7 && e.stateNode !== null;
	}
	function Ml(e) {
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
	function Nl(e, t, n) {
		try {
			var r = e.stateNode;
			ip(r, e.type, n, t), r[kt] = t;
		} catch (t) {
			Z(e, e.return, t);
		}
	}
	function Pl(e) {
		return e.tag === 5 || e.tag === 3 || e.tag === 26 || e.tag === 27 && Sp(e.type) || e.tag === 4;
	}
	function Fl(e) {
		e: for (;;) {
			for (; e.sibling === null;) {
				if (e.return === null || Pl(e.return)) return null;
				e = e.return;
			}
			for (e.sibling.return = e.return, e = e.sibling; e.tag !== 5 && e.tag !== 6 && e.tag !== 18;) {
				if (e.tag === 27 && Sp(e.type) || e.flags & 2 || e.child === null || e.tag === 4) continue e;
				e.child.return = e, e = e.child;
			}
			if (!(e.flags & 2)) return e.stateNode;
		}
	}
	function Il(e, t, n, r) {
		var i = e.tag;
		if (i === 5 || i === 6) i = e.stateNode, t ? (n.nodeType === 9 ? n.body : n.nodeName === "HTML" ? n.ownerDocument.body : n).insertBefore(i, t) : (t = n.nodeType === 9 ? n.body : n.nodeName === "HTML" ? n.ownerDocument.body : n, t.appendChild(i), n = n._reactRootContainer, n != null || t.onclick !== null || (t.onclick = Sn)), Dl(e, r), N = !0;
		else if (i !== 4 && (i === 27 && (Dl(e, r), r = null, Sp(e.type) && (n = e.stateNode, t = null)), e = e.child, e !== null)) for (Il(e, t, n, r), e = e.sibling; e !== null;) Il(e, t, n, r), e = e.sibling;
	}
	function Ll(e, t, n, r) {
		var i = e.tag;
		if (i === 5 || i === 6) i = e.stateNode, t ? n.insertBefore(i, t) : n.appendChild(i), Dl(e, r), N = !0;
		else if (i !== 4 && (i === 27 && (Dl(e, r), r = null, Sp(e.type) && (n = e.stateNode)), e = e.child, e !== null)) for (Ll(e, t, n, r), e = e.sibling; e !== null;) Ll(e, t, n, r), e = e.sibling;
	}
	function Rl(e) {
		var t = e.stateNode, n = e.memoizedProps;
		try {
			for (var r = e.type, i = t.attributes; i.length;) t.removeAttributeNode(i[0]);
			np(t, r, n), t[Ot] = e, t[kt] = n;
		} catch (t) {
			Z(e, e.return, t);
		}
	}
	var zl = !1, Bl = null;
	function Vl(e) {
		(e.tag === 30 || e.subtreeFlags & 33554432) && (zl = !0);
	}
	var Hl = null;
	function Ul() {
		var e = Hl;
		return Hl = null, e;
	}
	var Wl = 0;
	function Gl(e, t, n, r, i) {
		return Wl = 0, Kl(e.child, t, n, r, i);
	}
	function Kl(e, t, n, r, i) {
		for (var a = !1; e !== null;) {
			if (e.tag === 5) {
				var o = e.stateNode;
				if (r !== null) {
					var s = Op(o);
					r.push(s), s.view && (a = !0);
				} else a || Op(o).view && (a = !0);
				zl = !0, Tp(o, Wl === 0 ? t : t + "_" + Wl, n), Wl++;
			} else e.tag === 22 && e.memoizedState !== null || e.tag === 30 && i || Kl(e.child, t, n, r, i) && (a = !0);
			e = e.sibling;
		}
		return a;
	}
	function ql(e, t) {
		for (; e !== null;) e.tag === 5 ? Ep(e.stateNode, e.memoizedProps) : e.tag === 22 && e.memoizedState !== null || e.tag === 30 && t || ql(e.child, t), e = e.sibling;
	}
	function Jl(e) {
		if (e.subtreeFlags & 18874368) for (e = e.child; e !== null;) {
			if ((e.tag !== 22 || e.memoizedState === null) && (Jl(e), e.tag === 30 && e.flags & 18874368 && e.stateNode.paired)) {
				var t = e.memoizedProps;
				if (t.name == null || t.name === "auto") throw Error(i(544));
				var n = t.name;
				t = yi(t.default, t.share), t !== "none" && (Gl(e, n, t, null, !1) || ql(e.child, !1));
			}
			e = e.sibling;
		}
	}
	function Yl(e, t) {
		if (e.tag === 30) {
			var n = e.stateNode, r = e.memoizedProps, i = _i(r, n), a = yi(r.default, n.paired ? r.share : r.enter);
			a === "none" ? Jl(e) : Gl(e, i, a, null, !1) ? (Jl(e), n.paired || t || Nd(e, r.onEnter)) : ql(e.child, !1);
		} else if (e.subtreeFlags & 33554432) for (e = e.child; e !== null;) Yl(e, t), e = e.sibling;
		else Jl(e);
	}
	function Xl(e) {
		if (Bl !== null && Bl.size !== 0) {
			var t = Bl;
			if (e.subtreeFlags & 18874368) for (e = e.child; e !== null;) {
				if (e.tag !== 22 || e.memoizedState === null) {
					if (e.tag === 30 && e.flags & 18874368) {
						var n = e.memoizedProps, r = n.name;
						if (r != null && r !== "auto") {
							var i = t.get(r);
							if (i !== void 0) {
								var a = yi(n.default, n.share);
								if (a !== "none" && (Gl(e, r, a, null, !1) ? (a = e.stateNode, i.paired = a, a.paired = i, Nd(e, n.onShare)) : ql(e.child, !1)), t.delete(r), t.size === 0) break;
							}
						}
					}
					Xl(e);
				}
				e = e.sibling;
			}
		}
	}
	function Zl(e) {
		if (e.tag === 30) {
			var t = e.memoizedProps, n = _i(t, e.stateNode), r = Bl === null ? void 0 : Bl.get(n), i = yi(t.default, r === void 0 ? t.exit : t.share);
			i !== "none" && (Gl(e, n, i, null, !1) ? r === void 0 ? Nd(e, t.onExit) : (i = e.stateNode, r.paired = i, i.paired = r, Bl.delete(n), Nd(e, t.onShare)) : ql(e.child, !1)), Bl !== null && Xl(e);
		} else if (e.subtreeFlags & 33554432) for (e = e.child; e !== null;) Zl(e), e = e.sibling;
		else Bl !== null && Xl(e);
	}
	function Ql(e) {
		for (e = e.child; e !== null;) {
			if (e.tag === 30) {
				var t = e.memoizedProps, n = _i(t, e.stateNode);
				t = yi(t.default, t.update), e.flags &= -5, t !== "none" && Gl(e, n, t, e.memoizedState = [], !1);
			} else e.subtreeFlags & 33554432 && Ql(e);
			e = e.sibling;
		}
	}
	function $l(e) {
		if (e.subtreeFlags & 18874368) for (e = e.child; e !== null;) {
			if (e.tag !== 22 || e.memoizedState === null) {
				if (e.tag === 30 && e.flags & 18874368) {
					var t = e.stateNode;
					t.paired !== null && (t.paired = null, ql(e.child, !1));
				}
				$l(e);
			}
			e = e.sibling;
		}
	}
	function eu(e) {
		if (e.tag === 30) e.stateNode.paired = null, ql(e.child, !1), $l(e);
		else if (e.subtreeFlags & 33554432) for (e = e.child; e !== null;) eu(e), e = e.sibling;
		else $l(e);
	}
	function tu(e) {
		for (e = e.child; e !== null;) e.tag === 30 ? ql(e.child, !1) : e.subtreeFlags & 33554432 && tu(e), e = e.sibling;
	}
	function nu(e, t, n, r, i, a, o) {
		for (var s = !1; t !== null;) {
			if (t.tag === 5) {
				var c = t.stateNode;
				if (a !== null && Wl < a.length) {
					var l = a[Wl], u = Op(c);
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
				e.flags & 4 && Tp(c, Wl === 0 ? n : n + "_" + Wl, i), s && e.flags & 4 || (Hl === null && (Hl = []), Hl.push(c, Wl === 0 ? r : r + "_" + Wl, t.memoizedProps)), Wl++;
			} else (t.tag !== 22 || t.memoizedState === null) && (t.tag === 30 && o ? e.flags |= t.flags & 32 : nu(e, t.child, n, r, i, a, o) && (s = !0));
			t = t.sibling;
		}
		return s;
	}
	function ru(e, t) {
		for (e = e.child; e !== null;) {
			if (e.tag === 30) {
				var n = e.memoizedProps, r = e.stateNode, i = _i(n, r), a = yi(n.default, n.update);
				if (t) {
					r = r.clones;
					var o = r === null ? null : r.map(kp);
				} else o = e.memoizedState, e.memoizedState = null;
				r = e;
				var s = e.child;
				Wl = 0, i = nu(r, s, i, i, a, o, !1), e.flags & 4 && i && (t || Nd(e, n.onUpdate));
			} else e.subtreeFlags & 33554432 && ru(e, t);
			e = e.sibling;
		}
	}
	var iu = !1, G = !1, au = !1, ou = !1, su = typeof WeakSet == "function" ? WeakSet : Set, cu = null, lu = !1, uu = !1, du = !1, fu = !1;
	function pu(e, t, n) {
		if (e = e.containerInfo, sp = gh, e = qr(e), Jr(e)) {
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
		}, gh = !1, n = (n & 335544064) === n, cu = t, t = n ? 9270 : 1024; cu !== null;) {
			if (e = cu, n && (r = e.deletions, r !== null)) for (a = 0; a < r.length; a++) n && Zl(r[a]);
			if (e.alternate === null && e.flags & 2) n && Vl(e), mu(n);
			else {
				if (e.tag === 22) {
					if (r = e.alternate, e.memoizedState !== null) {
						r !== null && r.memoizedState === null && n && Zl(r), mu(n);
						continue;
					}
					if (r !== null && r.memoizedState !== null) {
						n && Vl(e), mu(n);
						continue;
					}
				}
				r = e.child, (e.subtreeFlags & t) !== 0 && r !== null ? (r.return = e, cu = r) : (n && Ql(e), mu(n));
			}
		}
		Bl = null;
	}
	function mu(e) {
		for (; cu !== null;) {
			var t = cu, n = e, r = t.alternate, a = t.flags;
			switch (t.tag) {
				case 0:
				case 11:
				case 15: break;
				case 1:
					if (a & 1024 && r !== null) {
						n = void 0, a = r.memoizedProps, r = r.memoizedState;
						var o = t.stateNode;
						try {
							var s = Sc(t.type, a);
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
					n && r !== null && (n = _i(r.memoizedProps, r.stateNode), a = t.memoizedProps, a = yi(a.default, a.update), a !== "none" && Gl(r, n, a, r.memoizedState = [], !0));
					break;
				default: if (a & 1024) throw Error(i(163));
			}
			if (r = t.sibling, r !== null) {
				r.return = t.return, cu = r;
				break;
			}
			cu = t.return;
		}
	}
	function hu(e, t, n) {
		var r = n.flags;
		switch (n.tag) {
			case 0:
			case 11:
			case 15:
				Fu(e, n), r & 4 && xl(5, n);
				break;
			case 1:
				if (Fu(e, n), r & 4) {
					if (e = n.stateNode, t === null) try {
						e.componentDidMount();
					} catch (e) {
						Z(n, n.return, e);
					}
					else {
						var i = Sc(n.type, t.memoizedProps);
						t = t.memoizedState;
						try {
							e.componentDidUpdate(i, t, e.__reactInternalSnapshotBeforeUpdate);
						} catch (e) {
							Z(n, n.return, e);
						}
					}
				}
				r & 64 && Cl(n), r & 512 && Tl(n, n.return);
				break;
			case 3:
				if (Fu(e, n), r & 64 && (e = n.updateQueue, e !== null)) {
					if (t = null, n.child !== null) switch (n.child.tag) {
						case 27:
						case 5:
						case 1: t = n.child.stateNode;
					}
					try {
						wo(e, t);
					} catch (e) {
						Z(n, n.return, e);
					}
				}
				break;
			case 27: t === null && r & 4 && Rl(n);
			case 26:
			case 5:
				Fu(e, n), t === null && r & 4 && Ml(n), r & 512 && Tl(n, n.return);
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
				if (r = n.memoizedState !== null || iu, !r) {
					var a = t !== null && t.memoizedState !== null || G;
					t = iu, i = G, iu = r, (G = a) && !i ? (r = 2, n.subtreeFlags & 8772 && (r |= 1), Lu(e, n, r)) : Fu(e, n), iu = t, G = i;
				}
				break;
			case 30:
				Fu(e, n), r & 512 && Tl(n, n.return);
				break;
			case 7: r & 512 && Tl(n, n.return);
			default: Fu(e, n);
		}
	}
	function gu(e, t) {
		for (e = e.child; e !== null;) _u(e, t), e = e.sibling;
	}
	function _u(e, t) {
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
				vu(e, t);
				break;
			case 6:
				try {
					e.stateNode.nodeValue = t ? "" : e.memoizedProps, N = !0;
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
				e.memoizedState === null && gu(e, t);
				break;
			default: gu(e, t);
		}
	}
	function vu(e, t) {
		if (e.subtreeFlags & 67108864) for (e = e.child; e !== null;) {
			e: {
				var n = e, r = t;
				switch (n.tag) {
					case 4:
						_u(n, r);
						break e;
					case 22:
						n.memoizedState === null && vu(n, r);
						break e;
					default: vu(n, r);
				}
			}
			e = e.sibling;
		}
	}
	function yu(e) {
		var t = e.alternate;
		t !== null && (e.alternate = null, yu(t)), e.child = null, e.deletions = null, e.sibling = null, e.tag === 5 && (t = e.stateNode, t !== null && Lt(t)), e.stateNode = null, e.return = null, e.dependencies = null, e.memoizedProps = null, e.memoizedState = null, e.pendingProps = null, e.stateNode = null, e.updateQueue = null;
	}
	var bu = null, xu = !1;
	function Su(e, t, n) {
		for (n = n.child; n !== null;) Cu(e, t, n), n = n.sibling;
	}
	function Cu(e, t, n) {
		if (nt && typeof nt.onCommitFiberUnmount == "function") try {
			nt.onCommitFiberUnmount(tt, n);
		} catch {}
		switch (n.tag) {
			case 26:
				G || El(n, t), Su(e, t, n), n.memoizedState ? n.memoizedState.count-- : n.stateNode && !G && (n = n.stateNode, n.parentNode.removeChild(n));
				break;
			case 27:
				G || El(n, t), kl(n);
				var r = bu, i = xu;
				Sp(n.type) && (bu = n.stateNode, xu = !1), Su(e, t, n), gm(n.stateNode, n.type, n.memoizedProps), bu = r, xu = i;
				break;
			case 5: G || El(n, t), kl(n);
			case 6:
				if (n.tag === 6 && kl(n), r = bu, i = xu, bu = null, Su(e, t, n), bu = r, xu = i, bu !== null) {
					if (xu) try {
						(bu.nodeType === 9 ? bu.body : bu.nodeName === "HTML" ? bu.ownerDocument.body : bu).removeChild(n.stateNode), N = !0;
					} catch (e) {
						Z(n, t, e);
					}
					else try {
						bu.removeChild(n.stateNode), N = !0;
					} catch (e) {
						Z(n, t, e);
					}
				}
				break;
			case 18:
				bu !== null && (xu ? (e = bu, Cp(e.nodeType === 9 ? e.body : e.nodeName === "HTML" ? e.ownerDocument.body : e, n.stateNode), Hh(e)) : Cp(bu, n.stateNode));
				break;
			case 4:
				r = bu, i = xu, bu = n.stateNode.containerInfo, xu = !0, Su(e, t, n), bu = r, xu = i;
				break;
			case 0:
			case 11:
			case 14:
			case 15:
				Sl(2, n, t), G || Sl(4, n, t), Su(e, t, n);
				break;
			case 1:
				G || (El(n, t), r = n.stateNode, typeof r.componentWillUnmount == "function" && wl(n, t, r)), Su(e, t, n);
				break;
			case 21:
				Su(e, t, n);
				break;
			case 22:
				G = (r = G) || n.memoizedState !== null, Su(e, t, n), G = r;
				break;
			case 30:
				El(n, t), Su(e, t, n);
				break;
			case 7:
				G || El(n, t), Su(e, t, n);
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
				return t === null && (t = e.stateNode = new su()), t;
			case 22: return e = e.stateNode, t = e._retryCache, t === null && (t = e._retryCache = new su()), t;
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
							bu = l.stateNode, xu = !1;
							break e;
						}
						break;
					case 5:
						bu = l.stateNode, xu = !1;
						break e;
					case 3:
					case 4:
						bu = l.stateNode.containerInfo, xu = !0;
						break e;
				}
				l = l.return;
			}
			if (bu === null) throw Error(i(160));
			Cu(s, c, o), bu = null, xu = !1, s = o.alternate, s !== null && (s.return = null), o.return = null;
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
				Ou(t, e, n), ju(e), a & 4 && (Sl(3, e, e.return), xl(3, e), Sl(5, e, e.return));
				break;
			case 1:
				Ou(t, e, n), ju(e), a & 512 && (G || r === null || El(r, r.return)), a & 64 && iu && (e = e.updateQueue, e !== null && (t = e.callbacks, t !== null && (n = e.shared.hiddenCallbacks, e.shared.hiddenCallbacks = n === null ? t : n.concat(t))));
				break;
			case 26:
				if (o = ku, Ou(t, e, n), ju(e), a & 512 && (G || r === null || El(r, r.return)), a & 4) {
					if (a = r === null ? null : r.memoizedState, n = e.memoizedState, r === null) {
						if (n === null) {
							if (e.stateNode === null) {
								if (iu) e.stateNode = fp(e.type, e.memoizedProps, t.containerInfo, e);
								else {
									e: {
										t = e.type, n = e.memoizedProps, a = o.ownerDocument || o;
										t: switch (t) {
											case "title":
												r = a.getElementsByTagName("title")[0], (!r || r[Ft] || r[Ot] || r.namespaceURI === "http://www.w3.org/2000/svg" || r.hasAttribute("itemprop")) && (r = a.createElement(t), a.head.insertBefore(r, a.querySelector("head > title"))), np(r, t, n), r[Ot] = e, Ht(r), t = r;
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
										r[Ot] = e, Ht(r), t = r;
									}
									e.stateNode = t;
								}
							} else iu || Km(o, e.type, e.stateNode);
						} else e.stateNode = Bm(o, n, e.memoizedProps);
					} else a === n ? n === null && e.stateNode !== null && Nl(e, e.memoizedProps, r.memoizedProps) : (a === null ? (t = r.stateNode, t === null || G || t.parentNode.removeChild(t)) : a.count--, n === null ? iu || Km(o, e.type, e.stateNode) : Bm(o, n, e.memoizedProps));
				}
				break;
			case 27:
				Ou(t, e, n), ju(e), a & 512 && (G || r === null || El(r, r.return)), r !== null && a & 4 && Nl(e, e.memoizedProps, r.memoizedProps);
				break;
			case 5:
				if (o = au, au = !1, Ou(t, e, n), au = o, ju(e), a & 512 && (G || r === null || El(r, r.return)), e.flags & 32) {
					t = e.stateNode;
					try {
						mn(t, ""), N = !0;
					} catch (t) {
						Z(e, e.return, t);
					}
				}
				a & 4 && e.stateNode != null && (t = e.memoizedProps, Nl(e, t, r === null ? t : r.memoizedProps)), a & 1024 && (ou = !0);
				break;
			case 6:
				if (Ou(t, e, n), ju(e), a & 4) {
					if (e.stateNode === null) throw Error(i(162));
					t = e.memoizedProps, n = e.stateNode;
					try {
						n.nodeValue = t, N = !0;
					} catch (t) {
						Z(e, e.return, t);
					}
				}
				break;
			case 3:
				if (N = !1, Wm = null, o = ku, ku = bm(t.containerInfo), Ou(t, e, n), ku = o, ju(e), a & 4 && r !== null && r.memoizedState.isDehydrated) try {
					Hh(t.containerInfo);
				} catch (t) {
					Z(e, e.return, t);
				}
				ou && (ou = !1, Mu(e)), N = !1;
				break;
			case 4:
				a = au, au = iu, r = Qt(), o = ku, ku = bm(e.stateNode.containerInfo), Ou(t, e, n), ju(e), ku = o, N && uu && (du = !0), N = r, au = a;
				break;
			case 12:
				Ou(t, e, n), ju(e);
				break;
			case 31:
				Ou(t, e, n), ju(e), a & 4 && (t = e.updateQueue, t !== null && (e.updateQueue = null, Du(e, t)));
				break;
			case 13:
				Ou(t, e, n), ju(e), e.child.flags & 8192 && e.memoizedState !== null != (r !== null && r.memoizedState !== null) && (md = Je()), a & 4 && (t = e.updateQueue, t !== null && (e.updateQueue = null, Du(e, t)));
				break;
			case 22:
				o = e.memoizedState !== null, s = r !== null && r.memoizedState !== null;
				var c = iu, l = G, u = au;
				iu = c || o, au = u || o, G = l || s, Ou(t, e, n), G = l, au = u, iu = c, ju(e), a & 8192 && (t = e.stateNode, t._visibility = o ? t._visibility & -2 : t._visibility | 1, !o || r === null || s || iu || G || (t = s || G, n = iu, r = G, iu = o || iu, G = t, Iu(e, 2), iu = n, G = r), !o && au || gu(e, o)), a & 4 && (t = e.updateQueue, t !== null && (n = t.retryQueue, n !== null && (t.retryQueue = null, Du(e, n))));
				break;
			case 19:
				Ou(t, e, n), ju(e), a & 4 && (t = e.updateQueue, t !== null && (e.updateQueue = null, Du(e, t)));
				break;
			case 30:
				a & 512 && (G || r === null || El(r, r.return)), a = Qt(), o = uu, s = (n & 335544064) === n, c = e.memoizedProps, uu = s && yi(c.default, c.update) !== "none", Ou(t, e, n), ju(e), s && r !== null && N && (e.flags |= 4), uu = o, N = a;
				break;
			case 21: break;
			case 7: a & 512 && (G || r === null || El(r, r.return)), r && r.stateNode !== null && (r.stateNode._fragmentFiber = e);
			default: Ou(t, e, n), ju(e);
		}
	}
	function ju(e) {
		var t = e.flags;
		if (t & 2) {
			try {
				for (var n, r = e.return; r !== null;) {
					if (Pl(r)) {
						n = r;
						break;
					}
					r = r.return;
				}
				r = null;
				for (var a = e.return; a !== null;) {
					if (jl(a)) {
						var o = a.stateNode;
						r === null ? r = [o] : r.push(o);
					}
					if (Al(a)) break;
					a = a.return;
				}
				var s = r;
				if (n == null) throw Error(i(160));
				switch (n.tag) {
					case 27:
						var c = n.stateNode;
						Ll(e, Fl(e), c, s);
						break;
					case 5:
						var l = n.stateNode;
						n.flags & 32 && (mn(l, ""), n.flags &= -33), Ll(e, Fl(e), l, s);
						break;
					case 3:
					case 4:
						var u = n.stateNode.containerInfo;
						Il(e, Fl(e), u, s);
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
		else ru(t, !1);
	}
	function Pu(e, t) {
		var n = e.alternate;
		if (n === null) Yl(e, !1);
		else switch (e.tag) {
			case 3:
				if (fu = lu = !1, Ul(), Nu(t, e), !lu && !du) {
					if (e = Hl, e !== null) for (var r = 0; r < e.length; r += 3) {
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
					})), fu = !0;
				}
				Hl = null;
				break;
			case 5:
				Nu(t, e);
				break;
			case 4:
				r = lu, lu = !1, Nu(t, e), lu && (du = !0), lu = r;
				break;
			case 22:
				e.memoizedState === null && (n.memoizedState === null ? Nu(t, e) : Yl(e, !1));
				break;
			case 30:
				r = lu, i = Ul(), lu = !1, Nu(t, e), lu && (e.flags |= 4);
				var a = e.memoizedProps, o = e.stateNode;
				t = _i(a, o), o = _i(n.memoizedProps, o);
				var s = yi(a.default, a.update);
				s === "none" ? t = !1 : (a = n.memoizedState, n.memoizedState = null, n = e.child, Wl = 0, t = nu(e, n, t, o, s, a, !0), Wl !== (a === null ? 0 : a.length) && (e.flags |= 32)), e.flags & 4 && t ? (Nd(e, e.memoizedProps.onUpdate), Hl = i) : i !== null && (i.push.apply(i, Hl), Hl = i), lu = e.flags & 32 ? !0 : r;
				break;
			default: Nu(t, e);
		}
	}
	function Fu(e, t) {
		if (t.subtreeFlags & 8772) for (t = t.child; t !== null;) hu(e, t.alternate, t), t = t.sibling;
	}
	function Iu(e, t) {
		for (e = e.child; e !== null;) {
			var n = e, r = t;
			switch (n.tag) {
				case 0:
				case 11:
				case 14:
				case 15:
					Sl(4, n, n.return), Iu(n, r);
					break;
				case 1:
					El(n, n.return);
					var i = n.stateNode;
					typeof i.componentWillUnmount == "function" && wl(n, n.return, i), Iu(n, r);
					break;
				case 27: r & 2 && gm(n.stateNode, n.type, n.memoizedProps);
				case 5:
					El(n, n.return), n.tag !== 5 && n.tag !== 27 || kl(n), Iu(n, r);
					break;
				case 6:
					kl(n);
					break;
				case 26:
					El(n, n.return), i = n.stateNode, n.memoizedState !== null || i === null || G || i.parentNode.removeChild(i), Iu(n, r);
					break;
				case 22:
					n.memoizedState === null && Iu(n, r);
					break;
				case 30:
					El(n, n.return), Iu(n, r);
					break;
				case 7: El(n, n.return);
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
					Lu(i, a, n), xl(4, a);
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
							if (l !== null) for (i.shared.hiddenCallbacks = null, i = 0; i < l.length; i++) Co(l[i], c);
						} catch (e) {
							Z(r, r.return, e);
						}
					}
					s && o & 64 && Cl(a), Tl(a, a.return);
					break;
				case 27: n & 2 && Rl(a);
				case 5:
					a.tag !== 5 && a.tag !== 27 || Ol(a), Lu(i, a, n), s && r === null && o & 4 && Ml(a), Tl(a, a.return);
					break;
				case 6:
					Ol(a);
					break;
				case 26:
					c = a.stateNode, a.memoizedState !== null || c === null || iu || Km(bm(c.ownerDocument), a.type, c), Lu(i, a, n), s && r === null && o & 4 && Ml(a), Tl(a, a.return);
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
					a.memoizedState === null && Lu(i, a, n), Tl(a, a.return);
					break;
				case 30:
					Lu(i, a, n), Tl(a, a.return);
					break;
				case 7: Tl(a, a.return);
				default: Lu(i, a, n);
			}
			t = t.sibling;
		}
	}
	function Ru(e, t) {
		var n = null;
		e !== null && e.memoizedState !== null && e.memoizedState.cachePool !== null && (n = e.memoizedState.cachePool.pool), e = null, t.memoizedState !== null && t.memoizedState.cachePool !== null && (e = t.memoizedState.cachePool.pool), e !== n && (e != null && e.refCount++, n != null && Ma(n));
	}
	function zu(e, t) {
		e = null, t.alternate !== null && (e = t.alternate.memoizedState.cache), t = t.memoizedState.cache, t !== e && (t.refCount++, e != null && Ma(e));
	}
	function Bu(e, t, n, r) {
		var i = (n & 335544064) === n;
		if (t.subtreeFlags & (i ? 10262 : 10256)) for (t = t.child; t !== null;) Vu(e, t, n, r), t = t.sibling;
		else i && tu(t);
	}
	function Vu(e, t, n, r) {
		var i = (n & 335544064) === n;
		i && t.alternate === null && t.return !== null && t.return.alternate !== null && eu(t);
		var a = t.flags;
		switch (t.tag) {
			case 0:
			case 11:
			case 15:
				Bu(e, t, n, r), a & 2048 && xl(9, t);
				break;
			case 1:
				Bu(e, t, n, r);
				break;
			case 3:
				Bu(e, t, n, r), i && fu && (e = e.containerInfo, e = e.nodeType === 9 ? e.body : e.nodeName === "HTML" ? e.ownerDocument.body : e, e.style.viewTransitionName === "root" && (e.style.viewTransitionName = ""), e = e.ownerDocument.documentElement, e !== null && e.style.viewTransitionName === "none" && (e.style.viewTransitionName = "")), a & 2048 && (a = null, t.alternate !== null && (a = t.alternate.memoizedState.cache), t = t.memoizedState.cache, t !== a && (t.refCount++, a != null && Ma(a)));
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
				o = t.stateNode, s = t.alternate, t.memoizedState === null ? (i && s !== null && s.memoizedState !== null && eu(t), o._visibility & 2 ? Bu(e, t, n, r) : (o._visibility |= 2, Hu(e, t, n, r, !!(t.subtreeFlags & 10256) || !1))) : (i && s !== null && s.memoizedState === null && eu(s), o._visibility & 2 ? Bu(e, t, n, r) : Uu(e, t)), a & 2048 && Ru(s, t);
				break;
			case 24:
				Bu(e, t, n, r), a & 2048 && zu(t.alternate, t);
				break;
			case 30:
				i && (a = t.alternate, a !== null && (ql(a.child, !0), ql(t.child, !0))), Bu(e, t, n, r);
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
					Hu(a, o, s, c, i), xl(8, o);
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
					i.paired = null, Bl === null && (Bl = /* @__PURE__ */ new Map()), Bl.set(r, i);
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
				cu = r, Zu(r, e);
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
				Ju(e), e.flags & 2048 && Sl(9, e, e.return);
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
				cu = r, Zu(r, e);
			}
			qu(e);
		}
		for (e = e.child; e !== null;) {
			switch (t = e, t.tag) {
				case 0:
				case 11:
				case 15:
					Sl(8, t, t.return), Xu(t);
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
		for (; cu !== null;) {
			var n = cu;
			switch (n.tag) {
				case 0:
				case 11:
				case 15:
					Sl(8, n, t);
					break;
				case 23:
				case 22:
					if (n.memoizedState !== null && n.memoizedState.cachePool !== null) {
						var r = n.memoizedState.cachePool.pool;
						r != null && r.refCount++;
					}
					break;
				case 24: Ma(n.memoizedState.cache);
			}
			if (r = n.child, r !== null) r.return = n, cu = r;
			else for (n = e; cu !== null;) {
				r = cu;
				var i = r.sibling, a = r.return;
				if (yu(r), r === n) {
					cu = null;
					break;
				}
				if (i !== null) {
					i.return = a, cu = i;
					break;
				}
				cu = a;
			}
		}
	}
	var Qu = {
		getCacheForType: function(e) {
			var t = wa(Aa), n = t.data.get(e);
			return n === void 0 && (n = e(), t.data.set(e, n)), n;
		},
		cacheSignal: function() {
			return wa(Aa).controller.signal;
		}
	}, $u = typeof WeakMap == "function" ? WeakMap : Map, K = 0, q = null, J = null, Y = 0, X = 0, ed = null, td = !1, nd = !1, rd = !1, id = 0, ad = 0, od = 0, sd = 0, cd = 0, ld = 0, ud = 0, dd = null, fd = null, pd = !1, md = 0, hd = 0, gd = 1e400, _d = null, vd = null, yd = 0, bd = null, xd = null, Sd = 0, Cd = 0, wd = null, Td = null, Ed = null, Dd = null, Od = null, kd = 0, Ad = null;
	function jd() {
		return K & 2 && Y !== 0 ? Y & -Y : E.T === null ? Tt() : Pf();
	}
	function Md() {
		if (ld === 0) {
			if (!(Y & 536870912) || V) {
				var e = lt;
				lt <<= 1, !(lt & 3932160) && (lt = 262144), ld = e;
			} else ld = 536870912;
		}
		return e = Ao.current, e !== null && (e.flags |= 32), ld;
	}
	function Nd(e, t) {
		if (t != null) {
			var n = e.stateNode, r = n.ref;
			r === null && (r = n.ref = Pp(_i(e.memoizedProps, n))), Dd === null && (Dd = []), Dd.push(t.bind(null, r));
		}
	}
	function Pd(e, t, n) {
		(e === q && (X === 2 || X === 9) || e.cancelPendingCommit !== null) && (Vd(e, 0), Rd(e, Y, ld, !1)), vt(e, n), K & 2 && e === q || (e === q && (!(K & 2) && (sd |= n), ad === 4 && Rd(e, Y, ld, !1)), Ef(e));
	}
	function Fd(e, t, n) {
		if (K & 6) throw Error(i(327));
		var r = !n && !(t & 127) && (t & e.expiredLanes) === 0 || pt(e, t), a = r ? Yd(e, t) : qd(e, t, !0), o = r;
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
					if ((t & 62914560) === t && (a = md + 300 - Je(), 10 < a)) {
						if (Rd(r, t, ld, !td), ft(r, 0, !0) !== 0) break e;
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
			unsuspend: Sn
		}, Bl = null, Ku(t, a, d), h && (m = d, h = e.containerInfo, h = (h.nodeType === 9 ? h : h.ownerDocument).__reactViewTransition, h != null && (m.count++, m.waitingForViewTransition = !0, m = nh.bind(m), h.finished.then(m, m))), m = (a & 62914560) === a ? md - Je() : (a & 4194048) === a ? hd - Je() : 0, m = eh(d, m), m !== null) ? (Sd = a, e.cancelPendingCommit = m(nf.bind(null, e, t, a, n, r, i, o, s, c, l, u, d, null, f, p)), Rd(e, a, o, !l)) : nf(e, t, a, n, r, i, o, s, c, l, u, d);
	}
	function Ld(e) {
		for (var t = e;;) {
			var n = t.tag;
			if ((n === 0 || n === 11 || n === 15) && t.flags & 16384 && (n = t.updateQueue, n !== null && (n = n.stores, n !== null))) for (var r = 0; r < n.length; r++) {
				var i = n[r], a = i.getSnapshot;
				i = i.value;
				try {
					if (!Vr(a(), i)) return !1;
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
		t = mt(e, t), t &= ~cd, t &= ~sd, e.suspendedLanes |= t, e.pingedLanes &= ~t, r && (e.warmLanes |= t), r = e.expirationTimes;
		for (var i = t; 0 < i;) {
			var a = 31 - it(i), o = 1 << a;
			r[a] = -1, i &= ~o;
		}
		n !== 0 && bt(e, n, t);
	}
	function zd() {
		return K & 6 ? !0 : (Df(0, !1), !1);
	}
	function Bd() {
		if (J !== null) {
			if (X === 0) var e = J.return;
			else e = J, ga = ha = null, is(e), io = null, ao = 0, e = J;
			for (; e !== null;) bl(e.alternate, e), e = e.return;
			J = null;
		}
	}
	function Vd(e, t) {
		var n = e.timeoutHandle;
		return n !== -1 && (e.timeoutHandle = -1, _p(n)), n = e.cancelPendingCommit, n !== null && (e.cancelPendingCommit = null, n()), Sd = 0, Bd(), q = e, J = n = Pi(e.current, null), Y = t, X = 0, ed = null, td = !1, nd = pt(e, t), rd = !1, ud = ld = cd = sd = od = ad = 0, fd = dd = null, pd = !1, id = mt(e, t), wi(), n;
	}
	function Hd(e, t) {
		H = null, E.H = mc, t === Ja || t === Xa ? (t = no(), X = 3) : t === Ya ? (t = no(), X = 4) : X = t === Mc ? 8 : typeof t == "object" && t && typeof t.then == "function" ? 6 : 1, ed = t, J === null && (ad = 1, Ec(e, Hi(t, e.current)));
	}
	function Ud() {
		var e = Ao.current;
		return e === null ? !0 : (Y & 4194048) === Y ? jo === null : (Y & 62914560) === Y || Y & 536870912 ? e === jo : !1;
	}
	function Wd() {
		var e = E.H;
		return E.H = mc, e === null ? mc : e;
	}
	function Gd() {
		var e = E.A;
		return E.A = Qu, e;
	}
	function Kd() {
		ad = 4, td || (Y & 4194048) !== Y && Ao.current !== null || (nd = !0), !(od & 0x7ffffff) && !(sd & 0x7ffffff) || q === null || Rd(q, Y, ld, !1);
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
							Ao.current === null && (t = !0);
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
		return t && e.shellSuspendCounter++, ga = ha = null, K = r, E.H = i, E.A = a, J === null && (q = null, Y = 0, wi()), o;
	}
	function Jd() {
		for (; J !== null;) Zd(J);
	}
	function Yd(e, t) {
		var n = K;
		K |= 2;
		var r = Wd(), a = Gd();
		q !== e || Y !== t ? (_d = null, gd = Je() + 500, Vd(e, t)) : nd = pt(e, t);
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
							if (Qa(o)) {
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
							Qa(o) ? (X = 0, ed = null, Qd(t)) : (X = 0, ed = null, $d(e, t, o, 7));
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
		return ga = ha = null, E.H = r, E.A = a, K = n, J === null ? (q = null, Y = 0, wi(), ad) : 0;
	}
	function Xd() {
		for (; J !== null && !Ke();) Zd(J);
	}
	function Zd(e) {
		var t = fl(e.alternate, e, id);
		e.memoizedProps = e.pendingProps, t === null ? ef(e) : J = t;
	}
	function Qd(e) {
		var t = e, n = t.alternate;
		switch (t.tag) {
			case 15:
			case 0:
				t = Kc(n, t, t.pendingProps, t.type, void 0, Y);
				break;
			case 11:
				t = Kc(n, t, t.pendingProps, t.type.render, t.ref, Y);
				break;
			case 5:
				is(t);
				var r = t;
				r === ra && (V ? (la(r), r.tag === 5 && r.stateNode != null && (B = r.stateNode)) : (la(r), V = !0));
			default: bl(n, t), t = J = Fi(t, id), t = fl(n, t, id);
		}
		e.memoizedProps = e.pendingProps, t === null ? ef(e) : J = t;
	}
	function $d(e, t, n, r) {
		ga = ha = null, is(t), io = null, ao = 0;
		var i = t.return;
		try {
			if (jc(e, i, t, n, Y)) {
				ad = 1, Ec(e, Hi(n, e.current)), J = null;
				return;
			}
		} catch (t) {
			if (i !== null) throw J = i, t;
			ad = 1, Ec(e, Hi(n, e.current)), J = null;
			return;
		}
		t.flags & 32768 ? (V || r === 1 ? e = !0 : nd || Y & 536870912 ? e = !1 : (td = e = !0, (r === 2 || r === 9 || r === 3 || r === 6) && (r = Ao.current, r !== null && r.tag === 13 && (r.flags |= 16384))), tf(t, e)) : ef(t);
	}
	function ef(e) {
		var t = e;
		do {
			if (t.flags & 32768) {
				tf(t, td);
				return;
			}
			e = t.return;
			var n = vl(t.alternate, t, id);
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
			var n = yl(e.alternate, e);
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
		if (Cd = s, s |= Ci, yt(e, n, s, r, i, a), Dd = null, (n & 335544064) === n ? (Od = Fa(e), r = 10262) : (Od = null, r = 10256), (t.subtreeFlags & r) !== 0 || (t.flags & r) !== 0 ? (e.callbackNode = null, e.callbackPriority = 0, yf(Xe, function() {
			return ff(), null;
		})) : (e.callbackNode = null, e.callbackPriority = 0), zl = !1, r = !!(t.flags & 13878), t.subtreeFlags & 13878 || r) {
			r = E.T, E.T = null, i = D.p, D.p = 2, a = K, K |= 4;
			try {
				pu(e, t, n);
			} finally {
				K = a, D.p = i, E.T = r;
			}
		}
		yd = 1, zl ? Ed = Mp(o, e.containerInfo, Od, sf, cf, of, lf, ff, af, null, null) : (sf(), cf(), lf());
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
				r = E.T, E.T = null;
				var i = D.p;
				D.p = 2;
				var a = K;
				K |= 4;
				try {
					uu = du = !1, Au(t, e, n), n = cp;
					var o = qr(e.containerInfo), s = n.focusedElem, c = n.selectionRange;
					if (o !== s && s && s.ownerDocument && Kr(s.ownerDocument.documentElement, s)) {
						if (c !== null && Jr(s)) {
							var l = c.start, u = c.end;
							if (u === void 0 && (u = l), "selectionStart" in s) s.selectionStart = l, s.selectionEnd = Math.min(u, s.value.length);
							else {
								var d = s.ownerDocument || document, f = d && d.defaultView || window;
								if (f.getSelection) {
									var p = f.getSelection(), m = s.textContent.length, h = Math.min(c.start, m), g = c.end === void 0 ? h : Math.min(c.end, m);
									!p.extend && h > g && (o = g, g = h, h = o);
									var _ = Gr(s, h), v = Gr(s, g);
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
					K = a, D.p = i, E.T = r;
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
				n = E.T, E.T = null;
				var r = D.p;
				D.p = 2;
				var i = K;
				K |= 4;
				try {
					hu(e, t.alternate, t);
				} finally {
					K = i, D.p = r, E.T = n;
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
			if ((n.subtreeFlags & a) !== 0 || (n.flags & a) !== 0 ? yd = 5 : (yd = 0, xd = bd = null, uf(t, t.pendingLanes)), a = t.pendingLanes, a === 0 && (vd = null), wt(r), n = n.stateNode, nt && typeof nt.onCommitFiberRoot == "function") try {
				nt.onCommitFiberRoot(tt, n, void 0, (n.current.flags & 128) == 128);
			} catch {}
			if (i !== null) {
				n = E.T, a = D.p, D.p = 2, E.T = null;
				try {
					for (var o = t.onRecoverableError, s = 0; s < i.length; s++) {
						var c = i[s];
						o(c.value, { componentStack: c.stack });
					}
				} finally {
					E.T = n, D.p = a;
				}
			}
			if (i = Dd, o = Od, Od = null, i !== null && (Dd = null, o === null && (o = []), e !== null)) for (c = 0; c < i.length; c++) n = (0, i[c])(o), n !== void 0 && e.finished.finally(n);
			Sd & 3 && df(), Ef(t), a = t.pendingLanes, r & 261930 && a & 42 ? t === Ad ? kd++ : (kd = 0, Ad = t) : (kd = 0, Ad = null), Df(0, !1);
		}
	}
	function uf(e, t) {
		(e.pooledCacheLanes &= t) === 0 && (t = e.pooledCache, t != null && (e.pooledCache = null, Ma(t)));
	}
	function df() {
		return Ed !== null && (Ed.skipTransition(), Ed = null), sf(), cf(), lf(), ff();
	}
	function ff() {
		if (yd !== 5) return !1;
		var e = bd, t = Cd;
		Cd = 0;
		var n = wt(Sd), r = E.T, a = D.p;
		try {
			D.p = 32 > n ? 32 : n, E.T = null, n = wd, wd = null;
			var o = bd, s = Sd;
			if (yd = 0, xd = bd = null, Sd = 0, K & 6) throw Error(i(331));
			var c = K;
			if (K |= 4, Yu(o.current), Vu(o, o.current, s, n), K = c, Df(0, !1), nt && typeof nt.onPostCommitFiberRoot == "function") try {
				nt.onPostCommitFiberRoot(tt, o);
			} catch {}
			return !0;
		} finally {
			D.p = a, E.T = r, uf(e, t);
		}
	}
	function pf(e, t, n) {
		t = Hi(n, t), t = Oc(e.stateNode, t, 2), e = _o(e, t, 2), e !== null && (vt(e, 2), Ef(e));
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
					e = Hi(n, e), n = kc(2), r = _o(t, n, 2), r !== null && (Ac(n, r, t, e), vt(r, 2), Ef(r));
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
		r !== null && r.delete(t), e.pingedLanes |= e.suspendedLanes & n, e.warmLanes &= ~n, q === e && (Y & n) === n && (ad === 4 || ad === 3 && (Y & 62914560) === Y && 300 > Je() - md ? K & 2 ? cd |= n : Vd(e, 0) : cd |= n, ud === Y && (ud = 0)), Ef(e);
	}
	function gf(e, t) {
		t === 0 && (t = gt()), e = Di(e, t), e !== null && (vt(e, t), Ef(e));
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
								a = (1 << 31 - it(42 | e) + 1) - 1, a &= i & ~(o & ~s), a = a & 0xc000095 ? a & 0xc000095 | 1 : a ? a | 2 : 0;
							}
							a !== 0 && (n = !0, Mf(r, a));
						} else a = Y, a = ft(r, r === q ? a : 0, r.cancelPendingCommit !== null || r.timeoutHandle !== -1), !(a & 3) || pt(r, a) || (n = !0, Mf(r, a));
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
		for (var t = Je(), n = null, r = bf; r !== null;) {
			var i = r.next, a = Af(r, t);
			a === 0 ? (r.next = null, n === null ? bf = i : n.next = i, i === null && (xf = n)) : (n = r, (e !== 0 || a & 3) && (Cf = !0)), r = i;
		}
		yd !== 0 && yd !== 5 || Df(e, !1), Tf !== 0 && (Tf = 0);
	}
	function Af(e, t) {
		for (var n = e.suspendedLanes, r = e.pingedLanes, i = e.expirationTimes, a = e.pendingLanes & -62914561; 0 < a;) {
			var o = 31 - it(a), s = 1 << o, c = i[o];
			c === -1 ? ((s & n) === 0 || (s & r) !== 0) && (i[o] = ht(s, t)) : c <= t && (e.expiredLanes |= s), a &= ~s;
		}
		if (t = q, n = Y, n = ft(e, e === t ? n : 0, e.cancelPendingCommit !== null || e.timeoutHandle !== -1), r = e.callbackNode, n === 0 || e === t && (X === 2 || X === 9) || e.cancelPendingCommit !== null) return r !== null && r !== null && Ge(r), e.callbackNode = null, e.callbackPriority = 0;
		if (!(n & 3) || pt(e, n)) {
			if (t = n & -n, t === e.callbackPriority) return t;
			switch (r !== null && Ge(r), wt(n)) {
				case 2:
				case 8:
					n = M;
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
		return r = ft(e, e === q ? r : 0, e.cancelPendingCommit !== null || e.timeoutHandle !== -1), r === 0 ? null : (Fd(e, r, t), Af(e, Je()), e.callbackNode != null && e.callbackNode === n ? jf.bind(null, e) : null);
	}
	function Mf(e, t) {
		if (df()) return null;
		Fd(e, t, !0);
	}
	function Nf() {
		bp(function() {
			K & 6 ? We(Ye, Of) : kf();
		});
	}
	function Pf() {
		if (Tf === 0) {
			var e = Ra;
			e === 0 && (e = ct, ct <<= 1, !(ct & 261888) && (ct = 256)), Tf = e;
		}
		return Tf;
	}
	function Ff(e) {
		return e == null || typeof e == "symbol" || typeof e == "boolean" ? null : typeof e == "function" ? e : xn(e);
	}
	function If(e, t, n, r, i) {
		if (t === "submit" && n && n.stateNode === i) {
			var a = Ff((i[kt] || null).action), o = r.submitter;
			o && (t = (t = o[kt] || null) ? Ff(t.formAction) : o.getAttribute("formAction"), t !== null && (a = t, o = null));
			var s = new Vn("action", "action", null, r, i);
			e.push({
				event: s,
				listeners: [{
					instance: null,
					listener: function() {
						if (r.defaultPrevented) {
							if (Tf !== 0) {
								var e = new FormData(i, o);
								ec(n, {
									pending: !0,
									data: e,
									method: i.method,
									action: a
								}, null, e);
							}
						} else typeof a == "function" && (s.preventDefault(), e = new FormData(i, o), ec(n, {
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
	for (var Lf = 0; Lf < mi.length; Lf++) {
		var Rf = mi[Lf];
		hi(Rf.toLowerCase(), "on" + (Rf[0].toUpperCase() + Rf.slice(1)));
	}
	hi(oi, "onAnimationEnd"), hi(si, "onAnimationIteration"), hi(ci, "onAnimationStart"), hi("dblclick", "onDoubleClick"), hi("focusin", "onFocus"), hi("focusout", "onBlur"), hi(li, "onTransitionRun"), hi(ui, "onTransitionStart"), hi(di, "onTransitionCancel"), hi(fi, "onTransitionEnd"), qt("onMouseEnter", ["mouseout", "mouseover"]), qt("onMouseLeave", ["mouseout", "mouseover"]), qt("onPointerEnter", ["pointerout", "pointerover"]), qt("onPointerLeave", ["pointerout", "pointerover"]), Kt("onChange", "change click focusin focusout input keydown keyup selectionchange".split(" ")), Kt("onSelect", "focusout contextmenu dragend focusin keydown keyup mousedown mouseup selectionchange".split(" ")), Kt("onBeforeInput", [
		"compositionend",
		"keypress",
		"textInput",
		"paste"
	]), Kt("onCompositionEnd", "compositionend focusout keydown keypress keyup mousedown".split(" ")), Kt("onCompositionStart", "compositionstart focusout keydown keypress keyup mousedown".split(" ")), Kt("onCompositionUpdate", "compositionupdate focusout keydown keypress keyup mousedown".split(" "));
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
						bi(e);
					}
					i.currentTarget = null, a = c;
				}
				else for (o = 0; o < r.length; o++) {
					if (s = r[o], c = s.instance, l = s.currentTarget, s = s.listener, c !== a && i.isPropagationStopped()) break e;
					a = s, i.currentTarget = l;
					try {
						a(i);
					} catch (e) {
						bi(e);
					}
					i.currentTarget = null, a = c;
				}
			}
		}
	}
	function Q(e, t) {
		var n = t[jt];
		n === void 0 && (n = t[jt] = /* @__PURE__ */ new Set());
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
			e[Uf] = !0, Wt.forEach(function(t) {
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
		n = i.bind(null, t, n, e), i = void 0, !Mn || t !== "touchstart" && t !== "touchmove" && t !== "wheel" || (i = !0), r ? i === void 0 ? e.addEventListener(t, n, !0) : e.addEventListener(t, n, {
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
					if (s = Rt(c), s === null) return;
					if (l = s.tag, l === 5 || l === 6 || l === 26 || l === 27) {
						r = a = s;
						continue e;
					}
					c = c.parentNode;
				}
			}
			r = r.return;
		}
		kn(function() {
			var r = a, i = wn(n), s = [];
			e: {
				var c = pi.get(e);
				if (c !== void 0) {
					var l = Vn, u = e;
					switch (e) {
						case "keypress": if (Rn(n) === 0) break e;
						case "keydown":
						case "keyup":
							l = rr;
							break;
						case "focusin":
							u = "focus", l = Jn;
							break;
						case "focusout":
							u = "blur", l = Jn;
							break;
						case "beforeblur":
						case "afterblur":
							l = Jn;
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
							l = z;
							break;
						case "touchcancel":
						case "touchend":
						case "touchmove":
						case "touchstart":
							l = or;
							break;
						case oi:
						case si:
						case ci:
							l = Yn;
							break;
						case fi:
							l = sr;
							break;
						case "scroll":
						case "scrollend":
							l = Un;
							break;
						case "wheel":
							l = cr;
							break;
						case "copy":
						case "cut":
						case "paste":
							l = Xn;
							break;
						case "gotpointercapture":
						case "lostpointercapture":
						case "pointercancel":
						case "pointerdown":
						case "pointermove":
						case "pointerout":
						case "pointerover":
						case "pointerup":
							l = ir;
							break;
						case "submit":
							l = ar;
							break;
						case "toggle":
						case "beforetoggle": l = lr;
					}
					var d = !!(t & 4), f = !d && (e === "scroll" || e === "scrollend"), p = d ? c === null ? null : c + "Capture" : c;
					d = [];
					for (var m = r, h; m !== null;) {
						var g = m;
						if (h = g.stateNode, g = g.tag, g !== 5 && g !== 26 && g !== 27 || h === null || p === null || (g = An(m, p), g != null && d.push(qf(m, g, h))), f) break;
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
					if (l = e === "mouseover" || e === "pointerover", c = e === "mouseout" || e === "pointerout", l && n !== Cn && (u = n.relatedTarget || n.fromElement) && (Rt(u) || u[At])) break e;
					(c || l) && (u = i.window === i ? i : (l = i.ownerDocument) ? l.defaultView || l.parentWindow : window, c ? (l = n.relatedTarget || n.toElement, c = r, l = l ? Rt(l) : null, l !== null && (f = o(l), d = l.tag, l !== f || d !== 5 && d !== 27 && d !== 6) && (l = null)) : (c = null, l = r), c !== l && (d = qn, g = "onMouseLeave", p = "onMouseEnter", m = "mouse", (e === "pointerout" || e === "pointerover") && (d = ir, g = "onPointerLeave", p = "onPointerEnter", m = "pointer"), f = c == null ? u : Bt(c), h = l == null ? u : Bt(l), u = new d(g, m + "leave", c, n, i), u.target = f, u.relatedTarget = h, g = null, Rt(i) === r && (d = new d(p, m + "enter", l, n, i), d.target = h, d.relatedTarget = f, g = d), f = g, d = c && l ? ne(c, l, Yf) : null, c !== null && Xf(s, u, c, d, !1), l !== null && f !== null && Xf(s, f, l, d, !0)));
				}
				e: {
					if (c = r ? Bt(r) : window, l = c.nodeName && c.nodeName.toLowerCase(), l === "select" || l === "input" && c.type === "file") var _ = kr;
					else if (Cr(c)) {
						if (Ar) _ = zr;
						else {
							_ = Lr;
							var v = Ir;
						}
					} else l = c.nodeName, !l || l.toLowerCase() !== "input" || c.type !== "checkbox" && c.type !== "radio" ? r && vn(r.elementType) && (_ = kr) : _ = Rr;
					if (_ &&= _(e, r)) {
						wr(s, _, n, i);
						break e;
					}
					v && v(e, c, r);
				}
				switch (v = r ? Bt(r) : window, e) {
					case "focusin":
						(Cr(v) || v.contentEditable === "true") && (Xr = v, Zr = r, Qr = null);
						break;
					case "focusout":
						Qr = Zr = Xr = null;
						break;
					case "mousedown":
						$r = !0;
						break;
					case "contextmenu":
					case "mouseup":
					case "dragend":
						$r = !1, ei(s, n, i);
						break;
					case "selectionchange": if (Yr) break;
					case "keydown":
					case "keyup": ei(s, n, i);
				}
				var y;
				if (dr) e: {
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
				else yr ? _r(e, n) && (b = "onCompositionEnd") : e === "keydown" && n.keyCode === 229 && (b = "onCompositionStart");
				b && (mr && n.locale !== "ko" && (yr || b !== "onCompositionStart" ? b === "onCompositionEnd" && yr && (y = Ln()) : (Pn = i, Fn = "value" in Pn ? Pn.value : Pn.textContent, yr = !0)), v = Jf(r, b), 0 < v.length && (b = new Zn(b, e, null, n, i), s.push({
					event: b,
					listeners: v
				}), y ? b.data = y : (y = vr(n), y !== null && (b.data = y)))), (y = pr ? br(e, n) : xr(e, n)) && (b = Jf(r, "onBeforeInput"), 0 < b.length && (v = new Zn("onBeforeInput", "beforeinput", null, n, i), s.push({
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
			if (i = i.tag, i !== 5 && i !== 26 && i !== 27 || a === null || (i = An(e, n), i != null && r.unshift(qf(e, i, a)), i = An(e, t), i != null && r.push(qf(e, i, a))), e.tag === 3) return r;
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
			s !== 5 && s !== 26 && s !== 27 || l === null || (c = l, i ? (l = An(n, a), l != null && o.unshift(qf(n, l, c))) : i || (l = An(n, a), l != null && o.push(qf(n, l, c)))), n = n.return;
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
				if (typeof r == "string") t === "body" || t === "textarea" && r === "" || mn(e, r);
				else if (typeof r == "number" || typeof r == "bigint") t !== "body" && mn(e, "" + r);
				else return;
				break;
			case "className":
				en(e, "class", r);
				break;
			case "tabIndex":
				en(e, "tabindex", r);
				break;
			case "dir":
			case "role":
			case "viewBox":
			case "width":
			case "height":
				en(e, n, r);
				break;
			case "style":
				_n(e, r, o);
				return;
			case "data": if (t !== "object") {
				en(e, "data", r);
				break;
			}
			case "src":
			case "href":
				if (r === "" && (t !== "a" || n !== "href") || r == null || typeof r == "function" || typeof r == "symbol" || typeof r == "boolean") {
					e.removeAttribute(n);
					break;
				}
				r = xn(r), e.setAttribute(n, r);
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
				r = xn(r), e.setAttribute(n, r);
				break;
			case "onClick":
				r != null && (e.onclick = Sn);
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
				n = xn(r), e.setAttributeNS("http://www.w3.org/1999/xlink", "xlink:href", n);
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
				Q("beforetoggle", e), Q("toggle", e), $t(e, "popover", r);
				break;
			case "xlinkActuate":
				P(e, "http://www.w3.org/1999/xlink", "xlink:actuate", r);
				break;
			case "xlinkArcrole":
				P(e, "http://www.w3.org/1999/xlink", "xlink:arcrole", r);
				break;
			case "xlinkRole":
				P(e, "http://www.w3.org/1999/xlink", "xlink:role", r);
				break;
			case "xlinkShow":
				P(e, "http://www.w3.org/1999/xlink", "xlink:show", r);
				break;
			case "xlinkTitle":
				P(e, "http://www.w3.org/1999/xlink", "xlink:title", r);
				break;
			case "xlinkType":
				P(e, "http://www.w3.org/1999/xlink", "xlink:type", r);
				break;
			case "xmlBase":
				P(e, "http://www.w3.org/XML/1998/namespace", "xml:base", r);
				break;
			case "xmlLang":
				P(e, "http://www.w3.org/XML/1998/namespace", "xml:lang", r);
				break;
			case "xmlSpace":
				P(e, "http://www.w3.org/XML/1998/namespace", "xml:space", r);
				break;
			case "is":
				$t(e, "is", r);
				break;
			case "innerText":
			case "textContent": return;
			default: if (!(2 < n.length) || n[0] !== "o" && n[0] !== "O" || n[1] !== "n" && n[1] !== "N") n = yn.get(n) || n, $t(e, n, r);
			else return;
		}
		N = !0;
	}
	function tp(e, t, n, r, a, o) {
		switch (n) {
			case "style":
				_n(e, r, o);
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
				if (typeof r == "string") mn(e, r);
				else if (typeof r == "number" || typeof r == "bigint") mn(e, "" + r);
				else return;
				break;
			case "onScroll":
				r != null && Q("scroll", e);
				return;
			case "onScrollEnd":
				r != null && Q("scrollend", e);
				return;
			case "onClick":
				r != null && (e.onclick = Sn);
				return;
			case "suppressContentEditableWarning":
			case "suppressHydrationWarning":
			case "innerHTML":
			case "ref":
			case "innerText":
			case "textContent": return;
			default:
				if (!Gt.hasOwnProperty(n)) e: {
					if (n[0] === "o" && n[1] === "n" && (a = n.endsWith("Capture"), o = n.slice(2, a ? n.length - 7 : void 0), t = e[kt] || null, t = t == null ? null : t[n], typeof t == "function" && e.removeEventListener(o, t, a), typeof r == "function")) {
						typeof t != "function" && t !== null && (n in e ? e[n] = null : e.hasAttribute(n) && e.removeAttribute(n)), e.addEventListener(o, r, a);
						break e;
					}
					N = !0, n in e ? e[n] = r : !0 === r ? e.setAttribute(n, "") : $t(e, n, r);
				}
				return;
		}
		N = !0;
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
				ln(e, o, c, l, u, s, a, !1);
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
				t = o, n = s, e.multiple = !!r, t == null ? n != null && dn(e, !!r, n, !0) : dn(e, !!r, t, !1);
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
				pn(e, r, a, o);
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
			default: if (vn(t)) {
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
							m !== f && (N = !0), o = m;
							break;
						case "name":
							m !== f && (N = !0), a = m;
							break;
						case "checked":
							m !== f && (N = !0), u = m;
							break;
						case "defaultChecked":
							m !== f && (N = !0), d = m;
							break;
						case "value":
							m !== f && (N = !0), s = m;
							break;
						case "defaultValue":
							m !== f && (N = !0), c = m;
							break;
						case "children":
						case "dangerouslySetInnerHTML":
							if (m != null) throw Error(i(137, t));
							break;
						default: m !== f && $(e, t, p, m, r, f);
					}
				}
				cn(e, s, c, l, u, d, o, a);
				return;
			case "select":
				for (o in m = s = c = p = null, n) if (l = n[o], n.hasOwnProperty(o) && l != null) switch (o) {
					case "value": break;
					case "multiple": m = l;
					default: r.hasOwnProperty(o) || $(e, t, o, null, r, l);
				}
				for (a in r) if (o = r[a], l = n[a], r.hasOwnProperty(a) && (o != null || l != null)) switch (a) {
					case "value":
						o !== l && (N = !0), p = o;
						break;
					case "defaultValue":
						o !== l && (N = !0), c = o;
						break;
					case "multiple": o !== l && (N = !0), s = o;
					default: o !== l && $(e, t, a, o, r, l);
				}
				t = c, n = s, r = m, p == null ? !!r != !!n && (t == null ? dn(e, !!n, n ? [] : "", !1) : dn(e, !!n, t, !0)) : dn(e, !!n, p, !1);
				return;
			case "textarea":
				for (c in m = p = null, n) if (a = n[c], n.hasOwnProperty(c) && a != null && !r.hasOwnProperty(c)) switch (c) {
					case "value":
					case "children": break;
					default: $(e, t, c, null, r, a);
				}
				for (s in r) if (a = r[s], o = n[s], r.hasOwnProperty(s) && (a != null || o != null)) switch (s) {
					case "value":
						a !== o && (N = !0), p = a;
						break;
					case "defaultValue":
						a !== o && (N = !0), m = a;
						break;
					case "children": break;
					case "dangerouslySetInnerHTML":
						if (a != null) throw Error(i(91));
						break;
					default: a !== o && $(e, t, s, a, r, o);
				}
				fn(e, p, m);
				return;
			case "option":
				for (var h in n) p = n[h], n.hasOwnProperty(h) && p != null && !r.hasOwnProperty(h) && (h === "selected" ? e.selected = !1 : $(e, t, h, null, r, p));
				for (l in r) p = r[l], m = n[l], r.hasOwnProperty(l) && p !== m && (p != null || m != null) && (l === "selected" ? (p !== m && (N = !0), e.selected = p && typeof p != "function" && typeof p != "symbol") : $(e, t, l, p, r, m));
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
			default: if (vn(t)) {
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
		return n = lp(n).createElement(e), n[Ot] = r, n[kt] = t, np(n, e, t), Ht(n), n;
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
						a[Ft] || s === "SCRIPT" || s === "STYLE" || s === "LINK" && a.rel.toLowerCase() === "stylesheet" || n.removeChild(a), a = o;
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
		return t = typeof t == "number" ? { duration: t } : w({}, t), t.pseudoElement = this._selector, this._scope.animate(e, t);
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
		var a = Rt(i);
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
		return e & Node.DOCUMENT_POSITION_PRECEDING ? ((t = !!a) && !(t = a === n) && (t = ne(n, a, C), t === null ? t = !1 : (h(t, !0, S, a, n), a = x, x = null, t = a !== null)), t) : e & Node.DOCUMENT_POSITION_FOLLOWING ? ((t = !!a) && !(t = a === r) && (t = ne(r, a, C), t === null ? t = !1 : (h(t, !0, te, a, r), a = x, ee = x = null, t = a !== null)), t) : !1;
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
					nm(n), Lt(n);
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
			} else if (!e[Ft]) switch (t) {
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
		n.dangerouslySetInnerHTML != null && (e.textContent = ""), e.onclick === Sn && (e.onclick = null), Lt(e);
	}
	function _m(e) {
		for (var t = e.attributes; t.length;) e.removeAttributeNode(t[0]);
		Lt(e);
	}
	var vm = /* @__PURE__ */ new Map(), ym = /* @__PURE__ */ new Set();
	function bm(e) {
		if (typeof e.getRootNode == "function") {
			var t = e.getRootNode();
			if (t.nodeType === 9 || t.nodeType === 11) return t;
		}
		return e.nodeType === 9 ? e : e.ownerDocument;
	}
	var xm = D.d;
	D.d = {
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
		var t = zt(e);
		t !== null && t.tag === 5 && t.type === "form" ? nc(t) : xm.r(e);
	}
	var wm = typeof document > "u" ? null : document;
	function Tm(e, t, n) {
		var r = wm;
		if (r && typeof t == "string" && t) {
			var i = sn(t);
			i = "link[rel=\"" + e + "\"][href=\"" + i + "\"]", typeof n == "string" && (i += "[crossorigin=\"" + n + "\"]"), ym.has(i) || (ym.add(i), e = {
				rel: e,
				crossOrigin: n,
				href: t
			}, r.querySelector(i) === null && (t = r.createElement("link"), np(t, "link", e), Ht(t), r.head.appendChild(t)));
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
			var i = "link[rel=\"preload\"][as=\"" + sn(t) + "\"]";
			t === "image" && n && n.imageSrcSet ? (i += "[imagesrcset=\"" + sn(n.imageSrcSet) + "\"]", typeof n.imageSizes == "string" && (i += "[imagesizes=\"" + sn(n.imageSizes) + "\"]")) : i += "[href=\"" + sn(e) + "\"]";
			var a = i;
			switch (t) {
				case "style":
					a = Pm(e);
					break;
				case "script": a = Rm(e);
			}
			if (!(vm.has(a) || (e = w({
				rel: "preload",
				href: t === "image" && n && n.imageSrcSet ? void 0 : e,
				as: t
			}, n), vm.set(a, e), r.querySelector(i) !== null || t === "style" && r.querySelector(Fm(a)) || t === "script" && r.querySelector(zm(a))))) {
				var o = r.createElement("link");
				np(o, "link", e), t === "style" && (o[It] = !0, o.onload = o.onerror = function() {
					Ut(o);
				}), Ht(o), r.head.appendChild(o);
			}
		}
	}
	function km(e, t) {
		xm.m(e, t);
		var n = wm;
		if (n && e) {
			var r = t && typeof t.as == "string" ? t.as : "script", i = "link[rel=\"modulepreload\"][as=\"" + sn(r) + "\"][href=\"" + sn(e) + "\"]", a = i;
			switch (r) {
				case "audioworklet":
				case "paintworklet":
				case "serviceworker":
				case "sharedworker":
				case "worker":
				case "script": a = Rm(e);
			}
			if (!vm.has(a) && (e = w({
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
				r = n.createElement("link"), np(r, "link", e), Ht(r), n.head.appendChild(r);
			}
		}
	}
	function Am(e, t, n) {
		xm.S(e, t, n);
		var r = wm;
		if (r && e) {
			var i = Vt(r).hoistableStyles, a = Pm(e);
			t ||= "default";
			var o = i.get(a);
			if (!o) {
				var s = {
					loading: 0,
					preload: null
				};
				if (o = r.querySelector(Fm(a))) s.loading = 5;
				else {
					e = w({
						rel: "stylesheet",
						href: e,
						"data-precedence": t
					}, n), (n = vm.get(a)) && Hm(e, n);
					var c = o = r.createElement("link");
					Ht(c), np(c, "link", e), c._p = new Promise(function(e, t) {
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
			var r = Vt(n).hoistableScripts, i = Rm(e), a = r.get(i);
			a || (a = n.querySelector(zm(i)), a || (e = w({
				src: e,
				async: !0
			}, t), (t = vm.get(i)) && Um(e, t), a = n.createElement("script"), Ht(a), np(a, "link", e), n.head.appendChild(a)), a = {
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
			var r = Vt(n).hoistableScripts, i = Rm(e), a = r.get(i);
			a || (a = n.querySelector(zm(i)), a || (e = w({
				src: e,
				async: !0,
				type: "module"
			}, t), (t = vm.get(i)) && Um(e, t), a = n.createElement("script"), Ht(a), np(a, "link", e), n.head.appendChild(a)), a = {
				type: "script",
				instance: a,
				count: 1,
				state: null
			}, r.set(i, a));
		}
	}
	function Nm(e, t, n, r) {
		var a = (a = je.current) ? bm(a) : null;
		if (!a) throw Error(i(446));
		switch (e) {
			case "meta":
			case "title": return null;
			case "style": return typeof n.precedence == "string" && typeof n.href == "string" ? (n = Pm(n.href), t = Vt(a).hoistableStyles, r = t.get(n), r || (r = {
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
					var o = Vt(a).hoistableStyles, s = o.get(e);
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
			case "script": return t = n.async, n = n.src, typeof n == "string" && t && typeof t != "function" && typeof t != "symbol" ? (n = Rm(n), t = Vt(a).hoistableScripts, r = t.get(n), r || (r = {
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
		return "href=\"" + sn(e) + "\"";
	}
	function Fm(e) {
		return "link[rel=\"stylesheet\"][" + e + "]";
	}
	function Im(e) {
		return w({}, e, {
			"data-precedence": e.precedence,
			precedence: null
		});
	}
	function Lm(e, t, n, r) {
		if (t = e.querySelector("link[rel=\"preload\"][as=\"style\"][" + t + "]")) {
			if (!0 !== t[It]) {
				r.loading = 1;
				return;
			}
		} else t = e.createElement("link"), t[It] = !0, t.onload = t.onerror = Ut.bind(null, t), np(t, "link", n), Ht(t), e.head.appendChild(t);
		r.preload = t, t.addEventListener("load", function() {
			return r.loading |= 1;
		}), t.addEventListener("error", function() {
			return r.loading |= 2;
		});
	}
	function Rm(e) {
		return "[src=\"" + sn(e) + "\"]";
	}
	function zm(e) {
		return "script[async]" + e;
	}
	function Bm(e, t, n) {
		if (t.count++, t.instance === null) switch (t.type) {
			case "style":
				var r = e.querySelector("style[data-href~=\"" + sn(n.href) + "\"]");
				if (r) return t.instance = r, Ht(r), r;
				var a = w({}, n, {
					"data-href": n.href,
					"data-precedence": n.precedence,
					href: null,
					precedence: null
				});
				return r = (e.ownerDocument || e).createElement("style"), Ht(r), np(r, "style", a), Vm(r, n.precedence, e), t.instance = r;
			case "stylesheet":
				a = Pm(n.href);
				var o = e.querySelector(Fm(a));
				if (o) return t.state.loading |= 4, t.instance = o, Ht(o), o;
				r = Im(n), (a = vm.get(a)) && Hm(r, a), o = (e.ownerDocument || e).createElement("link"), Ht(o);
				var s = o;
				return s._p = new Promise(function(e, t) {
					s.onload = e, s.onerror = t;
				}), np(o, "link", r), t.state.loading |= 4, Vm(o, n.precedence, e), t.instance = o;
			case "script": return o = Rm(n.src), (a = e.querySelector(zm(o))) ? (t.instance = a, Ht(a), a) : (r = n, (a = vm.get(o)) && (r = w({}, n), Um(r, a)), e = e.ownerDocument || e, a = e.createElement("script"), Ht(a), np(a, "link", r), e.head.appendChild(a), t.instance = a);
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
			if (!(a[Ft] || a[Ot] || e === "link" && a.getAttribute("rel") === "stylesheet") && a.namespaceURI !== "http://www.w3.org/2000/svg") {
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
					t = a._p, typeof t == "object" && t && typeof t.then == "function" && (e.count++, e = nh.bind(e), t.then(e, e)), n.state.loading |= 4, n.instance = a, Ht(a);
					return;
				}
				a = t.ownerDocument || t, r = Im(r), (i = vm.get(i)) && Hm(r, i), a = a.createElement("link"), Ht(a);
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
		$$typeof: le,
		Provider: null,
		Consumer: null,
		_currentValue: Te,
		_currentValue2: Te,
		_threadCount: 0
	};
	function ch(e, t, n, r, i, a, o, s, c) {
		this.tag = 1, this.containerInfo = e, this.pingCache = this.current = this.pendingChildren = null, this.timeoutHandle = -1, this.callbackNode = this.next = this.pendingContext = this.context = this.cancelPendingCommit = null, this.callbackPriority = 0, this.expirationTimes = _t(-1), this.entangledLanes = this.shellSuspendCounter = this.errorRecoveryDisabledLanes = this.expiredLanes = this.warmLanes = this.pingedLanes = this.suspendedLanes = this.pendingLanes = 0, this.entanglements = _t(0), this.hiddenUpdates = _t(null), this.identifierPrefix = r, this.onUncaughtError = i, this.onCaughtError = a, this.onRecoverableError = o, this.pooledCache = null, this.pooledCacheLanes = 0, this.formState = c, this.transitionTypes = null, this.incompleteTransitions = /* @__PURE__ */ new Map();
	}
	function lh(e, t, n, r, i, a, o, s, c, l, u, d) {
		return e = new ch(e, t, n, o, c, l, u, d, s), t = 1, !0 === a && (t |= 24), a = Mi(3, null, null, t), e.current = a, a.stateNode = e, t = ja(), t.refCount++, e.pooledCache = t, t.refCount++, a.memoizedState = {
			element: r,
			isDehydrated: n,
			cache: t
		}, mo(a), e;
	}
	function uh(e) {
		return e ? e = Ai : Ai;
	}
	function dh(e, t, n, r, i, a) {
		i = uh(i), r.context === null ? r.context = i : r.pendingContext = i, r = go(t), r.payload = { element: n }, a = a === void 0 ? null : a, a !== null && (r.callback = a), n = _o(e, r, t), n !== null && (Pd(n, e, t), vo(n, e, t));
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
			var t = Di(e, 67108864);
			t !== null && Pd(t, e, 67108864), ph(e, 67108864);
		}
	}
	function hh(e) {
		if (e.tag === 13 || e.tag === 31) {
			var t = jd();
			t = Ct(t);
			var n = Di(e, t);
			n !== null && Pd(n, e, t), ph(e, t);
		}
	}
	var gh = !0;
	function _h(e, t, n, r) {
		var i = E.T;
		E.T = null;
		var a = D.p;
		try {
			D.p = 2, yh(e, t, n, r);
		} finally {
			D.p = a, E.T = i;
		}
	}
	function vh(e, t, n, r) {
		var i = E.T;
		E.T = null;
		var a = D.p;
		try {
			D.p = 8, yh(e, t, n, r);
		} finally {
			D.p = a, E.T = i;
		}
	}
	function yh(e, t, n, r) {
		if (gh) {
			var i = bh(r);
			if (i === null) Kf(e, t, r, xh, n), Mh(e, r);
			else if (Ph(i, e, t, n, r)) r.stopPropagation();
			else if (Mh(e, r), t & 4 && -1 < jh.indexOf(e)) {
				for (; i !== null;) {
					var a = zt(i);
					if (a !== null) switch (a.tag) {
						case 3:
							if (a = a.stateNode, a.current.memoizedState.isDehydrated) {
								var o = dt(a.pendingLanes);
								if (o !== 0) {
									var s = a;
									for (s.pendingLanes |= 2, s.entangledLanes |= 2; o;) {
										var c = 1 << 31 - it(o);
										s.entanglements[1] |= c, o &= ~c;
									}
									Ef(a), !(K & 6) && (gd = Je() + 500, Df(0, !1));
								}
							}
							break;
						case 31:
						case 13: s = Di(a, 2), s !== null && Pd(s, a, 2), zd(), ph(a, 2);
					}
					if (a = bh(r), a === null && Kf(e, t, r, xh, n), a === i) break;
					i = a;
				}
				i !== null && r.stopPropagation();
			} else Kf(e, t, r, null, n);
		}
	}
	function bh(e) {
		return e = wn(e), Sh(e);
	}
	var xh = null;
	function Sh(e) {
		if (xh = null, e = Rt(e), e !== null) {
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
			case "message": switch (j()) {
				case Ye: return 2;
				case M: return 8;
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
		}, t !== null && (t = zt(t), t !== null && mh(t)), e) : (e.eventSystemFlags |= r, t = e.targetContainers, i !== null && t.indexOf(i) === -1 && t.push(i), e);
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
		var t = Rt(e.target);
		if (t !== null) {
			var n = o(t);
			if (n !== null) {
				if (t = n.tag, t === 13) {
					if (t = s(n), t !== null) {
						e.blockedOn = t, Et(e.priority, function() {
							hh(n);
						});
						return;
					}
				} else if (t === 31) {
					if (t = c(n), t !== null) {
						e.blockedOn = t, Et(e.priority, function() {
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
				Cn = r, n.target.dispatchEvent(r), Cn = null;
			} else return t = zt(n), t !== null && mh(t), e.blockedOn = n, !1;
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
				var a = zt(n);
				a !== null && (e.splice(t, 3), t -= 3, ec(a, {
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
			var i = n[r], a = n[r + 1], o = i[kt] || null;
			if (typeof a == "function") o || Vh(n);
			else if (o) {
				var s = null;
				if (a && a.hasAttribute("formAction")) {
					if (i = a, o = a[kt] || null) s = o.formAction;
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
			dh(e.current, 2, null, e, null, null), zd(), t[At] = null;
		}
	};
	function Gh(e) {
		this._internalRoot = e;
	}
	Gh.prototype.unstable_scheduleHydration = function(e) {
		if (e) {
			var t = Tt();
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
	D.findDOMNode = function(e) {
		var t = e._reactInternals;
		if (t === void 0) throw typeof e.render == "function" ? Error(i(188)) : (e = Object.keys(e).join(","), Error(i(268, e)));
		return e = d(t), e = e === null ? null : p(e), e = e === null ? null : e.stateNode;
	};
	var qh = {
		bundleType: 0,
		version: "19.3.1",
		rendererPackageName: "react-dom",
		currentDispatcherRef: E,
		reconcilerVersion: "19.3.1"
	};
	if (typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ < "u") {
		var Jh = __REACT_DEVTOOLS_GLOBAL_HOOK__;
		if (!Jh.isDisabled && Jh.supportsFiber) try {
			tt = Jh.inject(qh), nt = Jh;
		} catch {}
	}
	e.createRoot = function(e, t) {
		if (!a(e)) throw Error(i(299));
		var n = !1, r = "", o = Cc, s = wc, c = Tc;
		return t != null && (!0 === t.unstable_strictMode && (n = !0), t.identifierPrefix !== void 0 && (r = t.identifierPrefix), t.onUncaughtError !== void 0 && (o = t.onUncaughtError), t.onCaughtError !== void 0 && (s = t.onCaughtError), t.onRecoverableError !== void 0 && (c = t.onRecoverableError)), t = lh(e, 1, !1, null, null, n, r, null, o, s, c, Uh), e[At] = t.current, Wf(e), new Wh(t);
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
}, b = (...e) => e.filter((e, t, n) => !!e && e.trim() !== "" && n.indexOf(e) === t).join(" ").trim(), x = (e) => {
	for (let t in e) if (t.startsWith("aria-") || t === "role" || t === "title") return !0;
}, ee = {
	xmlns: "http://www.w3.org/2000/svg",
	width: 24,
	height: 24,
	viewBox: "0 0 24 24",
	fill: "none",
	stroke: "currentColor",
	strokeWidth: 2,
	strokeLinecap: "round",
	strokeLinejoin: "round"
}, S = /* @__PURE__ */ c(u()), te = (0, S.forwardRef)(({ color: e = "currentColor", size: t = 24, strokeWidth: n = 2, absoluteStrokeWidth: r, className: i = "", children: a, iconNode: o, ...s }, c) => (0, S.createElement)("svg", {
	ref: c,
	...ee,
	width: t,
	height: t,
	stroke: e,
	strokeWidth: r ? Number(n) * 24 / Number(t) : n,
	className: b("lucide", i),
	...!a && !x(s) && { "aria-hidden": "true" },
	...s
}, [...o.map(([e, t]) => (0, S.createElement)(e, t)), ...Array.isArray(a) ? a : [a]])), C = (e, t) => {
	let n = (0, S.forwardRef)(({ className: n, ...r }, i) => (0, S.createElement)(te, {
		ref: i,
		iconNode: t,
		className: b(`lucide-${_(y(e))}`, `lucide-${e}`, n),
		...r
	}));
	return n.displayName = y(e), n;
}, ne = C("arrow-down", [["path", {
	d: "M12 5v14",
	key: "s699le"
}], ["path", {
	d: "m19 12-7 7-7-7",
	key: "1idqje"
}]]), w = C("arrow-left", [["path", {
	d: "m12 19-7-7 7-7",
	key: "1l729n"
}], ["path", {
	d: "M19 12H5",
	key: "x3x0zl"
}]]), T = C("arrow-up-right", [["path", {
	d: "M7 7h10v10",
	key: "1tivn9"
}], ["path", {
	d: "M7 17 17 7",
	key: "1vkiza"
}]]), re = C("arrow-up", [["path", {
	d: "m5 12 7-7 7 7",
	key: "hav0vg"
}], ["path", {
	d: "M12 19V5",
	key: "x0mq9r"
}]]), ie = C("book-open", [["path", {
	d: "M12 7v14",
	key: "1akyts"
}], ["path", {
	d: "M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z",
	key: "ruj8y"
}]]), ae = C("briefcase", [["path", {
	d: "M16 20V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16",
	key: "jecpp"
}], ["rect", {
	width: "20",
	height: "14",
	x: "2",
	y: "6",
	rx: "2",
	key: "i6l2r4"
}]]), oe = C("check", [["path", {
	d: "M20 6 9 17l-5-5",
	key: "1gmf2c"
}]]), se = C("chevron-down", [["path", {
	d: "m6 9 6 6 6-6",
	key: "qrunsl"
}]]), ce = C("columns-2", [["rect", {
	width: "18",
	height: "18",
	x: "3",
	y: "3",
	rx: "2",
	key: "afitv7"
}], ["path", {
	d: "M12 3v18",
	key: "108xh3"
}]]), le = C("copy", [["rect", {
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
}]]), ue = C("crosshair", [
	["circle", {
		cx: "12",
		cy: "12",
		r: "10",
		key: "1mglay"
	}],
	["line", {
		x1: "22",
		x2: "18",
		y1: "12",
		y2: "12",
		key: "l9bcsi"
	}],
	["line", {
		x1: "6",
		x2: "2",
		y1: "12",
		y2: "12",
		key: "13hhkx"
	}],
	["line", {
		x1: "12",
		x2: "12",
		y1: "6",
		y2: "2",
		key: "10w3f3"
	}],
	["line", {
		x1: "12",
		x2: "12",
		y1: "22",
		y2: "18",
		key: "15g9kq"
	}]
]), de = C("download", [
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
]), fe = C("external-link", [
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
]), pe = C("eye-off", [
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
]), me = C("eye", [["path", {
	d: "M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0",
	key: "1nclc0"
}], ["circle", {
	cx: "12",
	cy: "12",
	r: "3",
	key: "1v7zrd"
}]]), he = C("folder-check", [["path", {
	d: "M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z",
	key: "1kt360"
}], ["path", {
	d: "m9 13 2 2 4-4",
	key: "6343dt"
}]]), ge = C("folder-kanban", [
	["path", {
		d: "M4 20h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.93a2 2 0 0 1-1.66-.9l-.82-1.2A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13c0 1.1.9 2 2 2Z",
		key: "1fr9dc"
	}],
	["path", {
		d: "M8 10v4",
		key: "tgpxqk"
	}],
	["path", {
		d: "M12 10v2",
		key: "hh53o1"
	}],
	["path", {
		d: "M16 10v6",
		key: "1d6xys"
	}]
]), _e = C("funnel", [["path", {
	d: "M10 20a1 1 0 0 0 .553.895l2 1A1 1 0 0 0 14 21v-7a2 2 0 0 1 .517-1.341L21.74 4.67A1 1 0 0 0 21 3H3a1 1 0 0 0-.742 1.67l7.225 7.989A2 2 0 0 1 10 14z",
	key: "sc7q7i"
}]]), ve = C("git-branch", [
	["line", {
		x1: "6",
		x2: "6",
		y1: "3",
		y2: "15",
		key: "17qcm7"
	}],
	["circle", {
		cx: "18",
		cy: "6",
		r: "3",
		key: "1h7g24"
	}],
	["circle", {
		cx: "6",
		cy: "18",
		r: "3",
		key: "fqmcym"
	}],
	["path", {
		d: "M18 9a9 9 0 0 1-9 9",
		key: "n2h4wq"
	}]
]), ye = C("hand", [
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
]), be = C("layers", [
	["path", {
		d: "M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z",
		key: "zw3jo"
	}],
	["path", {
		d: "M2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 12",
		key: "1wduqc"
	}],
	["path", {
		d: "M2 17a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 17",
		key: "kqbvx6"
	}]
]), xe = C("link-2", [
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
]), Se = C("lock-open", [["rect", {
	width: "18",
	height: "11",
	x: "3",
	y: "11",
	rx: "2",
	ry: "2",
	key: "1w4ew1"
}], ["path", {
	d: "M7 11V7a5 5 0 0 1 9.9-1",
	key: "1mm8w8"
}]]), Ce = C("lock", [["rect", {
	width: "18",
	height: "11",
	x: "3",
	y: "11",
	rx: "2",
	ry: "2",
	key: "1w4ew1"
}], ["path", {
	d: "M7 11V7a5 5 0 0 1 10 0v4",
	key: "fwvmzm"
}]]), we = C("maximize-2", [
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
]), E = C("message-square", [["path", {
	d: "M22 17a2 2 0 0 1-2 2H6.828a2 2 0 0 0-1.414.586l-2.202 2.202A.71.71 0 0 1 2 21.286V5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2z",
	key: "18887p"
}]]), D = C("minimize-2", [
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
]), Te = C("minus", [["path", {
	d: "M5 12h14",
	key: "1ays0h"
}]]), Ee = C("mouse-pointer-2", [["path", {
	d: "M4.037 4.688a.495.495 0 0 1 .651-.651l16 6.5a.5.5 0 0 1-.063.947l-6.124 1.58a2 2 0 0 0-1.438 1.435l-1.579 6.126a.5.5 0 0 1-.947.063z",
	key: "edeuup"
}]]), De = C("panel-left-close", [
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
]), Oe = C("panel-left-open", [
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
]), O = C("panel-right-close", [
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
]), k = C("panel-right-open", [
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
]), ke = C("plus", [["path", {
	d: "M5 12h14",
	key: "1ays0h"
}], ["path", {
	d: "M12 5v14",
	key: "s699le"
}]]), Ae = C("printer", [
	["path", {
		d: "M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2",
		key: "143wyd"
	}],
	["path", {
		d: "M6 9V3a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v6",
		key: "1itne7"
	}],
	["rect", {
		x: "6",
		y: "14",
		width: "12",
		height: "8",
		rx: "1",
		key: "1ue0tg"
	}]
]), je = C("route", [
	["circle", {
		cx: "6",
		cy: "19",
		r: "3",
		key: "1kj8tv"
	}],
	["path", {
		d: "M9 19h8.5a3.5 3.5 0 0 0 0-7h-11a3.5 3.5 0 0 1 0-7H15",
		key: "1d8sl"
	}],
	["circle", {
		cx: "18",
		cy: "5",
		r: "3",
		key: "gq8acd"
	}]
]), Me = C("search", [["path", {
	d: "m21 21-4.34-4.34",
	key: "14j7rj"
}], ["circle", {
	cx: "11",
	cy: "11",
	r: "8",
	key: "4ej97u"
}]]), Ne = C("send", [["path", {
	d: "M14.536 21.686a.5.5 0 0 0 .937-.024l6.5-19a.496.496 0 0 0-.635-.635l-19 6.5a.5.5 0 0 0-.024.937l7.93 3.18a2 2 0 0 1 1.112 1.11z",
	key: "1ffxy3"
}], ["path", {
	d: "m21.854 2.147-10.94 10.939",
	key: "12cjpa"
}]]), Pe = C("sliders-horizontal", [
	["path", {
		d: "M10 5H3",
		key: "1qgfaw"
	}],
	["path", {
		d: "M12 19H3",
		key: "yhmn1j"
	}],
	["path", {
		d: "M14 3v4",
		key: "1sua03"
	}],
	["path", {
		d: "M16 17v4",
		key: "1q0r14"
	}],
	["path", {
		d: "M21 12h-9",
		key: "1o4lsq"
	}],
	["path", {
		d: "M21 19h-5",
		key: "1rlt1p"
	}],
	["path", {
		d: "M21 5h-7",
		key: "1oszz2"
	}],
	["path", {
		d: "M8 10v4",
		key: "tgpxqk"
	}],
	["path", {
		d: "M8 12H3",
		key: "a7s4jb"
	}]
]), Fe = C("trash-2", [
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
]), A = C("triangle-alert", [
	["path", {
		d: "m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3",
		key: "wmoenq"
	}],
	["path", {
		d: "M12 9v4",
		key: "juzpu7"
	}],
	["path", {
		d: "M12 17h.01",
		key: "p32p05"
	}]
]), Ie = C("upload", [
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
]), Le = C("x", [["path", {
	d: "M18 6 6 18",
	key: "1bl5f8"
}], ["path", {
	d: "m6 6 12 12",
	key: "d8bk6v"
}]]), Re = C("zoom-in", [
	["circle", {
		cx: "11",
		cy: "11",
		r: "8",
		key: "4ej97u"
	}],
	["line", {
		x1: "21",
		x2: "16.65",
		y1: "21",
		y2: "16.65",
		key: "13gj7c"
	}],
	["line", {
		x1: "11",
		x2: "11",
		y1: "8",
		y2: "14",
		key: "1vmskp"
	}],
	["line", {
		x1: "8",
		x2: "14",
		y1: "11",
		y2: "11",
		key: "durymu"
	}]
]), ze = C("zoom-out", [
	["circle", {
		cx: "11",
		cy: "11",
		r: "8",
		key: "4ej97u"
	}],
	["line", {
		x1: "21",
		x2: "16.65",
		y1: "21",
		y2: "16.65",
		key: "13gj7c"
	}],
	["line", {
		x1: "8",
		x2: "14",
		y1: "11",
		y2: "11",
		key: "durymu"
	}]
]), Be = g(), Ve = [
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
function He(e) {
	return Ve.find((t) => t.id === e) || Ve[0];
}
// src/services/aiProviderConfig.ts
var Ue = "career_engine_ai_provider_v1", We = "http://localhost:11434";
function Ge(e) {
	let t = (e || "").trim();
	return t ? t.replace(/\/+$/, "") : We;
}
var Ke = {
	provider: "ollama",
	ollamaBaseUrl: We,
	ollamaApiKey: "",
	ollamaModel: "gpt-oss:20b",
	availableOllamaModels: []
};
function qe(e) {
	if (!e || typeof e != "object") return { ...Ke };
	let t = e.provider && [
		"gemini",
		"ollama",
		"openai",
		"openrouter",
		"anthropic",
		"custom"
	].includes(e.provider) ? e.provider : "ollama", n = He(t), r = Ge(typeof e.ollamaBaseUrl == "string" && e.ollamaBaseUrl.trim() ? e.ollamaBaseUrl : n.defaultBaseUrl || "http://localhost:11434"), i = typeof e.ollamaApiKey == "string" ? e.ollamaApiKey : "", a = Array.isArray(e.availableOllamaModels) ? Array.from(new Set(e.availableOllamaModels.filter((e) => typeof e == "string" && e.trim().length > 0).map((e) => e.trim()))) : [];
	return {
		provider: t,
		ollamaBaseUrl: r,
		ollamaApiKey: i,
		ollamaModel: typeof e.ollamaModel == "string" && e.ollamaModel.trim() ? e.ollamaModel.trim() : n.defaultModel,
		availableOllamaModels: a
	};
}
function Je() {
	try {
		if (typeof localStorage > "u") return { ...Ke };
		let e = localStorage.getItem(Ue);
		return e ? qe(JSON.parse(e)) : { ...Ke };
	} catch {
		return { ...Ke };
	}
}
var j = Je();
j.provider, j.provider === "gemini" || j.ollamaModel;
var Ye = /* @__PURE__ */ new Set();
function M() {
	let e = Je();
	return JSON.stringify(e) !== JSON.stringify(j) && (j = e, Ye.forEach((e) => e(j))), j;
}
typeof window < "u" && window.addEventListener("storage", (e) => {
	e.key === "career_engine_ai_provider_v1" && M();
});
function Xe(e) {
	let t = He(e.provider), n = e.ollamaModel.trim() || t.defaultModel || "No model";
	return {
		providerName: t.name,
		modelName: n,
		fullLabel: `${t.name.split(" ")[0]} • ${n}`
	};
}
// src/core/shared/aiCompletion.ts
var Ze = {
	maxCallsPerSession: 12,
	timeoutMs: 8e3
}, Qe = 0, $e = 0, et = 0, tt = 0, nt = 0, rt = 0;
function it() {
	let e = Je(), t = Xe(e), n = e.provider === "ollama" && !!e.ollamaBaseUrl?.trim() || (e.provider === "openai" || e.provider === "openrouter" || e.provider === "custom") && !!e.ollamaBaseUrl?.trim() && !!e.ollamaApiKey?.trim();
	return {
		provider: e.provider,
		model: e.ollamaModel || "unconfigured",
		label: t.fullLabel,
		configured: n
	};
}
async function at(e, t, n, r) {
	if (typeof window > "u" || typeof fetch != "function" || !it().configured) return null;
	if (r?.signal?.aborted) return nt += 1, (/* @__PURE__ */ new Date()).toISOString(), r.roleLabel && `${r.roleLabel}`, null;
	if (!r?.bypassBudget && Qe >= Ze.maxCallsPerSession) return rt += 1, et += 1, (/* @__PURE__ */ new Date()).toISOString(), `${Ze.maxCallsPerSession}${Ze.maxCallsPerSession}`, null;
	let i = Math.max(100, Math.min(3e4, typeof n == "number" && Number.isFinite(n) ? n : Ze.timeoutMs)), a = Je(), o = Xe(a).fullLabel, s = new AbortController(), c = !1, l = !1, u = () => {
		l = !0, s.abort();
	};
	r?.signal && r.signal.addEventListener("abort", u, { once: !0 });
	let d = window.setTimeout(() => {
		c = !0, s.abort();
	}, i), f = Date.now();
	r?.bypassBudget || (Qe += 1), new Date(f).toISOString();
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
			return i.ok ? (n = (await i.json()).message?.content?.trim()) ? ($e += 1, {
				text: n,
				providerLabel: o,
				latencyMs: c
			}) : (et += 1, `${a.provider}`, null) : (et += 1, `${i.status}${a.provider}`, null);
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
			return i.ok ? (n = (await i.json()).choices?.[0]?.message?.content?.trim()) ? ($e += 1, {
				text: n,
				providerLabel: o,
				latencyMs: c
			}) : (et += 1, `${a.provider}`, null) : (et += 1, `${i.status}${a.provider}`, null);
		}
		return null;
	} catch (e) {
		return Math.max(1, Date.now() - f), l || r?.signal?.aborted ? (nt += 1, r?.roleLabel && `${r.roleLabel}`) : c ? (tt += 1, et += 1, `${i}${r?.roleLabel || a.provider}`) : (et += 1, e instanceof Error && e.message.slice(0, 220)), null;
	} finally {
		window.clearTimeout(d), r?.signal && r.signal.removeEventListener("abort", u);
	}
}
// src/interview/seedKnowledge.ts
var ot = "# 2026 Job Problem\n\n**Status:** Open — working document  \n**Created:** December 10, 2026  \n**Category:** Career, employment and financial stability\n\n## 01 — Problem statement\n\nI need to establish a reliable source of income while transitioning toward a career that aligns with my long-term interests in architecture, design and art. My previous CAD and drafting experience provides a professional foundation, but I want my next career move to support both financial stability and creative development.\n\n## 02 — Current challenges\n\n- Limited transportation restricts access to on-site employment.\n- Remote positions that do not require a completed portfolio are a priority.\n- My design portfolio still requires development and refinement.\n- My architecture education is currently paused.\n- I need to balance immediate employment with long-term career alignment.\n- I need a consistent system for identifying, applying to and following up on suitable positions.\n\n## 03 — Existing strengths\n\n- Professional CAD and drafting experience.\n- Experience with AutoCAD, Civil 3D, Revit and design visualization tools.\n- Architectural education and ongoing independent design projects.\n- Ability to develop technical drawings, digital prototypes and structured design documentation.\n\n## 04 — Employment strategy\n\n| Path | Purpose | Priority |\n| --- | --- | --- |\n| Immediate employment | Establish consistent income | High |\n| Remote CAD and technical drafting | Leverage existing professional experience | High |\n| Architecture and design positions | Build a career aligned with long-term goals | High |\n| Contract and freelance work | Develop additional income opportunities | Medium |\n| Portfolio development | Improve access to design-focused positions | High |\n| Education and skills development | Strengthen future qualifications | Ongoing |\n\n## 05 — Action plan\n\n- [ ] Define minimum acceptable pay and monthly income requirements.\n- [ ] Identify remote positions that do not require a portfolio.\n- [ ] Prepare targeted resumes for technical and design-focused roles.\n- [ ] Create an organized application and follow-up tracker.\n- [ ] Reconnect with relevant recruiters and professional contacts.\n- [ ] Complete priority portfolio revisions.\n- [ ] Identify transferable skills and training gaps.\n- [ ] Review employment progress weekly and adjust the strategy.\n\n## 06 — Application tracker\n\n| Company | Position | Work arrangement | Pay | Date applied | Status | Next action |\n| --- | --- | --- | --- | --- | --- | --- |\n| | | | | | | |\n\n## 07 — Unresolved questions\n\n- What is the minimum income necessary for financial stability?\n- Which positions offer the best balance of accessibility, pay and career development?\n- Which portfolio projects should be completed first?\n- What employment compromises are acceptable temporarily?\n\n## 08 — Progress log\n\n| Date | Update | Decision / next step |\n| --- | --- | --- |\n| 2026-12-10 | Initial problem document created | Review and refine priorities |\n| 2026-12-10 | General remote job checklist added | Assess readiness and mark completed items |\n\n## 09 — Additional notes\n\n<!-- Add employment obstacles, recruiter feedback, personal observations and potential solutions here. -->\n\n## 10 — Remote job: general requirements checklist\n\nThis checklist tracks general remote employment readiness. Items are not universal hiring requirements; portfolios, certifications, websites and specialized equipment depend on the position. Some employers provide equipment.\n\n### 10.01 — Professional documents\n\n- [ ] Updated resume\n- [ ] General cover letter template\n- [ ] Professional references\n- [ ] Employment history\n- [ ] Education history\n- [ ] Certifications and licenses\n- [ ] Professional portfolio (if required)\n- [ ] Work samples (if required)\n- [ ] Salary expectations\n\n### 10.02 — Professional identity\n\n- [ ] Updated LinkedIn profile\n- [ ] Professional email address\n- [ ] Professional profile picture\n- [ ] Professional biography\n- [ ] Personal website (optional)\n- [ ] Consistent professional information across platforms\n\n### 10.03 — Hardware and workspace\n\n- [ ] Reliable computer\n- [ ] Reliable internet connection\n- [ ] Webcam\n- [ ] Microphone or headset\n- [ ] Quiet workspace\n- [ ] Comfortable desk and chair\n- [ ] Adequate lighting\n- [ ] Backup internet connection (optional)\n- [ ] Secondary monitor (optional)\n\n### 10.04 — Software and technical skills\n\n- [ ] Microsoft Office\n- [ ] Google Workspace\n- [ ] Microsoft Teams\n- [ ] Zoom\n- [ ] Slack\n- [ ] PDF editing and management\n- [ ] Cloud file management\n- [ ] Screen-sharing capabilities\n- [ ] Basic computer troubleshooting\n- [ ] Password manager\n- [ ] Multifactor authentication\n\n### 10.05 — Professional skills\n\n- [ ] Written communication\n- [ ] Verbal communication\n- [ ] Time management\n- [ ] Independent problem-solving\n- [ ] Task prioritization\n- [ ] Remote collaboration\n- [ ] Digital organization\n- [ ] Meeting etiquette\n- [ ] Ability to work independently\n\n### 10.06 — Job search infrastructure\n\n- [ ] Job board accounts\n- [ ] Job application tracker\n- [ ] Target company list\n- [ ] Target position list\n- [ ] Job search keywords\n- [ ] Job alerts\n- [ ] Recruiter contact list\n- [ ] Application follow-up system\n- [ ] Resume customization system\n- [ ] Company research system\n\n### 10.07 — Interview preparation\n\n- [ ] Professional introduction\n- [ ] Common interview answers\n- [ ] Employment gap explanation (if applicable)\n- [ ] Previous employment departure explanation\n- [ ] Professional accomplishments\n- [ ] Examples of problem-solving\n- [ ] Salary negotiation preparation\n- [ ] Questions for employers\n- [ ] Interview follow-up templates\n- [ ] Technical assessment preparation\n\n### 10.08 — Employment documentation\n\n- [ ] Government-issued identification\n- [ ] Employment authorization\n- [ ] Documents required for employment eligibility verification\n- [ ] Banking information for direct deposit\n- [ ] Tax documentation\n- [ ] Background check information\n- [ ] Secure document storage\n\nKeep sensitive documents and banking details outside this Markdown file. Provide them only through verified, secure employer onboarding channels when appropriate.\n\n### 10.09 — Employment requirements and preferences\n\n- [ ] Minimum acceptable salary\n- [ ] Preferred salary\n- [ ] Full-time or part-time preference\n- [ ] Contract or permanent employment preference\n- [ ] Working hours availability\n- [ ] Time zone compatibility\n- [ ] State residency eligibility\n- [ ] Benefits requirements\n- [ ] Equipment requirements\n- [ ] Travel restrictions\n- [ ] Fully remote versus hybrid preference\n\n### 10.10 — Financial preparation\n\n- [ ] Monthly living expense calculation\n- [ ] Minimum required monthly income\n- [ ] Emergency budget\n- [ ] Financial runway calculation\n- [ ] Temporary income alternatives\n- [ ] Employment transition budget\n\n### 10.11 — Job search performance tracking\n\n- [ ] Applications submitted\n- [ ] Employer responses\n- [ ] Rejections\n- [ ] Interviews scheduled\n- [ ] Interviews completed\n- [ ] Offers received\n- [ ] Application response rate\n- [ ] Interview conversion rate\n- [ ] Weekly performance review\n- [ ] Employment barriers identified\n\n## 11 — Remote Work: Professional Personality Framework\n\nThe goal is to develop professional habits that demonstrate reliability, independence, communication, and accountability without constant supervision—not to change your entire personality.\n\n### 11.01 — Core personality traits\n\n| Trait | Professional behavior |\n|---|---|\n| Self-discipline | Work effectively without supervision. |\n| Reliability | Consistently deliver what you promise. |\n| Accountability | Take responsibility for your decisions and mistakes. |\n| Independence | Solve problems independently while knowing when to ask for help. |\n| Adaptability | Adjust to changing requirements and priorities. |\n| Patience | Handle delays, feedback, and uncertainty. |\n| Initiative | Identify problems and opportunities proactively. |\n| Integrity | Communicate honestly about progress and limitations. |\n| Curiosity | Continuously develop knowledge and skills. |\n| Consistency | Maintain a dependable standard of performance. |\n\n### 11.02 — Communication personality\n\n- [ ] Communicate clearly and professionally.\n- [ ] Provide progress updates without being asked.\n- [ ] Ask specific and meaningful questions.\n- [ ] Accept constructive criticism.\n- [ ] Communicate disagreements respectfully.\n- [ ] Explain technical information simply.\n- [ ] Listen before responding.\n- [ ] Report problems before they become critical.\n- [ ] Respect other people's time.\n- [ ] Maintain appropriate professional boundaries.\n\n### 11.03 — Emotional management\n\n- [ ] Remain professional under pressure.\n- [ ] Manage frustration constructively.\n- [ ] Separate personal feelings from professional decisions.\n- [ ] Avoid making impulsive decisions.\n- [ ] Handle rejection constructively.\n- [ ] Accept that not every task will be interesting.\n- [ ] Manage uncertainty.\n- [ ] Recognize when assistance is needed.\n- [ ] Maintain healthy work-life boundaries.\n\n### 11.04 — Work ethic\n\n- [ ] Start work on time.\n- [ ] Meet deadlines.\n- [ ] Document completed work.\n- [ ] Verify work before submission.\n- [ ] Maintain organized files.\n- [ ] Follow established procedures.\n- [ ] Manage distractions.\n- [ ] Complete tasks before pursuing unrelated ideas.\n- [ ] Continuously improve workflows.\n- [ ] Maintain quality without unnecessary perfectionism.\n\n### 11.05 — Professional personality balance\n\n| Avoid | Develop instead |\n|---|---|\n| Perfectionism | Quality with efficiency |\n| Overthinking | Structured decision-making |\n| Isolation | Independent work with collaboration |\n| Defensiveness | Constructive discussion |\n| Impulsiveness | Intentional decision-making |\n| Excessive compliance | Professional assertiveness |\n| Overworking | Sustainable productivity |\n| Constant reassurance seeking | Confidence supported by evidence |\n| Rigid thinking | Adaptability |\n| Silent frustration | Professional communication |\n\n### 11.06 — Professional archetypes\n\n| Archetype | Primary strengths | Suitable fields |\n|---|---|---|\n| The Analyst | Logical, observant, precise | Data, research, quality assurance |\n| The Designer | Creative, intentional, detail-oriented | Product design, architecture, CAD |\n| The Operator | Organized, consistent, efficient | Administration, operations |\n| The Engineer | Technical, resourceful, systematic | Engineering, IT, development |\n| The Communicator | Articulate, responsive, empathetic | Customer support, recruiting |\n| The Strategist | Analytical, forward-thinking, decisive | Business, planning, management |\n| The Specialist | Focused, knowledgeable, dependable | Technical documentation, drafting |\n\n### 11.07 — Recommended professional identity\n\n**The Designer + The Engineer + The Analyst**\n\nBased on interests in architecture, design, CAD, software development, and systems building.\n\n| Characteristic | Target |\n|---|---|\n| Creativity | High |\n| Technical competence | High |\n| Attention to detail | High |\n| Communication | Clear and intentional |\n| Independence | High |\n| Adaptability | High |\n| Emotional regulation | Consistent |\n| Professional confidence | Evidence-based |\n| Organization | Systematic |\n| Execution | Results-oriented |\n\nThis is a suggested working style based on career interests, not a psychological assessment or a mandatory hiring standard.\n\n### 11.08 — Professional identity statement\n\n> I am an independent, dependable, technically capable, and design-oriented professional. I approach problems systematically, communicate intentionally, accept constructive feedback, and take responsibility for delivering quality work. I continuously develop my capabilities while maintaining professional consistency and accountability.\n\nThe objective is not to become a different person. It is to develop dependable professional habits that employers can trust to deliver results remotely.\n\n---\n\n## 12 — Professional Communication & Employer Relationship Management\n\nTreat every application, rejection, and recruiter interaction as an opportunity to establish a future employment relationship. Identify what you need to accomplish to become a qualified candidate and create a professional reason to reconnect later.\n\n### 12.01 — Communication objectives\n\n- [ ] Establish a positive professional impression.\n- [ ] Identify missing qualifications.\n- [ ] Understand employer expectations.\n- [ ] Obtain constructive feedback.\n- [ ] Identify necessary technical skills.\n- [ ] Establish a professional contact.\n- [ ] Determine whether future applications are welcomed.\n- [ ] Establish a reasonable timeline for reconnecting.\n- [ ] Leave the professional relationship open.\n- [ ] Demonstrate commitment to professional development.\n\n### 12.02 — Questions to ask employers\n\n| Objective | Question |\n|---|---|\n| Identify weaknesses | Are there any specific qualifications I should work toward? |\n| Identify skill gaps | What technical skills would make me a stronger candidate? |\n| Understand expectations | What distinguishes a successful candidate for this position? |\n| Build experience | What type of professional experience would you recommend developing? |\n| Portfolio development | What types of work samples would demonstrate the required capabilities? |\n| Future employment | Would you encourage me to apply again after developing these qualifications? |\n| Maintain contact | Would it be appropriate to reconnect with you in the future? |\n| Alternative opportunities | Are there other positions within your organization that better align with my current experience? |\n\n### 12.03 — Professional message templates\n\n#### After receiving a rejection\n\nThank you for considering my application. Although I understand that I may not currently meet all the expectations for this position, I remain interested in the opportunity and your organization.\n\nIf possible, I would appreciate any feedback regarding the qualifications, experience, or technical skills I could develop to become a stronger candidate in the future.\n\nI would also appreciate the opportunity to reconnect or apply again once I have strengthened these areas.\n\nThank you for your time and consideration.\n\n#### When interested in a position you are not yet qualified for\n\nI'm very interested in this position and the professional direction it represents. While I recognize that I may need to develop additional qualifications, I would like to better understand what your organization expects from a successful candidate.\n\nAre there specific skills, certifications, experiences, or work samples you would recommend developing before applying?\n\nMy goal is to become a genuinely qualified candidate and potentially pursue this opportunity in the future.\n\n#### Reconnecting after improving your qualifications\n\nI wanted to reconnect following our previous communication regarding employment opportunities within your organization.\n\nSince our last interaction, I have been actively developing my professional qualifications and strengthening the skills relevant to the position.\n\nI would appreciate the opportunity to share my updated qualifications and be considered for any current or future opportunities that align with my experience.\n\nThank you again for your previous time and consideration.\n\n### 12.04 — Employer relationship tracker\n\n| Data field | Purpose |\n|---|---|\n| Company name | Potential employer |\n| Position | Target opportunity |\n| Contact name | Recruiter or hiring manager |\n| Contact information | Future communication |\n| Application date | Employment history |\n| Application outcome | Track decisions |\n| Employer feedback | Identify weaknesses |\n| Missing qualifications | Development requirements |\n| Required software | Technical development |\n| Required experience | Career development |\n| Portfolio requirements | Project development |\n| Reapplication eligibility | Whether future applications are welcomed |\n| Reapplication date | Planned follow-up |\n| Last communication | Relationship management |\n| Qualification progress | Track improvements |\n| Next action | Maintain momentum |\n\n### 12.05 — Employer relationship status\n\n| Status | Meaning |\n|---|---|\n| Identified | Potential employer discovered |\n| Researching | Reviewing employment requirements |\n| Contacted | Initial communication established |\n| Applied | Application submitted |\n| Interviewed | Participated in an interview |\n| Not selected | Application unsuccessful |\n| Feedback requested | Waiting for employer guidance |\n| Development required | Qualifications need improvement |\n| Developing qualifications | Actively addressing skill gaps |\n| Ready to reapply | Identified qualifications addressed |\n| Reapplied | New application submitted |\n| Relationship maintained | Contact remains open |\n| Hired | Employment secured |\n\n### 12.06 — Communication principles\n\n| Avoid saying | Say instead |\n|---|---|\n| Why didn't you hire me? | What could make me a stronger candidate? |\n| I'm not good enough. | I'm currently developing additional qualifications. |\n| Please give me another chance. | I would appreciate future consideration. |\n| I really need a job. | I'm interested in contributing to your organization. |\n| I can do anything. | My experience and capabilities align with these responsibilities. |\n| I don't have experience. | I'm actively developing experience in this area. |\n| I'll apply again someday. | I intend to reconnect after strengthening these qualifications. |\n\n### 12.07 — Continuous employment development cycle\n\n```text\nIdentify Employer\n        ↓\nReview Position Requirements\n        ↓\nApply or Establish Contact\n        ↓\nReceive Employer Response\n        ↓\nRequest Constructive Feedback\n        ↓\nIdentify Qualification Gaps\n        ↓\nDevelop Skills and Experience\n        ↓\nDocument Evidence of Improvement\n        ↓\nReconnect With Employer\n        ↓\nReapply\n```\n\n### 12.08 — Professional philosophy\n\nBuild a **network of potential employers**, rather than a collection of unsuccessful applications.\n\nAn employer that rejects your application in 2026 could become an employer in 2027 if your qualifications improve and a suitable position becomes available.\n\nNot every employer will provide feedback or respond to follow-up messages. When that happens, use the published job requirements to establish your development goals, respect their communication boundaries, and check their reapplication policy before applying again.\n\n---\n\n## 13 — Employment History, Professional Reputation Recovery & Reference Management\n\nThe objective is not to hide employment history but to present it truthfully, rebuild professional credibility, and provide evidence of growth.\n\n### 13.01 — Types of employment checks\n\n| Type | What the employer investigates |\n|---|---|\n| Employment verification | Employment dates and job titles. |\n| Professional reference | Work ethic, performance, skills, and professional behavior. |\n| Rehire eligibility | Whether a previous employer would consider rehiring you. |\n| Background check | Employment history, education, and other relevant records. |\n| Informal reference check | Information obtained through professional contacts. |\n| Technical assessment | Current ability to perform the job. |\n\nOhio Revised Code § 4113.71 generally protects former employers disclosing job performance information, subject to exceptions including knowingly false information, deliberate deception, bad faith, malicious intent, or unlawful discrimination. See the legal resources below.\n\n### 13.02 — Personal employment history audit\n\n| Information | What to investigate |\n|---|---|\n| Reason for leaving | Resignation, termination, layoff, or other circumstances |\n| Professional relationship | Positive, neutral, negative, or unknown |\n| Performance history | Accomplishments and documented problems |\n| Management relationship | Relationship with previous supervisors |\n| Coworker relationships | Potential alternative references |\n| Rehire eligibility | Eligible, ineligible, or unknown |\n| HR reference policy | What information the company normally discloses |\n| Outstanding conflicts | Unresolved professional disagreements |\n| Recovery potential | Whether the relationship can be repaired |\n| Supporting evidence | Documents demonstrating capabilities |\n\nDo not automatically assume that every previous employer will give a negative reference. Find out what can be verified.\n\n### 13.03 — Alternative professional references\n\n| Reference source | What they can demonstrate |\n|---|---|\n| Former coworkers | Collaboration and technical capabilities |\n| Previous project managers | Project execution and reliability |\n| College professors | Academic and technical capabilities |\n| Previous supervisors | Professional performance |\n| Freelance clients | Independent execution |\n| Professional mentors | Professional development |\n| Volunteer coordinators | Reliability and commitment |\n| Business collaborators | Communication and accountability |\n| Contract employers | Recent professional performance |\n\nTarget: establish three to five dependable professional references who have agreed to provide an honest recommendation, subject to each hiring company's requirements.\n\n### 13.04 — Contact previous employers\n\n**Email subject: Employment Verification and Reference Policy Inquiry**\n\nHello,\n\nI am currently preparing for future employment opportunities and organizing my professional employment records.\n\nI wanted to inquire about the company's standard policy regarding employment verification and professional reference requests from prospective employers.\n\nSpecifically, I would appreciate clarification regarding what information is typically disclosed during these requests and whether employment verification should be directed to Human Resources.\n\nThank you for your time and assistance.\n\nBest regards,  \nAlex Morgan\n\nHR may decline to provide specific information.\n\n### 13.05 — Prepare for difficult interview questions\n\n| Avoid | Develop instead |\n|---|---|\n| Blaming previous management | Taking responsibility for your own decisions |\n| Criticizing previous employers | Explaining differences in expectations |\n| Hiding employment problems | Demonstrating professional growth |\n| Overexplaining personal circumstances | Providing relevant professional context |\n| Becoming defensive | Remaining composed and factual |\n| Making unsupported excuses | Providing evidence of improvement |\n| Pretending nothing happened | Acknowledging lessons learned |\n\n**Previous employment explanation — use only if accurate:**\n\n> There were aspects of my previous employment experience that I could have handled more effectively. Since then, I have taken time to evaluate my professional decisions, communication practices, and long-term career direction.\n>\n> I recognize the importance of accountability, consistency, and maintaining positive professional relationships.\n>\n> My focus moving forward is to demonstrate my capabilities through reliable performance, clear communication, and continued professional development. I would welcome the opportunity to demonstrate that growth.\n\n### 13.06 — Request separate employment and reference verification\n\n> I would be happy to provide professional references who can speak directly to my technical abilities, work quality, and professional development.\n>\n> For verification of my previous employment, I would prefer that inquiries be directed through the respective Human Resources departments.\n>\n> I can also provide additional documentation or complete a technical assessment to demonstrate my current qualifications.\n\nThe prospective employer may still require contact with a previous supervisor. This request does not guarantee that they will limit their investigation.\n\n### 13.07 — Professional evidence package\n\n- [ ] Employment verification letters\n- [ ] Previous performance evaluations\n- [ ] Professional recommendation letters\n- [ ] Technical certifications\n- [ ] College transcripts\n- [ ] Completed professional projects\n- [ ] Documented technical assessments\n- [ ] Professional development records\n- [ ] Freelance client testimonials\n- [ ] Documented project accomplishments\n- [ ] Professional communication samples\n- [ ] Personal design projects\n- [ ] Technical software demonstrations\n- [ ] Professional portfolio\n- [ ] Recent employment references\n- [ ] Training completion records\n\nOnly include previous company work that you have permission to disclose.\n\n### 13.08 — Professional reputation recovery plan\n\n| Phase | Objective | Action |\n|---|---|---|\n| 01 | Investigate | Understand previous employment history. |\n| 02 | Accountability | Identify decisions and behaviors to improve. |\n| 03 | Repair | Reconnect with former professional contacts where appropriate. |\n| 04 | Development | Strengthen technical and professional skills. |\n| 05 | Evidence | Document improvements. |\n| 06 | New experience | Complete contract, freelance, or volunteer work. |\n| 07 | References | Establish new professional relationships. |\n| 08 | Employment | Secure a new position. |\n| 09 | Stability | Establish a consistent employment record. |\n| 10 | Advancement | Use recent performance to pursue better opportunities. |\n\n### 13.09 — Legal rights and resources\n\nWhen an employer uses a third-party background screening company, federal law generally requires written permission. Before an adverse decision based on that report, applicants generally have the right to receive a copy and dispute inaccurate information. These specific protections do not necessarily apply to ordinary direct reference calls.\n\n- [Ohio Employment Reference Law — ORC § 4113.71](https://codes.ohio.gov/ohio-revised-code/section-4113.71)\n- [FTC — Employer Background Checks and Your Rights](https://consumer.ftc.gov/articles/employer-background-checks-and-your-rights)\n- [Ohio Legal Help — Employment Law](https://www.ohiolegalhelp.org/topic/employment-law-ohio)\n\nThese resources are carried forward from the preceding discussion; they have not been independently reverified during this document update.\n\n### 13.10 — Personal implementation strategy\n\nConsidering previous experience with Team Fishel and EMH&T and the intended transition toward architecture and design-focused employment, focus on building a newer professional record rather than depending entirely on previous employment relationships.\n\n| Priority | Objective |\n|---|---|\n| High | Determine previous employers' reference policies |\n| High | Identify former coworkers willing to recommend you |\n| High | Prepare truthful explanations for previous departures |\n| High | Establish new professional references |\n| High | Complete independent design and technical projects |\n| High | Pursue short-term remote contracts |\n| Medium | Repair previous professional relationships where appropriate |\n| Medium | Obtain additional technical certifications |\n| Ongoing | Document professional growth and accomplishments |\n\nWhat former employers would actually say remains unknown. This strategy addresses potential risk rather than assuming negative opinions.\n\n**You cannot completely control what previous employers say about you, but you can control how much credible, recent evidence a prospective employer has when evaluating you.**\n\n---\n\n## 14 — Professional Employment Transition Strategy\n\nAccept employment, establish a positive professional record, and pursue better opportunities without unnecessarily damaging professional relationships. Maintain career mobility while being dependable in each position.\n\n### 14.01 — Employment principles\n\n- [ ] Accept positions you can genuinely commit to while employed.\n- [ ] Understand responsibilities before accepting an offer.\n- [ ] Maintain professional performance regardless of long-term plans.\n- [ ] Avoid making promises about how many years you intend to stay.\n- [ ] Continue developing professional qualifications.\n- [ ] Maintain positive relationships with management and coworkers.\n- [ ] Avoid resigning impulsively.\n- [ ] Separate temporary frustration from long-term career decisions.\n- [ ] Protect your professional reputation.\n- [ ] Leave each position in an organized and respectful manner.\n\n### 14.02 — Establish employment expectations\n\n| Employment category | Purpose |\n|---|---|\n| Transitional employment | Establish financial stability while developing qualifications. |\n| Career development employment | Gain experience and technical knowledge. |\n| Contract employment | Complete defined assignments with clear end dates. |\n| Long-term employment | Establish a sustainable professional career. |\n| Strategic employment | Develop experience that supports future career opportunities. |\n| Freelance employment | Generate income and build independent professional references. |\n\nA position does not need to be your permanent career to deserve your professional commitment.\n\n### 14.03 — Employment acceptance checklist\n\n| Requirement | Review |\n|---|---|\n| Compensation | Does it meet my financial needs? |\n| Schedule | Can I consistently meet the working hours? |\n| Responsibilities | Can I competently perform the work? |\n| Employment agreement | Are there contractual obligations? |\n| Notice requirements | Are there agreed resignation procedures? |\n| Training repayment | Could leaving trigger repayment obligations? |\n| Career development | Will this experience improve my qualifications? |\n| Professional relationships | Can I establish useful professional connections? |\n| Career alignment | Does this position support my long-term objectives? |\n| Sustainability | Can I realistically maintain this position? |\n\n### 14.04 — Maintain career mobility\n\n| Activity | Frequency |\n|---|---|\n| Update resume | Monthly |\n| Document accomplishments | Weekly |\n| Develop technical skills | Weekly |\n| Maintain professional network | Monthly |\n| Review employment opportunities | Weekly |\n| Update personal portfolio | Monthly |\n| Review career objectives | Monthly |\n| Evaluate financial stability | Monthly |\n| Maintain professional references | Quarterly |\n| Review current job satisfaction | Monthly |\n\nConduct your job search using personal devices, accounts, and personal time. Respect company confidentiality and employment agreements.\n\n### 14.05 — Professional resignation decision framework\n\nDo not resign simply because another opportunity looks promising.\n\n| Requirement | Recommended status before resigning |\n|---|---|\n| New employment offer | Written and accepted |\n| Compensation | Confirmed |\n| Start date | Confirmed |\n| Background checks | Completed where applicable |\n| Employment contingencies | Satisfied where possible |\n| Financial transition | Prepared |\n| Current contractual obligations | Reviewed |\n| Project handover | Planned |\n| Resignation communication | Prepared |\n| Professional references | Identified |\n\nEven a written offer can sometimes be withdrawn, so consider maintaining a financial buffer.\n\n### 14.06 — Professional departure procedure\n\n| Phase | Action |\n|---|---|\n| 01 — Preparation | Confirm the new opportunity and review existing obligations. |\n| 02 — Notification | Inform your direct supervisor professionally. |\n| 03 — Documentation | Submit a formal resignation letter. |\n| 04 — Notice | Provide reasonable notice where feasible. Two weeks is a common professional convention. |\n| 05 — Transition | Organize outstanding assignments and responsibilities. |\n| 06 — Knowledge transfer | Help coworkers understand unfinished work. |\n| 07 — Documentation | Update project records and procedures. |\n| 08 — Equipment | Return company property and coordinate access removal through approved procedures. |\n| 09 — Relationship | Thank management and coworkers. |\n| 10 — Closure | Confirm final administrative requirements. |\n| 11 — Maintenance | Maintain appropriate professional contact after leaving. |\n\n### 14.07 — Professional communication templates\n\n#### Interview: long-term commitment\n\n> My objective is to establish a productive and mutually beneficial professional relationship. I am committed to performing my responsibilities, contributing to the organization, and continuing to develop professionally.\n>\n> While career opportunities and circumstances can evolve over time, I believe in maintaining accountability, consistency, and professionalism throughout my employment.\n\n#### Supervisor: career transition conversation\n\n> I wanted to speak with you personally before submitting my formal resignation.\n>\n> I have received another professional opportunity that aligns with my long-term career objectives. This decision is not intended to diminish my appreciation for the experience and opportunities I have received here.\n>\n> I would like to ensure that my departure is handled professionally and that I provide as much assistance as reasonably possible during the transition.\n>\n> I am grateful for the opportunity to have worked with the company, and I hope to maintain a positive professional relationship moving forward.\n\n#### Formal resignation letter\n\n**Subject: Formal Notice of Resignation**\n\n> Dear [Manager's Name],\n>\n> Please accept this message as formal notice of my resignation from my position as [Job Title], effective [Last Working Day].\n>\n> After careful consideration, I have decided to pursue another professional opportunity that aligns with my long-term career objectives.\n>\n> I sincerely appreciate the experience, knowledge, and professional opportunities I have gained during my employment.\n>\n> During my remaining time, I will make every reasonable effort to complete outstanding responsibilities, organize project documentation, and assist with an orderly transition.\n>\n> I hope to maintain a positive professional relationship with the organization, and I wish the company and its team continued success.\n>\n> Thank you for your time, guidance, and consideration.\n>\n> Best regards,\n>\n> Alex Morgan\n\n### 14.08 — Project handover documentation\n\n| Information | Description |\n|---|---|\n| Active projects | List of current assignments |\n| Project status | Completion percentage and progress |\n| Outstanding tasks | Remaining responsibilities |\n| Deadlines | Upcoming deliverables |\n| File locations | Approved company file locations |\n| Dependencies | Tasks requiring additional information |\n| Technical issues | Unresolved problems |\n| Procedures | Instructions necessary to continue work |\n| Contacts | Relevant professional contacts |\n| Recommendations | Suggested next steps |\n\nThis is particularly valuable for CAD, engineering, architecture, design, and technical positions because unfinished projects must remain usable by other employees.\n\n### 14.09 — Professional relationship protection\n\n| Avoid | Practice instead |\n|---|---|\n| Leaving during an argument | Make a deliberate career decision |\n| Disappearing without communication | Provide formal notification |\n| Threatening to resign | Discuss concerns constructively |\n| Reducing work quality before leaving | Maintain consistent performance |\n| Criticizing management during departure | Provide factual and constructive feedback |\n| Abandoning projects | Prepare a project handover |\n| Comparing employers negatively | Explain your career direction |\n| Cutting off all communication | Maintain appropriate professional relationships |\n| Making unrealistic commitments | Establish honest expectations |\n| Taking company files | Respect confidentiality and ownership |\n\n### 14.10 — Professional departure success metrics\n\n| Metric | Target |\n|---|---|\n| Formal resignation submitted | Yes |\n| Reasonable notice provided | Where feasible |\n| Outstanding responsibilities documented | 100% |\n| Company property returned | 100% |\n| Professional conflicts addressed | Where appropriate |\n| Professional references established | 1–3 if available |\n| Accomplishments documented | Yes |\n| Future communication welcomed | Preferred |\n| Rehire eligibility | Preferred |\n| Professional relationship preserved | Preferred |\n\nThese are targets, not guarantees. Some employers may react negatively to a resignation regardless of how professionally you handle it.\n\n### 14.11 — Long-term employment philosophy\n\n```text\nSecure Employment\n       ↓\nEstablish Financial Stability\n       ↓\nDemonstrate Professional Reliability\n       ↓\nDevelop Skills and Qualifications\n       ↓\nDocument Accomplishments\n       ↓\nEstablish Professional References\n       ↓\nIdentify Better Opportunities\n       ↓\nSecure a New Position\n       ↓\nExecute a Professional Transition\n       ↓\nMaintain Previous Professional Relationships\n       ↓\nRepeat\n```\n\n### 14.12 — Recommended career strategy\n\n| Employment objective | Purpose |\n|---|---|\n| Financial stability | Secure reliable remote income. |\n| Professional credibility | Establish a positive and recent employment history. |\n| Career alignment | Progress toward architecture, product design, and creative work. |\n\nYour next position does not necessarily need to satisfy all three objectives. However, it should ideally help you move toward them without creating additional professional difficulties.\n\n**You do not owe an employer permanent employment, but you should honor your professional responsibilities while working there.**\n\nThe goal is to leave each company with more experience, stronger qualifications, better references, and an opportunity to return if circumstances change.\n";
// src/core/shared/safeJson.ts
function st(e) {
	if (!e) return null;
	try {
		return JSON.parse(e);
	} catch {
		return null;
	}
}
// src/core/shared/mainUiStorage.ts
var ct = "xelime-career-workspace-v2", lt = "career_engine_standalone_store_v1";
function ut(e) {
	if (typeof window > "u") return null;
	try {
		let t = e?.getShellStorageItem?.(ct);
		if (t) {
			let e = st(t);
			if (e) return e;
		}
		let n = st(window.localStorage.getItem(lt));
		return n && typeof n["xelime-career-workspace-v2"] == "string" ? st(n[ct]) : st(window.localStorage.getItem(ct));
	} catch {
		return null;
	}
}
// src/interview/storage.ts
var dt = "career_engine_interview_sessions_v1", ft = "career_engine_interview_analytics_v1", pt = "career_engine_canonical_profile_v1", mt = "career_engine_workspace_v1", ht = "career_launch_system_db_v2", gt = "career_launch_system_active_role_v1";
function _t(e) {
	return `${e}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}
function vt(e) {
	let t = [], n = [], r = /* @__PURE__ */ new Map(), i = [], a = "Alex Morgan", o = "CAD / BIM & Creative Technology", s = "Columbus, OH", c = "", l = (e) => {
		let t = e.name.trim();
		if (!t) return;
		let n = t.toLowerCase(), i = r.get(n);
		(!i || e.verified && !i.verified) && r.set(n, {
			...e,
			name: t
		});
	}, u = st(window.localStorage.getItem(pt));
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
	let d = st(window.localStorage.getItem(mt));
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
	let f = st(window.localStorage.getItem(ht)), p = window.localStorage.getItem(gt) || "";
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
	let m = ut(e);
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
	let h = Xe(Je());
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
var yt = /* @__PURE__ */ "AutoCAD,Revit,BIM,Civil 3D,MicroStation,GIS,ArcGIS,QGIS,CAD,Blueprint,OSP,Fiber,Utilities,Drafting,Blender,SketchUp,Rhino,Three.js,Unreal Engine,Adobe Illustrator,Photoshop,InDesign,Figma,UI/UX,Pre-press,Print production,React,TypeScript,JavaScript,HTML,CSS,SQL,Excel,Navisworks,Bluebeam,QA/QC,Documentation,Remote,Customer support,Project coordination".split(",");
function bt(e, t) {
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
	for (let e of yt) {
		let t = e.toLowerCase();
		n.includes(t) && (i.has(t) || Array.from(i).some((e) => e.includes(t) || t.includes(e)) ? r.add(e) : a.add(e));
	}
	return {
		matched: Array.from(r),
		gaps: Array.from(a)
	};
}
function xt(e, t, n = "text/markdown") {
	let r = new Blob([t], { type: `${n};charset=utf-8` }), i = URL.createObjectURL(r), a = document.createElement("a");
	a.href = i, a.download = e, document.body.appendChild(a), a.click(), a.remove(), window.setTimeout(() => URL.revokeObjectURL(i), 1e3);
}
// src/career-plan/constants.ts
var St = 1120, Ct = "career-progression-workspace-v1", wt = "career_engine_career_plan_job_routes_v1", Tt = "career_engine_career_plan_summary_v1", Et = "career_engine_career_plan_tasks_v1";
function Dt(e) {
	return 74 + (12 - e) * 55;
}
var Ot = [
	{
		x: 0,
		w: 64,
		label: "GRADE"
	},
	{
		x: 64,
		w: 260,
		label: "POSITION / CAREER STAGE"
	},
	{
		x: 324,
		w: 350,
		label: "ASSESSMENT"
	},
	{
		x: 674,
		w: 446,
		label: "TRAINING & DEVELOPMENT"
	}
], kt = {
	PR: ["Performance review", "Review completed work and documented performance."],
	TA: ["Technical assessment", "Demonstrate technical competence with practical evidence."],
	PA: ["Portfolio assessment", "Review completed projects and permitted work samples."],
	CA: ["Communication assessment", "Practice concise, professional communication."],
	RR: ["Reputation review", "Verify reference status and prepare accurate explanations."],
	IR: ["Interview readiness", "Prepare interview responses, resume and references."],
	FA: ["Financial assessment", "Review income, costs, savings and financial runway."],
	QA: ["Qualification assessment", "Compare verified skills against requirements."],
	MV: ["Market validation", "Collect evidence of customer demand and willingness to pay."],
	BR: ["Business readiness", "Review operating plan, legal requirements and revenue."],
	LR: ["Leadership review", "Review delegation, decision-making and management."],
	RA: ["Risk assessment", "Identify dependencies, risks and mitigation."]
}, At = {
	EDR: "Employment development & recovery",
	PSD: "Professional skills development",
	TSD: "Technical skills development",
	DDP: "Design development program",
	PDP: "Portfolio development program",
	FDP: "Financial development program",
	FSP: "Freelance services program",
	BDP: "Business development program",
	BVP: "Business validation program",
	LMP: "Leadership & management program",
	BOP: "Business operations program",
	BEP: "Business expansion program"
}, jt = [
	{
		level: 12,
		title: "Business group owner",
		sub: "Long-term aspiration",
		status: "planned",
		assessments: [
			"BR",
			"LR",
			"RA"
		],
		development: ["BEP", "LMP"],
		tasks: ["Demonstrate sustainable operations", "Validate expansion before committing resources"],
		track: "Business"
	},
	{
		level: 11,
		title: "Established business owner",
		sub: "Sustainable operations",
		status: "planned",
		assessments: [
			"FA",
			"BR",
			"PR"
		],
		development: ["BOP", "LMP"],
		tasks: ["Demonstrate repeat revenue and profitability", "Maintain operating reserves and documented workflows"],
		track: "Business"
	},
	{
		level: 10,
		title: "Founder / managing director",
		sub: "Full-time ownership transition",
		status: "planned",
		assessments: [
			"FA",
			"BR",
			"RA"
		],
		development: ["BOP", "LMP"],
		tasks: [
			"Review runway and sustainable business income",
			"Plan a responsible employment transition",
			"Review applicable registration, licensing and agreements"
		],
		track: "Business"
	},
	{
		level: 9,
		title: "Business founder",
		sub: "Launch and validation",
		status: "planned",
		assessments: [
			"MV",
			"BR",
			"FA"
		],
		development: ["BVP", "BDP"],
		tasks: [
			"Validate a paying customer need",
			"Define offer, pricing and operating costs",
			"Review applicable legal requirements"
		],
		track: "Business"
	},
	{
		level: 8,
		title: "Independent design professional",
		sub: "Client and project development",
		status: "planned",
		assessments: [
			"PR",
			"PA",
			"FA"
		],
		development: ["BDP", "PDP"],
		tasks: [
			"Complete paid client work",
			"Document delivery and customer feedback",
			"Track revenue and costs"
		],
		track: "All"
	},
	{
		level: 7,
		title: "Freelance designer",
		sub: "Independent income",
		status: "planned",
		assessments: [
			"PA",
			"QA",
			"CA"
		],
		development: ["FSP", "PDP"],
		tasks: [
			"Define a service and pricing",
			"Build a client acquisition process",
			"Complete a permitted work sample"
		],
		track: "All"
	},
	{
		level: 6,
		title: "Design specialist",
		sub: "Technical + creative specialization",
		status: "planned",
		assessments: [
			"TA",
			"PA",
			"PR"
		],
		development: ["DDP", "TSD"],
		tasks: ["Complete a specialist project", "Document design decisions and technical quality"],
		track: "All"
	},
	{
		level: 5,
		title: "Architectural / product designer",
		sub: "Career alignment",
		status: "planned",
		assessments: [
			"TA",
			"PA",
			"QA"
		],
		development: ["DDP", "PDP"],
		tasks: [
			"Complete original design projects",
			"Demonstrate relevant technical skills",
			"Prepare a design portfolio"
		],
		track: "All"
	},
	{
		level: 4,
		title: "Remote professional",
		sub: "Financial and professional stability",
		status: "planned",
		assessments: [
			"IR",
			"TA",
			"PR"
		],
		development: ["PSD", "FDP"],
		tasks: [
			"Secure a suitable remote position",
			"Establish consistent income",
			"Document reliable professional performance"
		],
		track: "All"
	},
	{
		level: 3,
		title: "Employment recovery",
		sub: "Current planning focus",
		status: "current",
		assessments: [
			"IR",
			"RR",
			"CA"
		],
		development: ["EDR", "PSD"],
		tasks: [
			"Update resume and prepare interview answers",
			"Identify reliable references and verify policies",
			"Establish a consistent application and follow-up process"
		],
		track: "All"
	},
	{
		level: 2,
		title: "CAD technician — EMH&T",
		sub: "Previous professional experience",
		status: "done",
		assessments: [
			"PR",
			"TA",
			"RR"
		],
		development: ["TSD", "PSD"],
		tasks: ["Document responsibilities and permitted evidence", "Review professional lessons and reference options"],
		track: "All"
	},
	{
		level: 1,
		title: "OSP drafter — Team Fishel",
		sub: "Previous professional experience",
		status: "done",
		assessments: [
			"PR",
			"TA",
			"QA"
		],
		development: ["TSD", "PDP"],
		tasks: ["Document drafting accomplishments", "Collect permitted evidence of work and skills"],
		track: "All"
	},
	{
		level: 0,
		title: "Architecture education",
		sub: "Educational foundation · paused",
		status: "foundation",
		assessments: [
			"QA",
			"TA",
			"PA"
		],
		development: ["TSD", "DDP"],
		tasks: ["Confirm remaining coursework and education options", "Document academic projects and skills"],
		track: "All"
	}
], Mt = {
	3: "10–13",
	4: "10, 11, 14",
	5: "03, 04",
	7: "04",
	10: "14",
	2: "13",
	1: "13",
	0: "02, 03"
}, Nt = [
	"Route overview",
	"Progression matrix",
	"Route planner",
	"Route comparison",
	"Career paths",
	"Assessments",
	"Development",
	"Milestones",
	"History",
	"Financial",
	"Business",
	"Knowledge",
	"Canvas editor"
], Pt = [
	"All paths",
	"Architecture",
	"Product design",
	"Software",
	"Business"
], Ft = [
	"All",
	"Architecture",
	"Product design",
	"Software",
	"Business"
], It = [
	"foundation",
	"done",
	"current",
	"planned",
	"blocked"
], Lt = {
	done: "Previous / completed",
	current: "Current focus",
	planned: "Planned",
	blocked: "Blocked",
	foundation: "Foundation / in progress"
}, Rt = [
	"Planned",
	"Active",
	"Paused",
	"Completed",
	"Blocked"
], zt = [
	"Low",
	"Medium",
	"High"
], Bt = [
	"Strategy",
	"Checklist",
	"Financial",
	"Research",
	"Qualifications",
	"Risk",
	"Decision",
	"Business",
	"Document",
	"Reflection",
	"Training"
], Vt = [
	"Reference",
	"Requirement",
	"Alternative",
	"Dependency",
	"Risk",
	"Financial",
	"Progression"
], Ht = [
	"Required education",
	"Existing experience",
	"Startup costs",
	"Income potential",
	"Remote accessibility",
	"Development time",
	"Business potential",
	"Personal interest"
], Ut = [
	"#10b981",
	"#3b82f6",
	"#8b5cf6",
	"#d97706",
	"#14b8a6",
	"#ca8a04",
	"#64748b"
], Wt = {
	"Route overview": Bt,
	Milestones: ["Checklist"],
	Financial: ["Financial"],
	Assessments: ["Qualifications"],
	Development: ["Training"],
	Knowledge: ["Research", "Document"],
	Business: ["Business"],
	History: ["Reflection"],
	"Route comparison": ["Risk", "Decision"],
	"Career paths": ["Strategy", "Decision"]
}, Gt = [
	{
		title: "Architecture & BIM",
		track: "Architecture",
		summary: "Leverage civil/OSP CAD drafting foundations and paused architecture coursework toward architectural design and BIM specialization.",
		focusAreas: [
			"Revit & BIM coordination",
			"Construction documentation",
			"Original studio portfolio"
		],
		stages: [
			"p0",
			"p2",
			"p3",
			"p4",
			"p5",
			"p6",
			"p8"
		]
	},
	{
		title: "Product & Spatial Design",
		track: "Product design",
		summary: "Combine 3D visualization, systems thinking, and graphic precision to build digital or physical product deliverables.",
		focusAreas: [
			"Case-study documentation",
			"CAD / 3D prototyping",
			"Client communication"
		],
		stages: [
			"p0",
			"p3",
			"p4",
			"p5",
			"p6",
			"p7",
			"p8"
		]
	},
	{
		title: "Software & Design Systems",
		track: "Software",
		summary: "Build technical tooling, web systems, and workflow automation that improve remote flexibility and independent product potential.",
		focusAreas: [
			"Shipped technical builds",
			"TypeScript / front-end delivery",
			"Documentation & QA"
		],
		stages: [
			"p3",
			"p4",
			"p6",
			"p7",
			"p8",
			"p9"
		]
	}
], Kt = {
	Reference: {
		dash: "3 4",
		width: 1.7,
		arrow: !1
	},
	Requirement: {
		dash: "7 4",
		width: 1.9,
		arrow: !0
	},
	Alternative: {
		dash: "9 5",
		width: 1.8,
		arrow: !0
	},
	Dependency: {
		dash: "",
		width: 2.8,
		arrow: !0
	},
	Risk: {
		dash: "7 4",
		colorOverride: "#e06c65",
		width: 2,
		arrow: !0
	},
	Financial: {
		dash: "",
		colorOverride: "#d4a72c",
		width: 2,
		arrow: !0
	},
	Progression: {
		dash: "",
		width: 2,
		arrow: !0
	}
}, qt = /* @__PURE__ */ new Set([
	"Reflection",
	"Risk",
	"Financial"
]);
function Jt(e) {
	return e === "Progression matrix" || e === "Canvas editor" || e === "Route planner";
}
// src/career-plan/storage.ts
var Yt = "career_engine_canonical_profile_v1", Xt = "xelime-career-workspace-v2", Zt = [
	"columbus_jobs_saved_v1",
	"career_engine_saved_jobs_v1",
	"career_engine_columbus_saved_jobs_v1"
];
function N() {
	return typeof globalThis < "u" && globalThis.crypto?.randomUUID ? globalThis.crypto.randomUUID() : _t("cp");
}
function Qt(e) {
	return typeof e == "string" && /^#[0-9a-f]{6}$/i.test(e.trim()) ? e.trim() : Ut[0];
}
function $t(e) {
	if (!e || typeof e != "string") return "";
	let t = e.trim();
	if (!t) return "";
	try {
		let e = new URL(t);
		return e.protocol === "http:" || e.protocol === "https:" ? e.toString() : "";
	} catch {
		return "";
	}
}
function en(e) {
	return new Intl.NumberFormat("en-US", {
		style: "currency",
		currency: "USD"
	}).format(Number.isFinite(e) ? e : 0);
}
function P(e) {
	return `L${String(Math.max(0, Math.round(e))).padStart(2, "0")}`;
}
function F(e, t) {
	if (t) return e.find((e) => e.id === t);
}
function tn(e, t) {
	let n = F(e, t);
	return n ? `${P(n.level)} · ${n.title}` : "Missing block";
}
function nn(e, t, n, r = [], i = [], a = "Strategy") {
	return {
		id: N(),
		title: e,
		body: t,
		type: a,
		x: 12,
		y: n,
		w: 234,
		h: 190,
		collapsed: !1,
		autoLink: !0,
		links: r.map((e) => ({
			to: e,
			type: "Reference"
		})),
		tasks: i.map((e) => ({
			text: e,
			done: !1
		}))
	};
}
function rn(e, t, n, r, i = []) {
	return {
		id: N(),
		name: e,
		color: Qt(t),
		waypoints: n,
		objective: r,
		notes: i,
		visible: !0,
		locked: !1,
		status: "Planned",
		priority: "Medium",
		duration: "",
		risks: "",
		documents: "",
		comparison: {}
	};
}
function an(e, t) {
	if (t.locked) return t;
	let n = new Set(e.map((e) => e.id)), r = t.notes.map((e) => {
		if (e.autoLink === !1) return e;
		let r = e.links.filter((e) => !e.auto), i = t.waypoints.filter((e) => n.has(e) && !r.some((t) => t.to === e)).map((e) => ({
			to: e,
			type: "Reference",
			auto: !0
		}));
		return {
			...e,
			links: [...r, ...i]
		};
	});
	return {
		...t,
		notes: r
	};
}
function on() {
	let e = [], t = [];
	for (let n of jt) {
		let r = {
			id: `p${n.level}`,
			type: "position",
			level: n.level,
			title: n.title,
			sub: n.sub,
			status: n.status,
			track: n.track,
			x: 76,
			y: Dt(n.level) + 7,
			w: 235,
			h: 40,
			notes: "",
			evidence: "",
			duration: "",
			tasks: n.tasks.map((e) => ({
				text: e,
				done: !1
			})),
			source: Mt[n.level] || "",
			evidenceLinks: []
		};
		e.push(r);
		let i = r.id;
		n.assessments.forEach((r, a) => {
			let o = kt[r] || [r, ""], s = `a${n.level}-${a}`;
			e.push({
				id: s,
				type: "assessment",
				level: n.level,
				title: r,
				sub: o[0],
				status: "planned",
				track: "All",
				x: 346 + a * 108,
				y: Dt(n.level) + 9,
				w: 88,
				h: 36,
				notes: o[1],
				evidence: "",
				duration: "",
				tasks: [{
					text: "Record supporting evidence",
					done: !1
				}],
				evidenceLinks: []
			}), t.push({
				from: i,
				to: s
			}), i = s;
		}), n.development.forEach((r, a) => {
			let o = `d${n.level}-${a}`;
			e.push({
				id: o,
				type: "development",
				level: n.level,
				title: At[r] || r,
				sub: r,
				status: "planned",
				track: "All",
				x: 696 + a * 202,
				y: Dt(n.level) + 5,
				w: 176,
				h: 44,
				notes: "",
				evidence: "",
				duration: "",
				tasks: [{
					text: "Define learning activities and completion criteria",
					done: !1
				}],
				evidenceLinks: []
			}), t.push({
				from: a === 0 ? i : `d${n.level}-0`,
				to: o
			});
		}), n.level < 12 && t.push({
			from: r.id,
			to: `p${n.level + 1}`,
			vertical: !0
		});
	}
	return {
		nodes: e,
		edges: t
	};
}
function sn(e) {
	let t = rn("R01 · Employment recovery", Ut[0], [
		"p3",
		"p4",
		"p5",
		"p6"
	], "Establish remote income and move toward design-focused work.", [nn("Employment recovery → design", "Establish financial stability, rebuild references and develop design qualifications.", 500, ["p3", "p6"], [
		"Secure remote employment",
		"Develop professional references",
		"Complete portfolio revisions"
	], "Strategy")]);
	t.status = "Active", t.priority = "High", t.visible = !0;
	let n = rn("R02 · Architecture", Ut[1], [
		"p4",
		"p5",
		"p6",
		"p8"
	], "Build architectural design skills and independent work.", [nn("Architecture development", "Plan Revit training, portfolio work and design experience.", 340, ["p5", "d5-0"], ["Complete a design project"], "Training")]);
	n.visible = !1;
	let r = rn("R03 · Business ownership", Ut[2], [
		"p6",
		"p7",
		"p8",
		"p9",
		"p10",
		"p11",
		"p12"
	], "Validate a business before transitioning to ownership.", [nn("Business validation", "Define services, test demand, track revenue and build financial runway.", 120, ["p9", "p12"], ["Validate demand", "Review financial readiness"], "Business")]);
	return r.visible = !1, [
		t,
		n,
		r
	].map((t) => an(e, t));
}
function cn() {
	let { nodes: e, edges: t } = on(), n = sn(e);
	return {
		nodes: e,
		edges: t,
		md: ot,
		finance: {
			savings: 0,
			living: 0,
			operating: 0,
			revenue: 0
		},
		selected: "p3",
		locked: !0,
		inspector: !0,
		width: 318,
		tab: "Route overview",
		filter: "All paths",
		routes: n,
		activeRoute: n[0]?.id || null,
		routeLayers: {
			base: !0,
			notes: !0,
			links: !0,
			paths: !0
		},
		routeScope: "active",
		compareIds: n.map((e) => e.id),
		routeFilters: {
			dim: !0,
			dependencies: !0,
			completion: "all"
		},
		notesGutterCollapsed: !1
	};
}
function ln(e, t) {
	let n = t ? null : 0;
	if (!e || typeof e != "object") return {
		savings: n,
		living: n,
		operating: n,
		revenue: n
	};
	let r = e, i = (e) => {
		let t = r[e];
		if (t == null || t === "") return n;
		let i = Number(t);
		return Number.isFinite(i) && i >= 0 ? i : n;
	};
	return {
		savings: i("savings"),
		living: i("living"),
		operating: i("operating"),
		revenue: i("revenue")
	};
}
function un(e) {
	return Array.isArray(e) ? e.filter((e) => !!(e && typeof e == "object" && typeof e.text == "string")).map((e) => ({
		text: String(e.text).slice(0, 400),
		done: !!e.done,
		...typeof e.syncedId == "string" && e.syncedId ? { syncedId: e.syncedId } : {}
	})) : [];
}
function dn(e) {
	return Array.isArray(e) ? e.filter((e) => !!(e && typeof e == "object")).map((e) => {
		let t = e.kind === "profile" || e.kind === "resume" || e.kind === "portfolio" ? e.kind : "profile", n = $t(typeof e.url == "string" ? e.url : "");
		return {
			id: typeof e.id == "string" && e.id ? e.id : N(),
			kind: t,
			sourceId: String(e.sourceId || ""),
			label: String(e.label || "Linked evidence").slice(0, 220),
			...typeof e.detail == "string" && e.detail ? { detail: e.detail.slice(0, 300) } : {},
			...n ? { url: n } : {}
		};
	}).filter((e) => e.sourceId || e.label) : [];
}
function fn(e, t = "Route overview") {
	if (!e || typeof e != "object") return {
		ok: !1,
		error: "Backup must be a JSON object."
	};
	let n = e;
	if (!Array.isArray(n.nodes) || !Array.isArray(n.edges)) return {
		ok: !1,
		error: "Missing required nodes or edges arrays."
	};
	if (typeof n.md != "string") return {
		ok: !1,
		error: "Missing Markdown knowledge base field."
	};
	if (!n.finance || typeof n.finance != "object") return {
		ok: !1,
		error: "Missing finance configuration object."
	};
	let r = /* @__PURE__ */ new Set([
		"position",
		"assessment",
		"development"
	]), i = new Set(It), a = new Set(Ft), o = [], s = /* @__PURE__ */ new Set();
	for (let e of n.nodes) {
		if (!e || typeof e != "object") return {
			ok: !1,
			error: "One or more matrix blocks are malformed."
		};
		let t = e;
		if (typeof t.id != "string" || !t.id.trim() || !r.has(t.type) || !Number.isFinite(Number(t.x)) || !Number.isFinite(Number(t.y)) || !Number.isFinite(Number(t.w)) || !Number.isFinite(Number(t.h)) || !Array.isArray(t.tasks)) return {
			ok: !1,
			error: `Block "${String(t.id || "?")}" failed schema validation.`
		};
		let n = t.id.trim();
		if (s.has(n)) continue;
		s.add(n);
		let c = Math.max(0, Math.min(20, Number.isFinite(Number(t.level)) ? Math.round(Number(t.level)) : 0));
		o.push({
			id: n,
			type: t.type,
			level: c,
			title: String(t.title || "Untitled block").slice(0, 180),
			sub: String(t.sub || "").slice(0, 220),
			status: i.has(t.status) ? t.status : "planned",
			track: a.has(t.track) ? t.track : "All",
			x: Math.max(40, Math.min(St - 40, Number(t.x))),
			y: Math.max(40, Math.min(818, Number(t.y))),
			w: Math.max(54, Math.min(500, Number(t.w))),
			h: Math.max(26, Math.min(180, Number(t.h))),
			notes: typeof t.notes == "string" ? t.notes : "",
			evidence: typeof t.evidence == "string" ? t.evidence : "",
			duration: typeof t.duration == "string" ? t.duration.slice(0, 120) : "",
			tasks: un(t.tasks),
			source: typeof t.source == "string" ? t.source.slice(0, 80) : Mt[c] || "",
			evidenceLinks: dn(t.evidenceLinks)
		});
	}
	let c = n.edges.filter((e) => !!(e && typeof e == "object")).map((e) => ({
		from: String(e.from || ""),
		to: String(e.to || ""),
		...e.vertical ? { vertical: !0 } : {},
		...e.custom ? { custom: !0 } : {}
	})).filter((e) => e.from && e.to && s.has(e.from) && s.has(e.to)), l = new Set(Bt), u = new Set(Vt), d = new Set(Rt), f = new Set(zt), p;
	p = Array.isArray(n.routes) ? n.routes.filter((e) => !!(e && typeof e == "object" && typeof e.id == "string")).map((e, t) => {
		let n = (Array.isArray(e.notes) ? e.notes : []).filter((e) => !!(e && typeof e == "object" && typeof e.id == "string")).map((e) => {
			let t = (Array.isArray(e.links) ? e.links : []).filter((e) => !!(e && typeof e == "object" && typeof e.to == "string")).map((e) => ({
				to: String(e.to),
				type: u.has(e.type) ? e.type : "Reference",
				...e.auto ? { auto: !0 } : {}
			}));
			return {
				id: String(e.id),
				title: String(e.title || "Planning note").slice(0, 180),
				body: typeof e.body == "string" ? e.body : "",
				type: l.has(e.type) ? e.type : "Strategy",
				x: Number.isFinite(Number(e.x)) ? Number(e.x) : 12,
				y: Number.isFinite(Number(e.y)) ? Number(e.y) : 80,
				w: Number.isFinite(Number(e.w)) ? Math.max(150, Math.min(296, Number(e.w))) : 234,
				h: Number.isFinite(Number(e.h)) ? Math.max(100, Math.min(480, Number(e.h))) : 190,
				collapsed: !!e.collapsed,
				autoLink: e.autoLink !== !1,
				links: t,
				tasks: un(e.tasks)
			};
		}), r = e.comparison && typeof e.comparison == "object" ? e.comparison : {}, i = {};
		for (let [e, t] of Object.entries(r)) typeof t == "string" && (i[e] = t);
		let a = {
			id: String(e.id),
			name: String(e.name || `Route ${t + 1}`).slice(0, 140),
			color: Qt(typeof e.color == "string" ? e.color : Ut[t % Ut.length]),
			waypoints: Array.isArray(e.waypoints) ? e.waypoints.filter((e) => typeof e == "string") : [],
			objective: typeof e.objective == "string" ? e.objective : "",
			notes: n,
			visible: e.visible !== !1,
			locked: !!e.locked,
			status: d.has(e.status) ? e.status : "Planned",
			priority: f.has(e.priority) ? e.priority : "Medium",
			duration: typeof e.duration == "string" ? e.duration.slice(0, 120) : "",
			risks: typeof e.risks == "string" ? e.risks : "",
			documents: typeof e.documents == "string" ? e.documents : "",
			comparison: i,
			...e.finance && typeof e.finance == "object" ? { finance: ln(e.finance, !0) } : {}
		};
		return an(o, a);
	}) : sn(o);
	let m = n.routeLayers && typeof n.routeLayers == "object" ? n.routeLayers : {}, h = n.routeFilters && typeof n.routeFilters == "object" ? n.routeFilters : {}, g = Nt.includes(n.tab) ? n.tab : t, _ = Pt.includes(n.filter) ? n.filter : "All paths", v = typeof n.activeRoute == "string" && p.some((e) => e.id === n.activeRoute) ? n.activeRoute : p[0]?.id || null, y = n.routeScope === "all" || n.routeScope === "active" || n.routeScope === "compare" ? n.routeScope : "active", b = Array.isArray(n.compareIds) ? n.compareIds.filter((e) => typeof e == "string" && p.some((t) => t.id === e)) : p.map((e) => e.id);
	return {
		ok: !0,
		state: {
			nodes: o,
			edges: c,
			md: n.md.trim().length > 0 ? n.md : ot,
			finance: ln(n.finance, !1),
			selected: typeof n.selected == "string" && s.has(n.selected) ? n.selected : o[0]?.id || null,
			locked: n.locked !== !1,
			inspector: n.inspector !== !1,
			width: Number.isFinite(Number(n.width)) ? Math.max(248, Math.min(540, Number(n.width))) : 318,
			tab: g,
			filter: _,
			routes: p,
			activeRoute: v,
			routeLayers: {
				base: m.base !== !1,
				notes: m.notes !== !1,
				links: m.links !== !1,
				paths: m.paths !== !1
			},
			routeScope: y,
			compareIds: b.length > 0 ? b : p.map((e) => e.id),
			routeFilters: {
				dim: h.dim !== !1,
				dependencies: h.dependencies !== !1,
				completion: h.completion === "done" || h.completion === "pending" ? h.completion : "all"
			},
			notesGutterCollapsed: !!n.notesGutterCollapsed
		}
	};
}
function pn() {
	if (typeof window > "u") return cn();
	let e = st(window.localStorage.getItem(Ct));
	if (!e) return cn();
	let t = fn(e, "Route overview");
	return t.ok ? t.state : cn();
}
function mn(e) {
	return e.routes.find((t) => t.id === e.activeRoute);
}
function hn(e) {
	if (e.routeScope === "all") return e.routes;
	if (e.routeScope === "compare") return e.routes.filter((t) => e.compareIds.includes(t.id));
	let t = mn(e);
	return t ? [t] : [];
}
function gn(e) {
	return e.routeScope === "compare" ? hn(e) : e.routes;
}
function _n(e, t) {
	if (!t) return [];
	let n = new Map(e.nodes.map((e) => [e.id, e])), r = new Set([...t.waypoints, ...t.notes.flatMap((e) => e.links.map((e) => e.to))].filter((e) => n.has(e))), i = Array.from(r);
	for (let t = 0; t < i.length; t++) {
		let a = i[t];
		for (let t of e.edges) {
			if (t.from !== a || t.vertical || r.has(t.to)) continue;
			let e = n.get(t.to);
			e && e.type !== "position" && (r.add(e.id), i.push(e.id));
		}
	}
	return Array.from(r).map((e) => n.get(e)).filter((e) => !!e);
}
function vn(e) {
	return new Set(hn(e).flatMap((t) => _n(e, t).map((e) => e.id)));
}
function yn(e) {
	let t = vn(e);
	return e.nodes.filter((n) => {
		if (e.routeScope !== "all" && !t.has(n.id)) return !1;
		if (e.routeFilters.completion === "all") return !0;
		let r = n.status === "done" || n.tasks.length > 0 && n.tasks.every((e) => e.done);
		return e.routeFilters.completion === "done" ? r : !r;
	});
}
function bn(e, t) {
	if (!t) return {
		blocks: 0,
		stages: 0,
		assessments: 0,
		development: 0,
		total: 0,
		done: 0,
		pct: 0,
		next: "Create or select a route to get started"
	};
	let n = _n(e, t), r = [...n.flatMap((e) => e.tasks || []), ...t.notes.flatMap((e) => e.tasks || [])], i = r.filter((e) => e.done).length, a = r.length, o = t.waypoints.filter((t) => F(e.nodes, t)?.type === "position").length;
	return {
		blocks: n.length,
		stages: o,
		assessments: n.filter((e) => e.type === "assessment").length,
		development: n.filter((e) => e.type === "development").length,
		total: a,
		done: i,
		pct: a > 0 ? Math.round(i / a * 100) : 0,
		next: r.find((e) => !e.done)?.text || "No outstanding recorded criteria"
	};
}
function xn(e) {
	if (!e.routeLayers.notes || e.notesGutterCollapsed) return 838;
	let t = hn(e).filter((e) => e.visible).flatMap((e) => e.notes.map((e) => e.y + (e.collapsed ? 34 : e.h) + 18));
	return Math.max(838, ...t);
}
function Sn(e) {
	let t = e.routeScope === "active" ? mn(e) : void 0;
	return t ? {
		record: t.finance || {
			savings: null,
			living: null,
			operating: null,
			revenue: null
		},
		routeScoped: t
	} : {
		record: e.finance,
		routeScoped: null
	};
}
function Cn(e) {
	return e.split(/(?=^##\s+)/m).filter((e) => e.trim().length > 0).map((e, t) => ({
		title: e.split("\n")[0].replace(/^#+\s*/, "").trim(),
		text: e,
		index: t
	}));
}
function wn(e, t) {
	if (e.routeScope === "all") return !1;
	let n = new Set(hn(e).flatMap((t) => _n(e, t).flatMap((e) => {
		let t = String(e.source || ""), n = /* @__PURE__ */ new Set(), r = t.matchAll(/(\d+)\s*[–-]\s*(\d+)/g);
		for (let e of r) {
			let t = Number(e[1]), r = Number(e[2]);
			if (Number.isFinite(t) && Number.isFinite(r) && r >= t && r - t <= 20) for (let e = t; e <= r; e++) n.add(String(e));
		}
		let i = t.match(/\d+/g) || [];
		for (let e of i) n.add(e.replace(/^0+/, "") || "0");
		return Array.from(n);
	}))), r = t.match(/^\s*(\d+)/);
	return !!(r && n.has(r[1].replace(/^0+/, "") || "0"));
}
function Tn(e, t) {
	let n = Wt[t] || [];
	return hn(e).flatMap((e) => e.notes.filter((e) => n.includes(e.type) || t === "Milestones" && e.tasks.length > 0).map((t) => ({
		route: e,
		note: t
	})));
}
function En(e, t) {
	let n = mn(e) || e.routes[0], r = bn(e, n), i = e.nodes.find((e) => e.type === "position" && e.status === "current") || (n ? F(e.nodes, n.waypoints[0]) : void 0), a = Object.values(t).filter((e) => n ? e.routeIds.includes(n.id) : e.routeIds.length > 0).length;
	return {
		activeRouteId: n?.id || null,
		activeRouteName: n?.name || "No active route",
		activeRouteColor: Qt(n?.color),
		activeRouteStatus: n?.status || "Planned",
		currentStageCode: i ? P(i.level) : "—",
		currentStageTitle: i?.title || "No current stage set",
		stagesCount: r.stages,
		doneCriteria: r.done,
		totalCriteria: r.total,
		progressPct: r.pct,
		nextMilestone: r.next,
		routeCount: e.routes.length,
		assignedJobsCount: a,
		routesList: e.routes.map((e) => ({
			id: e.id,
			name: e.name,
			color: Qt(e.color),
			status: e.status
		})),
		updatedAt: (/* @__PURE__ */ new Date()).toISOString()
	};
}
function Dn(e, t, n) {
	let r = En(e, t);
	try {
		return window.localStorage.setItem(Ct, JSON.stringify(e)), window.localStorage.setItem(Tt, JSON.stringify(r)), n?.onSummaryUpdated?.(r), window.dispatchEvent(new CustomEvent("ce:career-plan-summary-updated", { detail: r })), {
			ok: !0,
			summary: r
		};
	} catch {
		return {
			ok: !1,
			summary: r
		};
	}
}
function On() {
	if (typeof window > "u") return {};
	let e = st(window.localStorage.getItem(wt));
	if (!e || typeof e != "object") return {};
	let t = {};
	for (let [n, r] of Object.entries(e)) {
		if (!r || typeof r != "object") continue;
		let e = r, i = Array.isArray(e.routeIds) ? Array.from(new Set(e.routeIds.filter((e) => typeof e == "string" && !!e))) : [];
		i.length !== 0 && (t[n] = {
			jobId: String(e.jobId || n),
			company: String(e.company || "Employer"),
			position: String(e.position || "Role"),
			location: String(e.location || ""),
			status: String(e.status || "Saved"),
			source: e.source === "columbus-jobs" || e.source === "opportunity" || e.source === "application" ? e.source : "manual",
			description: typeof e.description == "string" ? e.description : "",
			routeIds: i,
			updatedAt: typeof e.updatedAt == "string" ? e.updatedAt : (/* @__PURE__ */ new Date()).toISOString()
		});
	}
	return t;
}
function kn(e) {
	try {
		window.localStorage.setItem(wt, JSON.stringify(e)), window.dispatchEvent(new CustomEvent("ce:career-plan-job-routes-updated", { detail: e }));
	} catch {}
}
function An(e) {
	return e.id && e.id.trim() ? e.id.trim() : `${e.company}-${e.position}`.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 64) || _t("job");
}
function jn(e, t, n, r) {
	let i = An(t), a = e[i], o = a?.routeIds || [], s = o.includes(n), c = (typeof r == "boolean" ? r : !s) ? Array.from(/* @__PURE__ */ new Set([...o, n])) : o.filter((e) => e !== n), l = { ...e };
	return c.length === 0 ? delete l[i] : l[i] = {
		jobId: i,
		company: t.company || a?.company || "Employer",
		position: t.position || a?.position || "Role",
		location: t.location ?? a?.location ?? "",
		status: t.status || a?.status || "Saved",
		source: t.source || a?.source || "manual",
		description: t.description ?? a?.description ?? "",
		routeIds: c,
		updatedAt: (/* @__PURE__ */ new Date()).toISOString()
	}, l;
}
function Mn(e, t, n, r, i) {
	let a = n.trim();
	if (!a) return !1;
	try {
		let n = st(window.localStorage.getItem("career_engine_career_plan_tasks_v1")) || [], o = {
			id: t,
			title: a,
			context: r || "Career Plan",
			done: i,
			source: "Career Plan",
			updatedAt: (/* @__PURE__ */ new Date()).toISOString()
		}, s = [o, ...n.filter((e) => e.id !== t)];
		window.localStorage.setItem(Et, JSON.stringify(s));
		let c = ut(e);
		if (c) {
			let n = Array.isArray(c.learning) ? c.learning : [], o = `cp-task-${t}`, s = n.findIndex((e) => e.id === o), l = {
				id: o,
				title: a,
				topic: r || "Career Plan",
				status: i ? "Completed" : "In Progress",
				notes: "Synced from Career Plan workspace",
				updatedAt: (/* @__PURE__ */ new Date()).toISOString()
			}, u = s >= 0 ? n.map((e, t) => t === s ? {
				...e,
				...l
			} : e) : [l, ...n], d = JSON.stringify({
				...c,
				learning: u
			});
			e ? e.setShellStorageItem(Xt, d) : window.localStorage.setItem(Xt, d);
		}
		return window.dispatchEvent(new CustomEvent("ce:career-plan-task-synced", { detail: o })), !0;
	} catch {
		return !1;
	}
}
function Nn(e, t) {
	let n = vt(e ? {
		getTargetSettings: e.getTargetSettings,
		syncTargetSettings: () => void 0,
		getOuterPanelsCollapsed: e.getOuterPanelsCollapsed,
		setOuterPanelsCollapsed: e.setOuterPanelsCollapsed,
		openTab: e.openTab,
		openSettings: e.openSettings,
		sendToAiChat: e.sendToAiChat,
		showToast: e.notifyToast,
		getShellStorageItem: e.getShellStorageItem,
		setShellStorageItem: e.setShellStorageItem
	} : void 0), r = [], i = st(typeof window < "u" ? window.localStorage.getItem(Yt) : null);
	i && ((Array.isArray(i.workExperience) ? i.workExperience : []).forEach((e, t) => {
		if (!e || typeof e != "object") return;
		let n = e, i = String(n.role || n.title || "Role"), a = String(n.company || n.organization || ""), o = String(n.period || [n.startDate, n.endDate].filter(Boolean).join(" – "));
		r.push({
			id: `prof-exp-${String(n.id || t)}`,
			kind: "profile",
			sourceId: `exp:${String(n.id || t)}`,
			label: a ? `${i} — ${a}` : i,
			detail: o ? `Profile experience · ${o}` : "Profile experience"
		});
	}), (Array.isArray(i.education) ? i.education : []).forEach((e, t) => {
		if (!e || typeof e != "object") return;
		let n = e, i = String(n.school || n.institution || "Institution"), a = String(n.degree || n.program || n.field || "Education");
		r.push({
			id: `prof-edu-${String(n.id || t)}`,
			kind: "profile",
			sourceId: `edu:${String(n.id || t)}`,
			label: `${a} — ${i}`,
			detail: String(n.period || n.status || "Profile education")
		});
	}), (Array.isArray(i.certifications) ? i.certifications : []).forEach((e, t) => {
		if (!e || typeof e != "object") return;
		let n = e, i = String(n.name || n.title || "Credential"), a = String(n.issuer || n.organization || "");
		r.push({
			id: `prof-cert-${String(n.id || t)}`,
			kind: "profile",
			sourceId: `cert:${String(n.id || t)}`,
			label: a ? `${i} (${a})` : i,
			detail: String(n.date || n.status || "Profile certification")
		});
	}));
	for (let e of n.resumes) r.push({
		id: `res-${e.id}`,
		kind: "resume",
		sourceId: e.id,
		label: e.title,
		detail: `${e.source}${e.headline ? ` · ${e.headline}` : ""}`
	});
	for (let e of n.projects) {
		let t = $t(e.url);
		r.push({
			id: `proj-${e.id}`,
			kind: "portfolio",
			sourceId: e.id,
			label: e.title,
			detail: `${e.source} · ${e.category}${e.tools.length ? ` (${e.tools.slice(0, 3).join(", ")})` : ""}`,
			...t ? { url: t } : {}
		});
	}
	let a = [], o = 0, s = null;
	if (typeof window < "u") {
		let e = st(window.localStorage.getItem(dt));
		if (e && Array.isArray(e.sessions)) {
			o = e.sessions.length;
			for (let t of e.sessions) {
				let e = t.company || "Interview session", r = t.position || "Target role", i = Array.isArray(t.structuredItems) ? t.structuredItems : [];
				for (let n of i) (n.category === "gap" || n.category === "concern" || n.category === "task" && !n.done) && a.push({
					id: `${t.id}:${n.id}`,
					text: n.text,
					kind: n.category,
					company: e,
					position: r,
					done: n.done
				});
				if (t.jobPosting) {
					let i = bt(t.jobPosting, n.skills);
					for (let n of i.gaps.slice(0, 6)) a.some((t) => t.text.toLowerCase() === n.toLowerCase() && t.company === e) || a.push({
						id: `${t.id}:kw:${n}`,
						text: `Role keyword gap: ${n}`,
						kind: "gap",
						company: e,
						position: r
					});
				}
			}
		}
		let t = st(window.localStorage.getItem(ft));
		t && Number.isFinite(t.averagePreparationPct) && (s = t.averagePreparationPct);
	}
	let c = /* @__PURE__ */ new Map();
	for (let e of n.opportunities) c.set(e.id, {
		id: e.id,
		company: e.company,
		position: e.position,
		location: e.location,
		status: e.status,
		description: e.description,
		source: e.kind
	});
	if (typeof window < "u") for (let e of Zt) {
		let t = st(window.localStorage.getItem(e)), n = Array.isArray(t) ? t : t && typeof t == "object" ? Object.values(t) : [];
		for (let e of n) {
			if (!e || typeof e != "object") continue;
			let t = e, n = String(t.company || t.employer || "").trim(), r = String(t.title || t.position || t.role || "").trim();
			if (!n && !r) continue;
			let i = An({
				id: typeof t.id == "string" ? t.id : void 0,
				company: n,
				position: r
			});
			c.has(i) || c.set(i, {
				id: i,
				company: n || "Employer",
				position: r || "Saved role",
				location: String(t.location || "Columbus, OH"),
				status: String(t.status || "Saved"),
				description: String(t.description || t.snippet || ""),
				source: "columbus-jobs"
			});
		}
	}
	for (let e of Object.values(t)) c.has(e.jobId) || c.set(e.jobId, {
		id: e.jobId,
		company: e.company,
		position: e.position,
		location: e.location,
		status: e.status,
		description: e.description || "",
		source: e.source
	});
	return {
		snapshot: n,
		evidenceOptions: r,
		interviewGaps: a,
		interviewSessionCount: o,
		interviewAvgPrepPct: s,
		jobs: Array.from(c.values())
	};
}
function Pn(e) {
	return `# Career Progression Routes\n\n${e.routes.map((t) => {
		let n = bn(e, t), r = t.notes.map((t) => `### ${t.title} (${t.type})\n\n${t.body || "_No body text_"}\n\nLinks: ${t.links.map((t) => `${tn(e.nodes, t.to)} (${t.type})`).join(", ") || "None"}\n\n${t.tasks.map((e) => `- [${e.done ? "x" : " "}] ${e.text}`).join("\n")}`).join("\n\n"), i = Ht.map((e) => `- **${e}:** ${t.comparison[e] || "Not evaluated"}`).join("\n");
		return [
			`## ${t.name}`,
			"",
			t.objective || "",
			"",
			`- **Status:** ${t.status} · **Priority:** ${t.priority} · **Timeline:** ${t.duration || "Not set"}`,
			`- **Progress:** ${n.done}/${n.total} criteria (${n.pct}%)`,
			`- **Path:** ${t.waypoints.map((t) => tn(e.nodes, t)).join(" → ") || "No waypoints"}`,
			t.risks ? `- **Risks / blockers:** ${t.risks}` : "",
			t.documents ? `- **Documents / requirements:** ${t.documents}` : "",
			"",
			r,
			"",
			"### Comparison Notes",
			i
		].filter((e) => e !== void 0).join("\n");
	}).join("\n\n---\n\n")}\n`;
}
function Fn(e, t, n) {
	let r = mn(e) || e.routes[0], i = bn(e, r), a = _n(e, r), o = e.nodes.find((e) => e.type === "position" && e.status === "current");
	if (n === "internal-backup") {
		let t = Sn(e), n = Number(t.record.living || 0) + Number(t.record.operating || 0), a = Number(t.record.revenue || 0) - Number(t.record.operating || 0), s = n > 0 && t.record.savings !== null ? `${(t.record.savings / n).toFixed(1)} months` : "Not calculated";
		return [
			"# Career Progression Plan — Full Internal Export",
			"_Export boundary: Internal backup (includes private notes, risks, reflections, and financial planning inputs)_",
			"",
			`- **Active route:** ${r?.name || "None"}`,
			`- **Current stage:** ${o ? `${P(o.level)} · ${o.title}` : "Not set"}`,
			`- **Progress:** ${i.done}/${i.total} criteria (${i.pct}%)`,
			`- **Financial snapshot (${t.routeScoped ? t.routeScoped.name : "Shared"}):** Savings ${t.record.savings ?? "blank"} · Monthly spend ${en(n)} · Net business income ${en(a)} · Runway ${s}`,
			"",
			Pn(e)
		].join("\n");
	}
	let s = (r?.waypoints || []).map((t) => F(e.nodes, t)).filter((e) => !!(e && e.level !== 3)), c = a.flatMap((e) => [...(e.evidenceLinks || []).map((t) => `- **${e.title}** (${t.kind}): ${t.label}`), ...e.evidence.trim() ? [`- **${e.title}:** ${e.evidence.trim()}`] : []]), l = (r?.notes || []).filter((e) => !qt.has(e.type)), u = Object.values(t).filter((e) => r && e.routeIds.includes(r.id));
	return [
		`# Career Development Summary${r ? ` — ${r.name.replace(/Employment recovery/gi, "Target Trajectory")}` : ""}`,
		"_Export boundary: Employer-safe (private planning notes, risks, recovery reflections, and financial inputs excluded)_",
		"",
		r?.objective ? `**Focus objective:** ${r.objective}` : "",
		`- **Recorded milestone completion:** ${i.done}/${i.total} (${i.pct}%)`,
		`- **Target timeline:** ${r?.duration || "Ongoing"}`,
		"",
		"## Target Progression Stages",
		...s.length ? s.map((e) => `- **${P(e.level)} · ${e.title}** — ${e.sub}${e.duration ? ` (${e.duration})` : ""}`) : ["- Defined internally across active development stages."],
		"",
		"## Active Development Focus",
		...a.filter((e) => e.type === "development" || e.type === "assessment").slice(0, 12).map((e) => `- **${e.title}**${e.sub ? ` — ${e.sub}` : ""}`),
		...c.length ? [
			"",
			"## Documented Evidence & Portfolio References",
			...c
		] : [],
		...l.length ? [
			"",
			"## Key Goals & Milestones",
			...l.map((e) => `### ${e.title}\n${e.body.trim()}`)
		] : [],
		...u.length ? [
			"",
			"## Aligned Target Roles",
			...u.map((e) => `- ${e.position} — ${e.company} (${e.status})`)
		] : []
	].filter((e) => e !== void 0).join("\n").trim() + "\n";
}
function In(e, t, n) {
	if (n === "internal-backup") return JSON.stringify(e, null, 2);
	let r = mn(e), i = bn(e, r);
	return JSON.stringify({
		exportBoundary: "employer-safe",
		activeRoute: r ? {
			name: r.name.replace(/Employment recovery/gi, "Target Trajectory"),
			objective: r.objective,
			status: r.status,
			duration: r.duration,
			progressPct: i.pct,
			stages: r.waypoints.map((t) => F(e.nodes, t)).filter((e) => !!(e && e.level !== 3)).map((e) => ({
				grade: P(e.level),
				title: e.title,
				subtitle: e.sub,
				evidence: e.evidence,
				evidenceLinks: e.evidenceLinks || []
			}))
		} : null,
		assignedRoles: Object.values(t).filter((e) => r && e.routeIds.includes(r.id)).map((e) => ({
			company: e.company,
			position: e.position,
			status: e.status
		}))
	}, null, 2);
}
function Ln(e) {
	if (typeof document > "u" || typeof window > "u") return;
	let t = "ce-career-plan-print-host", n = "ce-career-plan-print-style";
	document.getElementById(t)?.remove(), document.getElementById(n)?.remove();
	let r = document.createElement("style");
	r.id = n, r.textContent = `
    #${t} { display: none; }
    @media print {
      @page { size: landscape; margin: 0.32in; }
      body > *:not(#${t}) { display: none !important; }
      #${t} {
        display: block !important;
        background: #ffffff !important;
        color: #161a1d !important;
        font-family: "DM Sans", "Plus Jakarta Sans", system-ui, sans-serif !important;
      }
      #${t} svg { width: 100%; height: auto; display: block; }
    }
  `;
	let i = e.routeLayers.paths && hn(e).some((e) => e.visible), a = i ? 92 : 0, o = St + a, s = (e, t, n) => {
		let r = document.createElementNS("http://www.w3.org/2000/svg", e);
		for (let [e, n] of Object.entries(t)) r.setAttribute(e, String(n));
		return n !== void 0 && (r.textContent = n), r;
	}, c = s("svg", {
		viewBox: `0 0 ${o} 838`,
		width: o,
		height: 838
	});
	c.appendChild(s("rect", {
		x: 0,
		y: 0,
		width: o,
		height: 838,
		fill: "#ffffff",
		stroke: "#c7cfd6",
		"stroke-width": 1
	})), c.appendChild(s("text", {
		x: a + 14,
		y: 24,
		"font-size": 13,
		"font-weight": 700,
		"letter-spacing": "0.06em",
		fill: "#15191d"
	}, "CAREER DEVELOPMENT MATRIX"));
	let l = mn(e), u = l ? `ACTIVE ROUTE: ${l.name.toUpperCase()}  ·  PERSONAL GRADES / 2026 → FUTURE` : "PERSONAL GRADES / DEVELOPMENT PATH / 2026 → FUTURE";
	c.appendChild(s("text", {
		x: a + 14,
		y: 39,
		"font-size": 9,
		"letter-spacing": "0.06em",
		fill: "#52606d"
	}, u)), c.appendChild(s("rect", {
		x: a,
		y: 48,
		width: St,
		height: 26,
		fill: "#f3f5f7",
		stroke: "#cbd2d9",
		"stroke-width": .8
	}));
	for (let e of Ot) c.appendChild(s("text", {
		x: a + e.x + 8,
		y: 64,
		"font-size": 8.5,
		"font-weight": 700,
		"letter-spacing": "0.06em",
		fill: "#334e68"
	}, e.label));
	for (let e of [
		64,
		324,
		674
	]) c.appendChild(s("line", {
		x1: a + e,
		y1: 48,
		x2: a + e,
		y2: 808,
		stroke: "#d9e2ec",
		"stroke-width": .9
	}));
	for (let t of jt) {
		let n = Dt(t.level);
		c.appendChild(s("line", {
			x1: a,
			y1: n,
			x2: a + St,
			y2: n,
			stroke: "#e4e7eb",
			"stroke-width": .8
		}));
		let r = F(e.nodes, `p${t.level}`)?.status === "current";
		c.appendChild(s("text", {
			x: a + 14,
			y: n + 31,
			"font-size": 10.5,
			"font-weight": r ? 700 : 600,
			fill: r ? "#047857" : "#3e4c59"
		}, `${P(t.level)}${r ? " ●" : ""}`));
	}
	let d = s("defs", {}), f = s("marker", {
		id: "cpPrintArr",
		viewBox: "0 0 8 8",
		refX: 7,
		refY: 4,
		markerWidth: 5,
		markerHeight: 5,
		orient: "auto"
	});
	if (f.appendChild(s("path", {
		d: "M0 0L8 4L0 8Z",
		fill: "#616e7c"
	})), d.appendChild(f), c.appendChild(d), e.routeLayers.base) for (let t of e.edges) {
		let n = F(e.nodes, t.from), r = F(e.nodes, t.to);
		if (!n || !r) continue;
		let i;
		if (t.vertical) {
			let e = a + n.x + 12, t = n.y, o = a + r.x + 12, s = r.y + r.h;
			i = `M${e} ${t} V${(t + s) / 2} H${o} V${s + 1}`;
		} else {
			let e = a + n.x + n.w, t = n.y + n.h / 2, o = a + r.x, s = r.y + r.h / 2, c = o >= e + 5 ? (e + o) / 2 : Math.max(e, o) + 10;
			i = o >= e + 5 ? `M${e} ${t} H${c} V${s} H${o - 1}` : `M${e} ${t} H${c} V${s - 10} H${o - 8} V${s} H${o - 1}`;
		}
		c.appendChild(s("path", {
			d: i,
			fill: "none",
			stroke: "#7b8794",
			"stroke-width": .9,
			...t.custom ? { "stroke-dasharray": "4 3" } : {},
			"marker-end": "url(#cpPrintArr)"
		}));
	}
	i && hn(e).filter((e) => e.visible).forEach((t, n) => {
		let r = Qt(t.color), i = a - 14 - n % 6 * 11, o = t.waypoints.map((t) => F(e.nodes, t)).filter((e) => !!e);
		for (let e = 1; e < o.length; e++) {
			let t = o[e - 1], n = o[e], l = `M${a + t.x - 2} ${t.y + t.h / 2} H${i} V${n.y + n.h / 2} H${a + n.x - 2}`;
			c.appendChild(s("path", {
				d: l,
				fill: "none",
				stroke: r,
				"stroke-width": 2.2,
				"stroke-linejoin": "round"
			}));
		}
		for (let e of o) c.appendChild(s("rect", {
			x: a + e.x - 2.5,
			y: e.y - 2.5,
			width: e.w + 5,
			height: e.h + 5,
			rx: 3,
			fill: "none",
			stroke: r,
			"stroke-width": 1.4
		}));
	});
	let p = {
		done: {
			bg: "#ecfdf5",
			border: "#6ee7b7",
			text: "#064e3b"
		},
		current: {
			bg: "#d1fae5",
			border: "#059669",
			text: "#022c22"
		},
		planned: {
			bg: "#f8fafc",
			border: "#cbd5e1",
			text: "#1e293b"
		},
		blocked: {
			bg: "#fef2f2",
			border: "#fca5a5",
			text: "#7f1d1d"
		},
		foundation: {
			bg: "#eff6ff",
			border: "#93c5fd",
			text: "#1e3a8a"
		}
	}, m = (e, t) => e.length > t ? `${e.slice(0, t - 1)}…` : e;
	for (let t of e.nodes) {
		let e = p[t.status] || p.planned;
		c.appendChild(s("rect", {
			x: a + t.x,
			y: t.y,
			width: t.w,
			height: t.h,
			rx: 3,
			fill: e.bg,
			stroke: e.border,
			"stroke-width": t.status === "current" ? 1.6 : .9
		}));
		let n = Math.max(10, Math.floor((t.w - 10) / 5.4));
		c.appendChild(s("text", {
			x: a + t.x + 6,
			y: t.y + (t.h >= 40 ? 16 : 14),
			"font-size": t.type === "assessment" ? 9.5 : 9.2,
			"font-weight": 700,
			fill: e.text
		}, m(t.title, n))), t.sub && c.appendChild(s("text", {
			x: a + t.x + 6,
			y: t.y + (t.h >= 40 ? 29 : 26),
			"font-size": 7.4,
			fill: "#475569"
		}, m(t.sub, Math.max(12, Math.floor((t.w - 10) / 4.2)))));
	}
	c.appendChild(s("line", {
		x1: a,
		y1: 808,
		x2: a + St,
		y2: 808,
		stroke: "#cbd5e1",
		"stroke-width": .8
	})), c.appendChild(s("text", {
		x: a + 12,
		y: 825,
		"font-size": 8.2,
		fill: "#475569"
	}, "Legend:  Green tint = Previous experience  ·  Bold emerald = Current focus  ·  Slate = Planned  ·  Blue = Foundation  ·  Red = Blocked  ·  Dashed = Custom edge")), c.appendChild(s("text", {
		x: a + St - 12,
		y: 825,
		"font-size": 8.2,
		"text-anchor": "end",
		fill: "#475569"
	}, `Advance ↑ when requirements are met  ·  Printed ${(/* @__PURE__ */ new Date()).toISOString().slice(0, 10)}`)), i && c.appendChild(s("text", {
		x: 12,
		y: 64,
		"font-size": 7.5,
		"font-weight": 700,
		fill: "#475569"
	}, "ROUTES"));
	let h = document.createElement("div");
	h.id = t, h.appendChild(c), document.head.appendChild(r), document.body.appendChild(h);
	let g = () => {
		document.getElementById(t)?.remove(), document.getElementById(n)?.remove(), window.removeEventListener("afterprint", g);
	};
	window.addEventListener("afterprint", g), window.setTimeout(() => {
		window.print(), window.setTimeout(g, 4e3);
	}, 50);
}
// src/career-plan/actionRunner.ts
function Rn(e, t, n, r) {
	let i = mn(t) || t.routes[0], a = i?.name || "Active route", o = bn(t, i), s = _n(t, i), c = (i?.waypoints || []).map((e) => F(t.nodes, e)).filter((e) => !!e), l = s.filter((e) => e.type === "assessment"), u = s.filter((e) => e.type === "development"), d = [...s.flatMap((e) => e.tasks.filter((e) => !e.done).map((t) => ({
		label: `${P(e.level)} ${e.title}`,
		text: t.text
	}))), ...(i?.notes || []).flatMap((e) => e.tasks.filter((e) => !e.done).map((t) => ({
		label: `Note: ${e.title}`,
		text: t.text
	})))], f = Object.values(r).filter((e) => i && e.routeIds.includes(i.id)), p = n.snapshot.skills.filter((e) => e.verified), m = n.interviewGaps.filter((e) => e.kind === "gap" || e.kind === "concern");
	switch (e) {
		case "analyze-route": {
			let t = s.filter((e) => !e.evidence.trim() && (!e.evidenceLinks || e.evidenceLinks.length === 0)), n = [
				`### Route analysis — ${a}`,
				"",
				i?.objective ? `**Objective:** ${i.objective}` : "_No objective text recorded yet._",
				`- **Status / priority:** ${i?.status || "Planned"} · ${i?.priority || "Medium"} · Timeline: ${i?.duration || "Not set"}`,
				`- **Waypoints (${c.length}):** ${c.map((e) => `${P(e.level)} ${e.title}`).join(" → ") || "None"}`,
				`- **Resolved dependencies:** ${l.length} assessments · ${u.length} development programs`,
				`- **Criteria completion:** ${o.done}/${o.total} (${o.pct}%)`,
				`- **Blocks without linked evidence:** ${t.length}/${s.length}`,
				`- **Assigned jobs / applications:** ${f.length}`,
				"",
				`**Next recorded criterion:** ${o.next}`,
				i?.risks ? `**Recorded risks:** ${i.risks}` : "**Recorded risks:** None recorded yet — document key blockers in Route details."
			].join("\n");
			return {
				actionId: e,
				title: `Route analysis · ${a}`,
				summary: `${o.stages} stages · ${o.done}/${o.total} criteria (${o.pct}%) · ${t.length} blocks need evidence`,
				markdown: n,
				targetTab: "Route overview",
				applyNote: {
					title: `Analysis — ${(/* @__PURE__ */ new Date()).toISOString().slice(0, 10)}`,
					type: "Strategy",
					body: `${o.done}/${o.total} criteria complete (${o.pct}%). Next milestone: ${o.next}. ${t.length} resolved blocks still lack attached evidence.`
				}
			};
		}
		case "identify-gaps": {
			let t = l.filter((e) => e.status !== "done" && e.tasks.some((e) => !e.done)), r = [
				`### Qualification & readiness gaps — ${a}`,
				"",
				`- **Tracked Career Engine skills:** ${n.snapshot.skills.length} total (${p.length} verified)`,
				`- **Outstanding route assessments:** ${t.length}/${l.length}`,
				...t.slice(0, 8).map((e) => `  - **${P(e.level)} ${e.title}** (${e.sub}) — ${e.evidence || e.evidenceLinks?.length ? "Evidence attached" : "No evidence recorded"}`),
				"",
				m.length ? `**Open gaps & concerns from Interview Workspace (${m.length}):**` : "**Interview Workspace gaps:** None logged across saved interview sessions.",
				...m.slice(0, 8).map((e) => `- [${e.kind}] ${e.text} _(${e.position} · ${e.company})_`)
			].join("\n"), i = [...t.slice(0, 3).map((e) => `Collect evidence for ${P(e.level)} ${e.title} (${e.sub})`), ...m.slice(0, 2).map((e) => `Address interview signal: ${e.text}`)];
			return {
				actionId: e,
				title: "Qualification gap review",
				summary: `${t.length} open assessments · ${m.length} Interview Workspace gap signals`,
				markdown: r,
				targetTab: "Assessments",
				applyTasks: i.length ? i : void 0
			};
		}
		case "generate-dev-plan": {
			let t = u.slice(0, 8).map((e, t) => `${t + 1}. **${P(e.level)} · ${e.title} (${e.sub})** — ${e.tasks.filter((e) => !e.done)[0]?.text || "All listed criteria checked"}`), n = m[0] ? `\n**Immediate interview-aligned focus:** ${m[0].text} (${m[0].company})` : "", r = [
				`### Development sequence — ${a}`,
				"",
				t.length ? t.join("\n") : "_Add waypoints to this route to resolve connected training & development programs._",
				n
			].filter(Boolean).join("\n");
			return {
				actionId: e,
				title: `Development plan · ${a}`,
				summary: `${u.length} training & development blocks sequenced`,
				markdown: r,
				targetTab: "Development",
				applyNote: {
					title: "Development sequence",
					type: "Training",
					body: u.slice(0, 6).map((e) => `${P(e.level)} ${e.sub}: ${e.title}`).join("\n"),
					tasks: u.slice(0, 4).map((e) => `Outline completion scope for ${P(e.level)} ${e.title}`)
				}
			};
		}
		case "evaluate-readiness": {
			let t = s.reduce((e, t) => e + (t.evidenceLinks?.length || 0) + +!!t.evidence.trim(), 0), r = s.filter((e) => e.status === "blocked"), i = [
				`### Career readiness snapshot — ${a}`,
				"",
				`- **Criteria completed:** ${o.done}/${o.total} (${o.pct}%)`,
				`- **Evidence entries attached:** ${t} across ${s.length} resolved blocks`,
				`- **Blocked items:** ${r.length}${r.length ? ` (${r.map((e) => `${P(e.level)} ${e.title}`).join(", ")})` : ""}`,
				`- **Available Profile / Resume / Portfolio items to link:** ${n.evidenceOptions.length}`,
				`- **Interview Workspace average prep:** ${n.interviewAvgPrepPct === null ? "No sessions measured yet" : `${n.interviewAvgPrepPct}% across ${n.interviewSessionCount} session(s)`}`,
				"",
				"_This check summarizes recorded progress and evidence only; it does not predict hiring outcomes._"
			].join("\n");
			return {
				actionId: e,
				title: "Career readiness evaluation",
				summary: `${o.pct}% criteria · ${t} evidence refs · ${r.length} blocked`,
				markdown: i,
				targetTab: "Route overview"
			};
		}
		case "review-advancement": {
			let t = c.map((e) => {
				let t = e.tasks.filter((e) => e.done).length, n = e.tasks.find((e) => !e.done)?.text || "All stage criteria marked complete";
				return `- **${P(e.level)} · ${e.title}** (${t}/${e.tasks.length}) — Next: ${n}`;
			});
			return {
				actionId: e,
				title: "Advancement requirements review",
				summary: `${c.length} waypoint stages checked`,
				markdown: [
					`### Stage advancement requirements — ${a}`,
					"",
					...t.length ? t : ["_No waypoints linked to the active route._"]
				].join("\n"),
				targetTab: "Milestones"
			};
		}
		case "generate-tasks": {
			let t = d.slice(0, 6).map((e) => `${e.label}: ${e.text}`);
			return {
				actionId: e,
				title: "Milestone task queue",
				summary: `${t.length} open tasks ready to sync into workspace Tasks`,
				markdown: t.length ? [
					`### Open milestone tasks — ${a}`,
					"",
					...t.map((e) => `- [ ] ${e}`)
				].join("\n") : "All recorded criteria on the active route are currently marked complete.",
				targetTab: "Milestones",
				applyTasks: t
			};
		}
		case "compare-strategies": {
			let n = gn(t), r = n.map((e) => {
				let n = bn(t, e), r = Ht.filter((t) => !!e.comparison[t]?.trim()).length;
				return `- **${e.name}** (${e.status}, ${e.priority}) — ${n.stages} stages · ${n.done}/${n.total} criteria (${n.pct}%) · ${r}/${Ht.length} comparison fields completed`;
			});
			return {
				actionId: e,
				title: "Route strategy comparison",
				summary: `Comparing ${n.length} career route(s) without fabricated rankings`,
				markdown: [
					"### Career route comparison summary",
					"",
					...r,
					"",
					"_Fill any blank criteria cells in the Route comparison table to record side-by-side assumptions honestly._"
				].join("\n"),
				targetTab: "Route comparison"
			};
		}
		case "evaluate-financial": {
			let { record: n, routeScoped: r } = Sn(t), i = Number(n.living || 0) + Number(n.operating || 0), a = Number(n.revenue || 0) - Number(n.operating || 0), o = i > 0 && n.savings !== null ? n.savings / i : null, s = [];
			return n.savings === null && s.push("available savings"), n.living === null && s.push("monthly living expenses"), n.operating === null && s.push("monthly business operating expenses"), n.revenue === null && s.push("monthly business revenue"), {
				actionId: e,
				title: `Financial readiness (${r ? r.name : "Shared"})`,
				summary: o === null ? "Enter savings and expenses in Financial view to compute runway" : `Runway ${o.toFixed(1)} mo · Monthly spend ${en(i)}`,
				markdown: [
					`### Financial readiness check — ${r ? r.name : "Shared baseline"}`,
					"",
					`- **Available savings:** ${n.savings === null ? "Not entered" : en(n.savings)}`,
					`- **Monthly living expenses:** ${n.living === null ? "Not entered" : en(n.living)}`,
					`- **Monthly operating expenses:** ${n.operating === null ? "Not entered" : en(n.operating)}`,
					`- **Monthly business revenue:** ${n.revenue === null ? "Not entered" : en(n.revenue)}`,
					`- **Combined monthly spend:** ${en(i)}`,
					`- **Net business income after operating costs:** ${en(a)}`,
					`- **Estimated cash runway (no income):** ${o === null ? "Enter monthly expenses & savings" : `${o.toFixed(1)} months`}`,
					s.length ? `\n**Missing inputs:** ${s.join(", ")}. Calculations treat missing expenses/revenue as zero.` : ""
				].filter(Boolean).join("\n"),
				targetTab: "Financial"
			};
		}
		case "review-business": {
			let n = t.nodes.filter((e) => e.type === "position" && e.level >= 7).sort((e, t) => e.level - t.level), r = n.map((e) => {
				let t = e.tasks.filter((e) => e.done).length;
				return `- **${P(e.level)} · ${e.title}** (${t}/${e.tasks.length}) — ${e.tasks.find((e) => !e.done)?.text || "Complete"}`;
			});
			return {
				actionId: e,
				title: "Business ownership readiness",
				summary: `${n.length} independent & ownership stages (L07–L12) reviewed`,
				markdown: [
					"### Business readiness checklist (L07 → L12)",
					"",
					...r,
					"",
					"Validate paying customer demand, operating costs, legal/licensing checks, and cash runway before reducing salaried income."
				].join("\n"),
				targetTab: "Business"
			};
		}
		case "generate-report": return {
			actionId: e,
			title: "Career progression report (employer-safe)",
			summary: "Excludes private planning notes, reflections, risks, and financial inputs",
			markdown: Fn(t, r, "employer-safe"),
			targetTab: "Route overview"
		};
		default: return {
			actionId: e,
			title: "Career Plan update",
			summary: "Action completed.",
			markdown: ""
		};
	}
}
async function zn(e, t, n, r) {
	let i = Rn(e, t, n, r);
	if (e !== "generate-report") {
		let e = mn(t), r = [
			`Candidate: ${n.snapshot.candidateName} (${n.snapshot.headline})`,
			`Active route: ${e?.name || "None"} (${e?.status || "Planned"})`,
			`Objective: ${e?.objective || "Not set"}`,
			`Tracked skills (${n.snapshot.skills.length}): ${n.snapshot.skills.slice(0, 18).map((e) => e.name).join(", ") || "None"}`
		].join("\n"), a = await at("You are a grounded, factual career progression planning assistant. Never fabricate employers, credentials, rankings, financial forecasts, or hiring probabilities. Keep output concise, structured in plain Markdown, and honest about missing inputs.", `Task: ${i.title}\n\n${r}\n\nGrounded baseline (preserve factual accuracy):\n${i.markdown}`);
		if (a) return {
			id: _t("cpact"),
			...i,
			markdown: a.text,
			source: "ai",
			providerLabel: a.providerLabel,
			createdAt: (/* @__PURE__ */ new Date()).toISOString()
		};
	}
	return {
		id: _t("cpact"),
		...i,
		source: "local",
		providerLabel: "Structured local draft",
		createdAt: (/* @__PURE__ */ new Date()).toISOString()
	};
}
// ../../node_modules/react/cjs/react-jsx-runtime.production.js
var Bn = /* @__PURE__ */ o(((e) => {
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
})), I = (/* @__PURE__ */ o(((e, t) => {
	t.exports = Bn();
})))(), L = "w-full px-2.5 py-1.5 text-[12px] bg-[#22262c] border border-[#303642] rounded-[3px] text-[#eceff4] placeholder-[#6d7787] focus:outline-none focus:border-[#3b82f6] disabled:opacity-50", Vn = "block text-[10.5px] font-medium text-[#9aa4b2] mt-2.5 mb-1", Hn = "inline-flex items-center justify-center gap-1 px-2 py-1 text-[11px] bg-[#22262c] hover:bg-[#2a3038] border border-[#303642] rounded-[3px] text-[#d5dce6] whitespace-nowrap disabled:opacity-40 cursor-pointer", Un = ({ state: e, routeInspect: t, routeMode: n, evidenceOptions: r, width: i, onClose: a, onResizeStart: o, onUpdateNode: s, onDeleteNode: c, onSelectNode: l, onRemoveEdge: u, onOpenKnowledgeForSource: d, onSyncTask: f, onSelectRoute: p, onUpdateRoute: m, onDeleteRoute: h, onDuplicateRoute: g, onAddNote: _, onUpdateNote: v, onDeleteNote: y, onAddWaypoint: b, onMoveWaypoint: x, onRemoveWaypoint: ee, onAddNoteLink: te, onUpdateNoteLinkType: C, onRemoveNoteLink: w, onToggleNoteAutoLink: ae, onToggleRouteMode: se }) => {
	let [ce, de] = (0, S.useState)(""), [he, _e] = (0, S.useState)(""), [ve, ye] = (0, S.useState)(e.nodes[0]?.id || "p3"), [be, xe] = (0, S.useState)(!1), [we, E] = (0, S.useState)(!1), [D, Te] = (0, S.useState)("all"), Ee = t ? e.routes.find((e) => e.id === t.route) : void 0, De = Ee && t?.note ? Ee.notes.find((e) => e.id === t.note) : void 0, Oe = Ee ? void 0 : F(e.nodes, e.selected);
	(0, S.useEffect)(() => {
		xe(!1), de(""), _e(""), E(!1);
	}, [
		e.selected,
		t?.route,
		t?.note
	]);
	let O = De ? "Planning note inspector" : Ee ? "Route inspector" : "Block inspector";
	return /* @__PURE__ */ (0, I.jsxs)("aside", {
		className: "relative flex flex-col shrink-0 bg-[#181b20] border-l border-[#2b3038] min-h-0",
		style: { width: `${i}px` },
		children: [
			/* @__PURE__ */ (0, I.jsx)("div", {
				role: "separator",
				"aria-orientation": "vertical",
				"aria-label": "Resize inspector",
				onPointerDown: o,
				className: "absolute -left-1 top-0 bottom-0 w-2 cursor-col-resize hover:bg-[#3b82f6]/30 z-20"
			}),
			/* @__PURE__ */ (0, I.jsxs)("div", {
				className: "flex items-center justify-between px-3 h-9 shrink-0 border-b border-[#282e37] bg-[#1b1e23]",
				children: [/* @__PURE__ */ (0, I.jsx)("span", {
					className: "cp-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-[#9aa4b2]",
					children: O
				}), /* @__PURE__ */ (0, I.jsx)("button", {
					type: "button",
					onClick: a,
					"aria-label": "Close inspector",
					className: "p-1 text-[#8c96a6] hover:text-[#eceff4] cursor-pointer",
					children: /* @__PURE__ */ (0, I.jsx)(Le, { className: "w-3.5 h-3.5" })
				})]
			}),
			/* @__PURE__ */ (0, I.jsx)("div", {
				className: "flex-1 min-h-0 overflow-y-auto px-3.5 py-3",
				children: Ee ? ((t, r) => {
					let i = bn(e, t), a = t.locked, o = Qt(t.color), s = () => {
						if (!r) return;
						let e = he.trim();
						e && (v(t.id, r.id, { tasks: [...r.tasks, {
							text: e,
							done: !1
						}] }), _e(""));
					};
					return /* @__PURE__ */ (0, I.jsxs)("div", {
						className: "space-y-1",
						children: [
							/* @__PURE__ */ (0, I.jsxs)("div", {
								className: "flex items-center gap-1.5 cp-mono text-[10px] uppercase tracking-[0.06em] text-[#848e9d]",
								children: [/* @__PURE__ */ (0, I.jsx)("span", {
									className: "inline-block w-2 h-2 rounded-[2px]",
									style: { backgroundColor: o }
								}), /* @__PURE__ */ (0, I.jsx)("span", {
									className: "truncate",
									children: t.name
								})]
							}),
							/* @__PURE__ */ (0, I.jsx)("h2", {
								className: "cp-display text-[15px] font-semibold text-[#eceff4] leading-snug",
								children: r ? r.title : t.name
							}),
							/* @__PURE__ */ (0, I.jsxs)("div", {
								className: "flex flex-wrap items-center gap-1.5 pt-1.5",
								children: [
									r && /* @__PURE__ */ (0, I.jsx)("button", {
										type: "button",
										onClick: () => p(t.id, null),
										className: Hn,
										children: "Route details"
									}),
									/* @__PURE__ */ (0, I.jsxs)("button", {
										type: "button",
										onClick: () => m(t.id, { locked: !t.locked }),
										className: Hn,
										children: [a ? /* @__PURE__ */ (0, I.jsx)(Se, { className: "w-3 h-3" }) : /* @__PURE__ */ (0, I.jsx)(Ce, { className: "w-3 h-3" }), a ? "Unlock" : "Lock route"]
									}),
									/* @__PURE__ */ (0, I.jsxs)("button", {
										type: "button",
										onClick: () => m(t.id, { visible: !t.visible }),
										className: Hn,
										children: [t.visible ? /* @__PURE__ */ (0, I.jsx)(pe, { className: "w-3 h-3" }) : /* @__PURE__ */ (0, I.jsx)(me, { className: "w-3 h-3" }), t.visible ? "Hide layer" : "Show layer"]
									})
								]
							}),
							/* @__PURE__ */ (0, I.jsxs)("div", {
								className: "pt-2.5 mt-2.5 border-t border-[#282e37]",
								children: [
									/* @__PURE__ */ (0, I.jsxs)("div", {
										className: "flex items-center justify-between text-[11px]",
										children: [/* @__PURE__ */ (0, I.jsxs)("span", {
											className: "cp-mono font-medium text-[#dce2eb]",
											children: [
												i.done,
												"/",
												i.total,
												" criteria · ",
												i.stages,
												" stages"
											]
										}), /* @__PURE__ */ (0, I.jsxs)("span", {
											className: "cp-mono text-[#34d399]",
											children: [i.pct, "%"]
										})]
									}),
									/* @__PURE__ */ (0, I.jsx)("div", {
										className: "w-full h-1.5 bg-[#252a33] rounded-[2px] overflow-hidden mt-1.5",
										children: /* @__PURE__ */ (0, I.jsx)("div", {
											className: "h-full",
											style: {
												width: `${i.pct}%`,
												backgroundColor: o
											}
										})
									}),
									/* @__PURE__ */ (0, I.jsxs)("p", {
										className: "text-[10.5px] text-[#8d98a8] mt-1.5 leading-snug",
										children: ["Next: ", i.next]
									})
								]
							}),
							r ? /* @__PURE__ */ (0, I.jsxs)(I.Fragment, { children: [
								/* @__PURE__ */ (0, I.jsx)("label", {
									className: Vn,
									children: "Note title"
								}),
								/* @__PURE__ */ (0, I.jsx)("input", {
									type: "text",
									disabled: a,
									value: r.title,
									onChange: (e) => v(t.id, r.id, { title: e.target.value }),
									className: L
								}),
								/* @__PURE__ */ (0, I.jsx)("label", {
									className: Vn,
									children: "Note type"
								}),
								/* @__PURE__ */ (0, I.jsx)("select", {
									disabled: a,
									value: r.type,
									onChange: (e) => v(t.id, r.id, { type: e.target.value }),
									className: L,
									children: Bt.map((e) => /* @__PURE__ */ (0, I.jsx)("option", {
										value: e,
										children: e
									}, e))
								}),
								/* @__PURE__ */ (0, I.jsx)("label", {
									className: Vn,
									children: "Planning notes"
								}),
								/* @__PURE__ */ (0, I.jsx)("textarea", {
									rows: 4,
									disabled: a,
									value: r.body,
									onChange: (e) => v(t.id, r.id, { body: e.target.value }),
									className: L
								})
							] }) : /* @__PURE__ */ (0, I.jsxs)(I.Fragment, { children: [
								/* @__PURE__ */ (0, I.jsx)("label", {
									className: Vn,
									children: "Route name"
								}),
								/* @__PURE__ */ (0, I.jsx)("input", {
									type: "text",
									disabled: a,
									value: t.name,
									onChange: (e) => m(t.id, { name: e.target.value }),
									className: L
								}),
								/* @__PURE__ */ (0, I.jsx)("label", {
									className: Vn,
									children: "Objective"
								}),
								/* @__PURE__ */ (0, I.jsx)("textarea", {
									rows: 2,
									disabled: a,
									value: t.objective,
									onChange: (e) => m(t.id, { objective: e.target.value }),
									className: L
								}),
								/* @__PURE__ */ (0, I.jsx)("label", {
									className: Vn,
									children: "Route color"
								}),
								/* @__PURE__ */ (0, I.jsxs)("div", {
									className: "flex items-center gap-1.5 flex-wrap",
									children: [Ut.map((e) => /* @__PURE__ */ (0, I.jsx)("button", {
										type: "button",
										disabled: a,
										onClick: () => m(t.id, { color: e }),
										"aria-label": `Set color ${e}`,
										className: `w-5 h-5 rounded-[2px] border cursor-pointer disabled:opacity-40 ${o.toLowerCase() === e.toLowerCase() ? "border-white scale-105" : "border-[#2f3642]"}`,
										style: { backgroundColor: e }
									}, e)), /* @__PURE__ */ (0, I.jsx)("input", {
										type: "color",
										disabled: a,
										value: o,
										onChange: (e) => m(t.id, { color: Qt(e.target.value) }),
										className: "w-7 h-6 bg-[#22262c] border border-[#303642] rounded-[2px] cursor-pointer disabled:opacity-40"
									})]
								}),
								/* @__PURE__ */ (0, I.jsxs)("div", {
									className: "grid grid-cols-2 gap-2",
									children: [/* @__PURE__ */ (0, I.jsxs)("div", { children: [/* @__PURE__ */ (0, I.jsx)("label", {
										className: Vn,
										children: "Status"
									}), /* @__PURE__ */ (0, I.jsx)("select", {
										disabled: a,
										value: t.status,
										onChange: (e) => m(t.id, { status: e.target.value }),
										className: L,
										children: Rt.map((e) => /* @__PURE__ */ (0, I.jsx)("option", {
											value: e,
											children: e
										}, e))
									})] }), /* @__PURE__ */ (0, I.jsxs)("div", { children: [/* @__PURE__ */ (0, I.jsx)("label", {
										className: Vn,
										children: "Priority"
									}), /* @__PURE__ */ (0, I.jsx)("select", {
										disabled: a,
										value: t.priority,
										onChange: (e) => m(t.id, { priority: e.target.value }),
										className: L,
										children: zt.map((e) => /* @__PURE__ */ (0, I.jsx)("option", {
											value: e,
											children: e
										}, e))
									})] })]
								}),
								/* @__PURE__ */ (0, I.jsx)("label", {
									className: Vn,
									children: "Estimated timeline"
								}),
								/* @__PURE__ */ (0, I.jsx)("input", {
									type: "text",
									disabled: a,
									value: t.duration,
									placeholder: "e.g. 6–12 months",
									onChange: (e) => m(t.id, { duration: e.target.value }),
									className: L
								}),
								/* @__PURE__ */ (0, I.jsx)("label", {
									className: Vn,
									children: "Risks / blockers"
								}),
								/* @__PURE__ */ (0, I.jsx)("textarea", {
									rows: 2,
									disabled: a,
									value: t.risks,
									placeholder: "Private — stripped from employer-safe export",
									onChange: (e) => m(t.id, { risks: e.target.value }),
									className: L
								}),
								/* @__PURE__ */ (0, I.jsx)("label", {
									className: Vn,
									children: "Documents / financial requirements"
								}),
								/* @__PURE__ */ (0, I.jsx)("textarea", {
									rows: 2,
									disabled: a,
									value: t.documents,
									onChange: (e) => m(t.id, { documents: e.target.value }),
									className: L
								})
							] }),
							/* @__PURE__ */ (0, I.jsxs)("div", {
								className: "pt-3 mt-3 border-t border-[#282e37] space-y-2",
								children: [
									/* @__PURE__ */ (0, I.jsx)("div", {
										className: "text-[11px] font-semibold text-[#e2e7ef]",
										children: r ? "Connected blocks" : "Ordered waypoints"
									}),
									r && /* @__PURE__ */ (0, I.jsxs)("label", {
										className: "flex items-center gap-2 text-[11px] text-[#c7d0dc] cursor-pointer",
										children: [/* @__PURE__ */ (0, I.jsx)("input", {
											type: "checkbox",
											disabled: a,
											checked: r.autoLink !== !1,
											onChange: (e) => ae(t.id, r.id, e.target.checked),
											className: "accent-[#10b981]"
										}), "Auto-link to route waypoints"]
									}),
									/* @__PURE__ */ (0, I.jsx)("p", {
										className: "text-[10px] text-[#838d9c]",
										children: r ? "Attach to positions, assessments, or development blocks." : "First block = start; last block = destination."
									}),
									/* @__PURE__ */ (0, I.jsx)("div", {
										className: "space-y-1.5",
										children: r ? r.links.length === 0 ? /* @__PURE__ */ (0, I.jsx)("p", {
											className: "text-[11px] text-[#7c8696]",
											children: "No blocks connected."
										}) : r.links.map((n, i) => /* @__PURE__ */ (0, I.jsxs)("div", {
											className: "p-1.5 bg-[#1f2329] border border-[#2a303a] rounded-[3px] space-y-1",
											children: [/* @__PURE__ */ (0, I.jsxs)("div", {
												className: "flex items-center justify-between gap-1 text-[11px]",
												children: [/* @__PURE__ */ (0, I.jsxs)("span", {
													className: "truncate text-[#dce2eb]",
													children: [
														i + 1,
														". ",
														tn(e.nodes, n.to),
														n.auto ? /* @__PURE__ */ (0, I.jsx)("span", {
															className: "cp-mono text-[9px] text-[#7c8696]",
															children: " · auto"
														}) : null
													]
												}), /* @__PURE__ */ (0, I.jsx)("button", {
													type: "button",
													disabled: a,
													onClick: () => w(t.id, r.id, i),
													className: "p-0.5 text-[#7c8696] hover:text-rose-300 disabled:opacity-40 cursor-pointer",
													"aria-label": "Remove link",
													children: /* @__PURE__ */ (0, I.jsx)(Le, { className: "w-3 h-3" })
												})]
											}), /* @__PURE__ */ (0, I.jsx)("select", {
												disabled: a,
												value: n.type,
												onChange: (e) => C(t.id, r.id, i, e.target.value),
												className: "w-full px-2 py-1 text-[10.5px] bg-[#252a32] border border-[#323945] rounded-[2px] text-[#d6dde8]",
												children: Vt.map((e) => /* @__PURE__ */ (0, I.jsx)("option", {
													value: e,
													children: e
												}, e))
											})]
										}, `${r.id}-lk-${n.to}-${i}`)) : t.waypoints.length === 0 ? /* @__PURE__ */ (0, I.jsx)("p", {
											className: "text-[11px] text-[#7c8696]",
											children: "No waypoints linked yet."
										}) : t.waypoints.map((n, r) => /* @__PURE__ */ (0, I.jsxs)("div", {
											className: "flex items-center gap-1 px-2 py-1 bg-[#1f2329] border border-[#2a303a] rounded-[3px] text-[11px]",
											children: [
												/* @__PURE__ */ (0, I.jsxs)("button", {
													type: "button",
													onClick: () => l(n),
													className: "flex-1 text-left truncate text-[#dce2eb] hover:text-white cursor-pointer",
													children: [/* @__PURE__ */ (0, I.jsxs)("span", {
														className: "cp-mono text-[#7c8696] mr-1",
														children: [r + 1, "."]
													}), tn(e.nodes, n)]
												}),
												/* @__PURE__ */ (0, I.jsx)("button", {
													type: "button",
													disabled: a || r === 0,
													onClick: () => x(t.id, r, -1),
													"aria-label": "Move up",
													className: "p-0.5 text-[#9aa4b2] hover:text-white disabled:opacity-30 cursor-pointer",
													children: /* @__PURE__ */ (0, I.jsx)(re, { className: "w-3 h-3" })
												}),
												/* @__PURE__ */ (0, I.jsx)("button", {
													type: "button",
													disabled: a || r === t.waypoints.length - 1,
													onClick: () => x(t.id, r, 1),
													"aria-label": "Move down",
													className: "p-0.5 text-[#9aa4b2] hover:text-white disabled:opacity-30 cursor-pointer",
													children: /* @__PURE__ */ (0, I.jsx)(ne, { className: "w-3 h-3" })
												}),
												/* @__PURE__ */ (0, I.jsx)("button", {
													type: "button",
													disabled: a,
													onClick: () => ee(t.id, r),
													"aria-label": "Remove waypoint",
													className: "p-0.5 text-[#7c8696] hover:text-rose-300 disabled:opacity-30 cursor-pointer",
													children: /* @__PURE__ */ (0, I.jsx)(Le, { className: "w-3 h-3" })
												})
											]
										}, `${t.id}-wp-${n}`))
									}),
									/* @__PURE__ */ (0, I.jsxs)("div", {
										className: "space-y-1.5 pt-1",
										children: [/* @__PURE__ */ (0, I.jsx)("select", {
											disabled: a,
											value: ve,
											onChange: (e) => ye(e.target.value),
											"aria-label": "Choose block",
											className: L,
											children: e.nodes.map((t) => /* @__PURE__ */ (0, I.jsx)("option", {
												value: t.id,
												children: tn(e.nodes, t.id)
											}, t.id))
										}), /* @__PURE__ */ (0, I.jsxs)("div", {
											className: "flex items-center gap-1.5",
											children: [/* @__PURE__ */ (0, I.jsxs)("button", {
												type: "button",
												disabled: a,
												onClick: () => r ? te(t.id, r.id, ve) : b(t.id, ve),
												className: Hn,
												children: [/* @__PURE__ */ (0, I.jsx)(ke, { className: "w-3 h-3" }), "Add"]
											}), /* @__PURE__ */ (0, I.jsxs)("button", {
												type: "button",
												disabled: a,
												onClick: () => se(r ? "note" : "waypoint"),
												className: `${Hn} ${r && n === "note" || !r && n === "waypoint" ? "!bg-[#173026] !border-[#10b981] !text-[#ecfdf5]" : ""}`,
												children: [/* @__PURE__ */ (0, I.jsx)(ue, { className: "w-3 h-3" }), "Pick on matrix"]
											})]
										})]
									})
								]
							}),
							r ? /* @__PURE__ */ (0, I.jsxs)("div", {
								className: "pt-3 mt-3 border-t border-[#282e37] space-y-2",
								children: [
									/* @__PURE__ */ (0, I.jsx)("div", {
										className: "text-[11px] font-semibold text-[#e2e7ef]",
										children: "Note checklist"
									}),
									/* @__PURE__ */ (0, I.jsx)("div", {
										className: "space-y-1.5",
										children: r.tasks.map((e, n) => /* @__PURE__ */ (0, I.jsxs)("div", {
											className: "flex items-start gap-1.5 text-[11.5px] bg-[#1f2329] border border-[#2a303a] rounded-[3px] px-2 py-1.5",
											children: [
												/* @__PURE__ */ (0, I.jsx)("input", {
													type: "checkbox",
													disabled: a,
													checked: e.done,
													onChange: (e) => {
														let i = e.target.checked, a = r.tasks.map((e, t) => t === n ? {
															...e,
															done: i
														} : e);
														v(t.id, r.id, { tasks: a });
													},
													className: "mt-0.5 accent-[#10b981]"
												}),
												/* @__PURE__ */ (0, I.jsx)("span", {
													className: `flex-1 leading-snug ${e.done ? "line-through text-[#7c8696]" : "text-[#dce2eb]"}`,
													children: e.text
												}),
												/* @__PURE__ */ (0, I.jsx)("button", {
													type: "button",
													title: e.syncedId ? "Update synced task" : "Sync to Workspace Tasks",
													onClick: () => {
														let i = e.syncedId || `note-${r.id}-${n}`;
														f(i, e.text, `${t.name} · ${r.title}`, e.done, () => {
															if (!e.syncedId) {
																let e = r.tasks.map((e, t) => t === n ? {
																	...e,
																	syncedId: i
																} : e);
																v(t.id, r.id, { tasks: e });
															}
														});
													},
													className: `p-0.5 cursor-pointer ${e.syncedId ? "text-[#34d399]" : "text-[#848e9d] hover:text-white"}`,
													children: e.syncedId ? /* @__PURE__ */ (0, I.jsx)(oe, { className: "w-3 h-3" }) : /* @__PURE__ */ (0, I.jsx)(Ne, { className: "w-3 h-3" })
												}),
												/* @__PURE__ */ (0, I.jsx)("button", {
													type: "button",
													disabled: a,
													onClick: () => v(t.id, r.id, { tasks: r.tasks.filter((e, t) => t !== n) }),
													className: "p-0.5 text-[#7c8696] hover:text-rose-300 disabled:opacity-40 cursor-pointer",
													children: /* @__PURE__ */ (0, I.jsx)(Le, { className: "w-3 h-3" })
												})
											]
										}, `${r.id}-nt-${n}`))
									}),
									/* @__PURE__ */ (0, I.jsxs)("div", {
										className: "flex items-center gap-1.5",
										children: [/* @__PURE__ */ (0, I.jsx)("input", {
											type: "text",
											disabled: a,
											value: he,
											placeholder: "New action item",
											onChange: (e) => _e(e.target.value),
											onKeyDown: (e) => {
												e.key === "Enter" && (e.preventDefault(), s());
											},
											className: L
										}), /* @__PURE__ */ (0, I.jsx)("button", {
											type: "button",
											disabled: a,
											onClick: s,
											className: Hn,
											children: /* @__PURE__ */ (0, I.jsx)(ke, { className: "w-3.5 h-3.5" })
										})]
									}),
									/* @__PURE__ */ (0, I.jsx)("label", {
										className: Vn,
										children: "Note position / height"
									}),
									/* @__PURE__ */ (0, I.jsxs)("div", {
										className: "flex flex-wrap gap-1.5",
										children: [
											/* @__PURE__ */ (0, I.jsx)("button", {
												type: "button",
												disabled: a,
												onClick: () => v(t.id, r.id, { y: Math.max(38, r.y - 30) }),
												className: Hn,
												children: "↑ Move"
											}),
											/* @__PURE__ */ (0, I.jsx)("button", {
												type: "button",
												disabled: a,
												onClick: () => v(t.id, r.id, { y: r.y + 30 }),
												className: Hn,
												children: "↓ Move"
											}),
											/* @__PURE__ */ (0, I.jsx)("button", {
												type: "button",
												disabled: a,
												onClick: () => v(t.id, r.id, { h: Math.min(460, r.h + 30) }),
												className: Hn,
												children: "+ Height"
											}),
											/* @__PURE__ */ (0, I.jsx)("button", {
												type: "button",
												disabled: a,
												onClick: () => v(t.id, r.id, { h: Math.max(100, r.h - 30) }),
												className: Hn,
												children: "− Height"
											})
										]
									})
								]
							}) : /* @__PURE__ */ (0, I.jsxs)("div", {
								className: "pt-3 mt-3 border-t border-[#282e37] space-y-2",
								children: [
									/* @__PURE__ */ (0, I.jsxs)("div", {
										className: "text-[11px] font-semibold text-[#e2e7ef]",
										children: [
											"Connected notes (",
											t.notes.length,
											")"
										]
									}),
									/* @__PURE__ */ (0, I.jsx)("div", {
										className: "space-y-1",
										children: t.notes.map((e) => /* @__PURE__ */ (0, I.jsxs)("div", {
											className: "flex items-center justify-between gap-1 px-2 py-1 bg-[#1f2329] border border-[#2a303a] rounded-[3px] text-[11px]",
											children: [/* @__PURE__ */ (0, I.jsx)("span", {
												className: "truncate text-[#dce2eb]",
												children: e.title
											}), /* @__PURE__ */ (0, I.jsxs)("button", {
												type: "button",
												onClick: () => p(t.id, e.id),
												className: "inline-flex items-center gap-0.5 text-[10.5px] text-[#9aa4b2] hover:text-white shrink-0 cursor-pointer",
												children: ["Edit ", /* @__PURE__ */ (0, I.jsx)(T, { className: "w-3 h-3" })]
											})]
										}, e.id))
									}),
									/* @__PURE__ */ (0, I.jsxs)("div", {
										className: "flex flex-wrap gap-1.5",
										children: [/* @__PURE__ */ (0, I.jsxs)("button", {
											type: "button",
											disabled: a,
											onClick: () => _(t.id),
											className: Hn,
											children: [/* @__PURE__ */ (0, I.jsx)(ke, { className: "w-3 h-3" }), "Note"]
										}), /* @__PURE__ */ (0, I.jsxs)("button", {
											type: "button",
											onClick: () => g(t.id),
											className: Hn,
											children: [/* @__PURE__ */ (0, I.jsx)(le, { className: "w-3 h-3" }), "Duplicate / branch"]
										})]
									})
								]
							}),
							/* @__PURE__ */ (0, I.jsx)("div", {
								className: "pt-3 mt-3 border-t border-[#282e37]",
								children: be ? /* @__PURE__ */ (0, I.jsxs)("div", {
									className: "p-2 bg-[#2a1b1d] border border-[#7c3940] rounded-[3px] space-y-2",
									children: [/* @__PURE__ */ (0, I.jsxs)("p", {
										className: "text-[11px] text-rose-100",
										children: [
											"Delete this ",
											r ? "note" : "route",
											"? Base matrix blocks remain intact."
										]
									}), /* @__PURE__ */ (0, I.jsxs)("div", {
										className: "flex items-center gap-2",
										children: [/* @__PURE__ */ (0, I.jsx)("button", {
											type: "button",
											onClick: () => r ? y(t.id, r.id) : h(t.id),
											className: "px-2.5 py-1 text-[11px] font-medium bg-rose-700 hover:bg-rose-600 rounded-[3px] text-white cursor-pointer",
											children: "Confirm delete"
										}), /* @__PURE__ */ (0, I.jsx)("button", {
											type: "button",
											onClick: () => xe(!1),
											className: Hn,
											children: "Cancel"
										})]
									})]
								}) : /* @__PURE__ */ (0, I.jsxs)("button", {
									type: "button",
									disabled: a,
									onClick: () => xe(!0),
									className: "inline-flex items-center gap-1.5 px-2.5 py-1.5 text-[11px] bg-[#2a1b1d] hover:bg-[#382124] border border-[#6a3339] rounded-[3px] text-rose-200 disabled:opacity-40 cursor-pointer",
									children: [
										/* @__PURE__ */ (0, I.jsx)(Fe, { className: "w-3.5 h-3.5" }),
										"Delete ",
										r ? "note" : "route"
									]
								})
							})
						]
					});
				})(Ee, De) : Oe ? ((t) => {
					let n = t.tasks.filter((e) => e.done).length, i = t.tasks.length, a = i > 0 ? Math.round(n / i * 100) : 0, o = e.edges.filter((e) => e.from === t.id || e.to === t.id), p = t.evidenceLinks || [], m = r.filter((e) => D === "all" || e.kind === D), h = (e) => {
						let n = p.some((t) => t.kind === e.kind && t.sourceId === e.sourceId) ? p.filter((t) => t.kind !== e.kind || t.sourceId !== e.sourceId) : [...p, {
							id: e.id,
							kind: e.kind,
							sourceId: e.sourceId,
							label: e.label,
							detail: e.detail,
							url: e.url
						}];
						s(t.id, { evidenceLinks: n });
					}, g = () => {
						let e = ce.trim();
						e && (s(t.id, { tasks: [...t.tasks, {
							text: e,
							done: !1
						}] }), de(""));
					};
					return /* @__PURE__ */ (0, I.jsxs)("div", {
						className: "space-y-1",
						children: [
							/* @__PURE__ */ (0, I.jsxs)("div", {
								className: "cp-mono text-[10px] uppercase tracking-[0.08em] text-[#848e9d]",
								children: [
									P(t.level),
									" · ",
									t.type
								]
							}),
							/* @__PURE__ */ (0, I.jsx)("h2", {
								className: "cp-display text-[15px] font-semibold text-[#eceff4] leading-snug",
								children: t.title
							}),
							/* @__PURE__ */ (0, I.jsx)("label", {
								className: Vn,
								children: "Title"
							}),
							/* @__PURE__ */ (0, I.jsx)("input", {
								type: "text",
								value: t.title,
								onChange: (e) => s(t.id, { title: e.target.value }),
								className: L
							}),
							/* @__PURE__ */ (0, I.jsx)("label", {
								className: Vn,
								children: "Subtitle / description"
							}),
							/* @__PURE__ */ (0, I.jsx)("input", {
								type: "text",
								value: t.sub,
								onChange: (e) => s(t.id, { sub: e.target.value }),
								className: L
							}),
							/* @__PURE__ */ (0, I.jsxs)("div", {
								className: "grid grid-cols-2 gap-2",
								children: [/* @__PURE__ */ (0, I.jsxs)("div", { children: [/* @__PURE__ */ (0, I.jsx)("label", {
									className: Vn,
									children: "Status"
								}), /* @__PURE__ */ (0, I.jsx)("select", {
									value: t.status,
									onChange: (e) => s(t.id, { status: e.target.value }),
									className: L,
									children: It.map((e) => /* @__PURE__ */ (0, I.jsx)("option", {
										value: e,
										children: Lt[e]
									}, e))
								})] }), /* @__PURE__ */ (0, I.jsxs)("div", { children: [/* @__PURE__ */ (0, I.jsx)("label", {
									className: Vn,
									children: "Career path"
								}), /* @__PURE__ */ (0, I.jsx)("select", {
									value: t.track,
									onChange: (e) => s(t.id, { track: e.target.value }),
									className: L,
									children: Ft.map((e) => /* @__PURE__ */ (0, I.jsx)("option", {
										value: e,
										children: e
									}, e))
								})] })]
							}),
							/* @__PURE__ */ (0, I.jsx)("label", {
								className: Vn,
								children: "Estimated duration / timeframe"
							}),
							/* @__PURE__ */ (0, I.jsx)("input", {
								type: "text",
								value: t.duration,
								placeholder: "e.g. 4–8 weeks or Q2 2026",
								onChange: (e) => s(t.id, { duration: e.target.value }),
								className: L
							}),
							/* @__PURE__ */ (0, I.jsxs)("div", {
								className: "pt-3 mt-3 border-t border-[#282e37]",
								children: [
									/* @__PURE__ */ (0, I.jsxs)("div", {
										className: "flex items-center justify-between text-[11px]",
										children: [/* @__PURE__ */ (0, I.jsx)("span", {
											className: "font-semibold text-[#e2e7ef]",
											children: "Advancement criteria"
										}), /* @__PURE__ */ (0, I.jsxs)("span", {
											className: "cp-mono text-[#9aa4b2]",
											children: [
												n,
												"/",
												i,
												" (",
												a,
												"%)"
											]
										})]
									}),
									/* @__PURE__ */ (0, I.jsx)("div", {
										className: "w-full h-1.5 bg-[#252a33] rounded-[2px] overflow-hidden mt-1.5 mb-2.5",
										children: /* @__PURE__ */ (0, I.jsx)("div", {
											className: "h-full bg-[#10b981]",
											style: { width: `${a}%` }
										})
									}),
									/* @__PURE__ */ (0, I.jsx)("div", {
										className: "space-y-1.5",
										children: t.tasks.map((e, n) => /* @__PURE__ */ (0, I.jsxs)("div", {
											className: "flex items-start gap-1.5 text-[11.5px] bg-[#1f2329] border border-[#2a303a] rounded-[3px] px-2 py-1.5",
											children: [
												/* @__PURE__ */ (0, I.jsx)("input", {
													type: "checkbox",
													checked: e.done,
													onChange: (e) => {
														let r = e.target.checked, i = t.tasks.map((e, t) => t === n ? {
															...e,
															done: r
														} : e);
														s(t.id, { tasks: i });
													},
													className: "mt-0.5 accent-[#10b981] shrink-0"
												}),
												/* @__PURE__ */ (0, I.jsx)("span", {
													className: `flex-1 leading-snug ${e.done ? "line-through text-[#7c8696]" : "text-[#dce2eb]"}`,
													children: e.text
												}),
												/* @__PURE__ */ (0, I.jsx)("button", {
													type: "button",
													title: e.syncedId ? "Update synced task in Workspace" : "Sync criterion to Workspace Tasks",
													onClick: () => {
														let r = e.syncedId || `node-${t.id}-${n}`;
														f(r, e.text, `${P(t.level)} · ${t.title}`, e.done, () => {
															if (!e.syncedId) {
																let e = t.tasks.map((e, t) => t === n ? {
																	...e,
																	syncedId: r
																} : e);
																s(t.id, { tasks: e });
															}
														});
													},
													className: `p-0.5 shrink-0 cursor-pointer ${e.syncedId ? "text-[#34d399]" : "text-[#848e9d] hover:text-[#eceff4]"}`,
													children: e.syncedId ? /* @__PURE__ */ (0, I.jsx)(oe, { className: "w-3 h-3" }) : /* @__PURE__ */ (0, I.jsx)(Ne, { className: "w-3 h-3" })
												}),
												/* @__PURE__ */ (0, I.jsx)("button", {
													type: "button",
													title: "Remove criterion",
													onClick: () => s(t.id, { tasks: t.tasks.filter((e, t) => t !== n) }),
													className: "p-0.5 text-[#7c8696] hover:text-rose-300 shrink-0 cursor-pointer",
													children: /* @__PURE__ */ (0, I.jsx)(Le, { className: "w-3 h-3" })
												})
											]
										}, `${t.id}-task-${n}`))
									}),
									/* @__PURE__ */ (0, I.jsxs)("div", {
										className: "flex items-center gap-1.5 mt-2",
										children: [/* @__PURE__ */ (0, I.jsx)("input", {
											type: "text",
											value: ce,
											placeholder: "Add advancement criterion",
											onChange: (e) => de(e.target.value),
											onKeyDown: (e) => {
												e.key === "Enter" && (e.preventDefault(), g());
											},
											className: L
										}), /* @__PURE__ */ (0, I.jsx)("button", {
											type: "button",
											onClick: g,
											className: Hn,
											"aria-label": "Add criterion",
											children: /* @__PURE__ */ (0, I.jsx)(ke, { className: "w-3.5 h-3.5" })
										})]
									})
								]
							}),
							/* @__PURE__ */ (0, I.jsxs)("div", {
								className: "pt-3 mt-3 border-t border-[#282e37]",
								children: [
									/* @__PURE__ */ (0, I.jsxs)("div", {
										className: "flex items-center justify-between gap-2",
										children: [/* @__PURE__ */ (0, I.jsx)("span", {
											className: "text-[11px] font-semibold text-[#e2e7ef]",
											children: "Evidence & deliverables"
										}), /* @__PURE__ */ (0, I.jsxs)("button", {
											type: "button",
											onClick: () => E((e) => !e),
											className: Hn,
											children: [/* @__PURE__ */ (0, I.jsx)(ge, { className: "w-3 h-3" }), we ? "Hide picker" : `Link record (${r.length})`]
										})]
									}),
									p.length > 0 && /* @__PURE__ */ (0, I.jsx)("div", {
										className: "space-y-1 mt-2",
										children: p.map((e) => {
											let n = $t(e.url);
											return /* @__PURE__ */ (0, I.jsxs)("div", {
												className: "flex items-start justify-between gap-1.5 px-2 py-1.5 bg-[#18211f] border border-[#2a453b] rounded-[3px] text-[11px]",
												children: [/* @__PURE__ */ (0, I.jsxs)("div", {
													className: "min-w-0",
													children: [
														/* @__PURE__ */ (0, I.jsx)("div", {
															className: "cp-mono text-[9px] uppercase text-[#34d399]",
															children: e.kind
														}),
														/* @__PURE__ */ (0, I.jsx)("div", {
															className: "text-[#e6edf5] truncate font-medium",
															children: e.label
														}),
														e.detail && /* @__PURE__ */ (0, I.jsx)("div", {
															className: "text-[10px] text-[#95a3b3] truncate",
															children: e.detail
														})
													]
												}), /* @__PURE__ */ (0, I.jsxs)("div", {
													className: "flex items-center gap-1 shrink-0",
													children: [n && /* @__PURE__ */ (0, I.jsx)("a", {
														href: n,
														target: "_blank",
														rel: "noopener noreferrer",
														className: "p-0.5 text-[#9aa4b2] hover:text-[#eceff4]",
														title: "Open link",
														children: /* @__PURE__ */ (0, I.jsx)(fe, { className: "w-3 h-3" })
													}), /* @__PURE__ */ (0, I.jsx)("button", {
														type: "button",
														onClick: () => s(t.id, { evidenceLinks: p.filter((t) => t.kind !== e.kind || t.sourceId !== e.sourceId) }),
														className: "p-0.5 text-[#8a94a3] hover:text-rose-300 cursor-pointer",
														title: "Detach evidence",
														children: /* @__PURE__ */ (0, I.jsx)(Le, { className: "w-3 h-3" })
													})]
												})]
											}, `${e.kind}-${e.sourceId}`);
										})
									}),
									we && /* @__PURE__ */ (0, I.jsxs)("div", {
										className: "mt-2 p-2 bg-[#16191e] border border-[#2d3440] rounded-[3px] space-y-2",
										children: [/* @__PURE__ */ (0, I.jsx)("div", {
											className: "flex items-center gap-1 text-[10px]",
											children: [
												"all",
												"profile",
												"resume",
												"portfolio"
											].map((e) => /* @__PURE__ */ (0, I.jsx)("button", {
												type: "button",
												onClick: () => Te(e),
												className: `px-1.5 py-0.5 rounded-[2px] capitalize cursor-pointer ${D === e ? "bg-[#2563eb] text-white" : "bg-[#22262c] text-[#9aa4b2] hover:text-[#eceff4]"}`,
												children: e
											}, e))
										}), m.length === 0 ? /* @__PURE__ */ (0, I.jsx)("p", {
											className: "text-[10.5px] text-[#7c8696] leading-snug",
											children: "No saved records found for this category yet. Populate Profile, Career Doc, or Main UI Portfolio to attach live evidence here."
										}) : /* @__PURE__ */ (0, I.jsx)("div", {
											className: "max-h-36 overflow-y-auto space-y-1",
											children: m.map((e) => {
												let t = p.some((t) => t.kind === e.kind && t.sourceId === e.sourceId);
												return /* @__PURE__ */ (0, I.jsxs)("button", {
													type: "button",
													onClick: () => h(e),
													className: `w-full text-left px-2 py-1 rounded-[2px] border text-[10.5px] cursor-pointer ${t ? "bg-[#172822] border-[#10b981] text-[#ecfdf5]" : "bg-[#1f2329] border-[#2c323d] text-[#d3dae4] hover:border-[#495365]"}`,
													children: [/* @__PURE__ */ (0, I.jsxs)("div", {
														className: "flex items-center justify-between gap-1",
														children: [/* @__PURE__ */ (0, I.jsx)("span", {
															className: "truncate font-medium",
															children: e.label
														}), /* @__PURE__ */ (0, I.jsx)("span", {
															className: "cp-mono text-[8.5px] uppercase text-[#8c96a6] shrink-0",
															children: t ? "Linked" : e.kind
														})]
													}), /* @__PURE__ */ (0, I.jsx)("div", {
														className: "text-[9.5px] text-[#838d9c] truncate",
														children: e.detail
													})]
												}, e.id);
											})
										})]
									}),
									/* @__PURE__ */ (0, I.jsx)("label", {
										className: Vn,
										children: "Evidence summary notes"
									}),
									/* @__PURE__ */ (0, I.jsx)("textarea", {
										rows: 2,
										value: t.evidence,
										placeholder: "Record permitted work samples, deliverables, or file references",
										onChange: (e) => s(t.id, { evidence: e.target.value }),
										className: L
									})
								]
							}),
							/* @__PURE__ */ (0, I.jsxs)("div", {
								className: "pt-2",
								children: [/* @__PURE__ */ (0, I.jsxs)("div", {
									className: "flex items-center justify-between mt-2 mb-1",
									children: [/* @__PURE__ */ (0, I.jsx)("label", {
										className: "text-[10.5px] font-medium text-[#9aa4b2]",
										children: "Planning notes"
									}), /* @__PURE__ */ (0, I.jsx)("span", {
										className: "cp-mono text-[9px] text-[#7c8696]",
										children: "Private · excluded from exports"
									})]
								}), /* @__PURE__ */ (0, I.jsx)("textarea", {
									rows: 3,
									value: t.notes,
									placeholder: "Assumptions, reminders, or reflections",
									onChange: (e) => s(t.id, { notes: e.target.value }),
									className: L
								})]
							}),
							t.source && /* @__PURE__ */ (0, I.jsx)("div", {
								className: "pt-2",
								children: /* @__PURE__ */ (0, I.jsxs)("button", {
									type: "button",
									onClick: () => d(t.source || ""),
									className: `${Hn} w-full justify-between`,
									children: [/* @__PURE__ */ (0, I.jsxs)("span", {
										className: "inline-flex items-center gap-1.5",
										children: [
											/* @__PURE__ */ (0, I.jsx)(ie, { className: "w-3.5 h-3.5 text-[#34d399]" }),
											"Knowledge guide · Section ",
											t.source
										]
									}), /* @__PURE__ */ (0, I.jsx)(T, { className: "w-3 h-3" })]
								})
							}),
							/* @__PURE__ */ (0, I.jsxs)("div", {
								className: "pt-3 mt-3 border-t border-[#282e37]",
								children: [/* @__PURE__ */ (0, I.jsxs)("div", {
									className: "text-[11px] font-semibold text-[#e2e7ef] mb-1.5",
									children: [
										"Connected blocks (",
										o.length,
										")"
									]
								}), o.length === 0 ? /* @__PURE__ */ (0, I.jsx)("p", {
									className: "text-[11px] text-[#7c8696]",
									children: "No edges connected yet."
								}) : /* @__PURE__ */ (0, I.jsx)("div", {
									className: "space-y-1",
									children: o.map((n, r) => {
										let i = n.from === t.id, a = i ? n.to : n.from, o = F(e.nodes, a);
										return o ? /* @__PURE__ */ (0, I.jsxs)("div", {
											className: "flex items-center justify-between gap-1 px-2 py-1 bg-[#1f2329] border border-[#2a303a] rounded-[3px] text-[11px]",
											children: [/* @__PURE__ */ (0, I.jsxs)("button", {
												type: "button",
												onClick: () => l(o.id),
												className: "flex-1 text-left truncate text-[#d4dce6] hover:text-white cursor-pointer",
												children: [
													/* @__PURE__ */ (0, I.jsx)("span", {
														className: "cp-mono text-[#7f8a9a] mr-1",
														children: i ? "→" : "←"
													}),
													P(o.level),
													" · ",
													o.title
												]
											}), /* @__PURE__ */ (0, I.jsx)("button", {
												type: "button",
												title: "Remove connection",
												onClick: () => u(n.from, n.to),
												className: "p-0.5 text-[#7c8696] hover:text-rose-300 cursor-pointer",
												children: /* @__PURE__ */ (0, I.jsx)(Le, { className: "w-3 h-3" })
											})]
										}, `${n.from}-${n.to}-${r}`) : null;
									})
								})]
							}),
							/* @__PURE__ */ (0, I.jsx)("div", {
								className: "pt-3 mt-3 border-t border-[#282e37]",
								children: be ? /* @__PURE__ */ (0, I.jsxs)("div", {
									className: "p-2 bg-[#2a1b1d] border border-[#7c3940] rounded-[3px] space-y-2",
									children: [/* @__PURE__ */ (0, I.jsxs)("p", {
										className: "text-[11px] text-rose-100",
										children: [
											"Remove “",
											t.title,
											"” and its matrix edges?"
										]
									}), /* @__PURE__ */ (0, I.jsxs)("div", {
										className: "flex items-center gap-2",
										children: [/* @__PURE__ */ (0, I.jsx)("button", {
											type: "button",
											onClick: () => c(t.id),
											className: "px-2.5 py-1 text-[11px] font-medium bg-rose-700 hover:bg-rose-600 rounded-[3px] text-white cursor-pointer",
											children: "Confirm delete"
										}), /* @__PURE__ */ (0, I.jsx)("button", {
											type: "button",
											onClick: () => xe(!1),
											className: Hn,
											children: "Cancel"
										})]
									})]
								}) : /* @__PURE__ */ (0, I.jsxs)("button", {
									type: "button",
									onClick: () => xe(!0),
									className: "inline-flex items-center gap-1.5 px-2.5 py-1.5 text-[11px] bg-[#2a1b1d] hover:bg-[#382124] border border-[#6a3339] rounded-[3px] text-rose-200 cursor-pointer",
									children: [/* @__PURE__ */ (0, I.jsx)(Fe, { className: "w-3.5 h-3.5" }), "Delete block"]
								})
							})
						]
					});
				})(Oe) : /* @__PURE__ */ (0, I.jsx)("p", {
					className: "text-[12px] text-[#838d9c]",
					children: "Select any block, route, or planning note to inspect and edit its details."
				})
			})
		]
	});
}, Wn = ({ state: e, scale: t, fitMode: n, tool: r, linkFrom: i, routeMode: a, routeInspect: o, isRoutePlanner: s, addModalOpen: c, scrollToNoteY: l, onScaleComputed: u, onSelectNode: d, onLinkNode: f, onRoutePickNode: p, onMoveNode: m, onSelectRouteNote: h, onToggleNoteCollapse: g, onToggleNoteTask: _, onStartLinkFromNote: v, onMoveOrResizeNote: y, onCloseAddModal: b, onAddNode: x }) => {
	let ee = (0, S.useRef)(null), [te, C] = (0, S.useState)(null), [ne, w] = (0, S.useState)(null), re = (0, S.useRef)(null), [ie, ae] = (0, S.useState)("assessment"), [oe, se] = (0, S.useState)(3), [ce, le] = (0, S.useState)(""), [ue, de] = (0, S.useState)("");
	(0, S.useEffect)(() => {
		if (c) {
			let t = F(e.nodes, e.selected);
			se(t ? t.level : 3), le(""), de("");
		}
	}, [
		c,
		e.nodes,
		e.selected
	]);
	let fe = s && !e.notesGutterCollapsed, pe = fe ? 330 : 0, me = s ? xn(e) : 838, he = St + pe;
	(0, S.useEffect)(() => {
		if (!n) return;
		let e = ee.current;
		if (!e) return;
		let t = () => {
			let t = e.clientWidth, n = e.clientHeight;
			t < 40 || n < 40 || u(Math.max(.28, Math.min(1.35, (t - 32) / he, (n - 32) / me)));
		};
		t();
		let r = new ResizeObserver(t);
		return r.observe(e), () => r.disconnect();
	}, [
		n,
		he,
		me,
		u
	]), (0, S.useEffect)(() => {
		if (!l || !ee.current) return;
		let e = ee.current;
		e.scrollTop = Math.max(0, l.y * t - e.clientHeight / 3);
	}, [l, t]);
	let ge = (0, S.useMemo)(() => hn(e), [e]), _e = (0, S.useMemo)(() => ge.filter((e) => e.visible), [ge]), ve = (0, S.useMemo)(() => mn(e), [e]), ye = (0, S.useMemo)(() => vn(e), [e]), be = (0, S.useMemo)(() => new Set(ge.flatMap((e) => e.waypoints)), [ge]), Se = (0, S.useMemo)(() => {
		let t = /* @__PURE__ */ new Map();
		if (e.routeScope === "all") return t;
		for (let n of ge) {
			let r = Qt(n.color);
			for (let i of _n(e, n)) t.has(i.id) || t.set(i.id, r);
		}
		return t;
	}, [e, ge]), Ce = (e) => te && te.id === e.id ? {
		...e,
		x: te.x,
		y: te.y
	} : e, we = (e, t) => ne && ne.routeId === e && ne.noteId === t.id ? {
		...t,
		x: ne.x,
		y: ne.y,
		w: ne.w,
		h: ne.h
	} : t, E = (e) => {
		if (r !== "pan" || e.target?.closest("button, input, textarea, select, [data-note-card=\"true\"]")) return;
		let t = ee.current;
		if (!t) return;
		let n = e.clientX, i = e.clientY, a = t.scrollLeft, o = t.scrollTop;
		t.setPointerCapture(e.pointerId);
		let s = (e) => {
			t.scrollLeft = a - (e.clientX - n), t.scrollTop = o - (e.clientY - i);
		}, c = () => {
			t.removeEventListener("pointermove", s), t.removeEventListener("pointerup", c), t.removeEventListener("pointercancel", c);
		};
		t.addEventListener("pointermove", s), t.addEventListener("pointerup", c), t.addEventListener("pointercancel", c);
	}, D = (n, i) => {
		if (s && a || e.locked || r !== "select" || n.button !== 0) return;
		let o = n.currentTarget, c = n.clientX, l = n.clientY, u = i.x, d = i.y, f = !1, p = u, h = d;
		o.setPointerCapture(n.pointerId);
		let g = (e) => {
			Math.hypot(e.clientX - c, e.clientY - l) > 4 && (f = !0), f && (p = Math.max(65, Math.min(St - i.w - 3, Math.round(u + (e.clientX - c) / t))), h = Math.max(73, Math.min(838 - i.h - 38, Math.round(d + (e.clientY - l) / t))), C({
				id: i.id,
				x: p,
				y: h
			}));
		}, _ = () => {
			o.removeEventListener("pointermove", g), o.removeEventListener("pointerup", _), o.removeEventListener("pointercancel", _), f && (re.current = i.id, C(null), m(i.id, p, h), window.setTimeout(() => {
				re.current === i.id && (re.current = null);
			}, 40));
		};
		o.addEventListener("pointermove", g), o.addEventListener("pointerup", _), o.addEventListener("pointercancel", _);
	}, Ee = (e, n, r, i) => {
		if (e.button !== 0) return;
		let a = e.target;
		if (!i && a?.closest("button, input")) return;
		if (n.locked) {
			i || h(n.id, r.id);
			return;
		}
		e.stopPropagation();
		let o = e.currentTarget, s = e.clientX, c = e.clientY, l = {
			x: r.x,
			y: r.y,
			w: r.w,
			h: r.h
		}, u = !1, d = { ...l };
		o.setPointerCapture(e.pointerId);
		let f = (e) => {
			let a = (e.clientX - s) / t, o = (e.clientY - c) / t;
			Math.hypot(a, o) > 3 && (u = !0), u && (d = i ? {
				...l,
				w: Math.max(150, Math.min(330 - l.x - 34, Math.round(l.w + a))),
				h: Math.max(100, Math.min(460, Math.round(l.h + o)))
			} : {
				...l,
				x: Math.max(5, Math.min(330 - l.w - 34, Math.round(l.x + a))),
				y: Math.max(38, Math.min(me + 250, Math.round(l.y + o)))
			}, w({
				routeId: n.id,
				noteId: r.id,
				...d
			}));
		}, p = () => {
			o.removeEventListener("pointermove", f), o.removeEventListener("pointerup", p), o.removeEventListener("pointercancel", p), w(null), u ? y(n.id, r.id, i ? {
				w: d.w,
				h: d.h
			} : {
				x: d.x,
				y: d.y
			}) : i || h(n.id, r.id);
		};
		o.addEventListener("pointermove", f), o.addEventListener("pointerup", p), o.addEventListener("pointercancel", p);
	}, De = (e) => {
		re.current === e.id ? re.current = null : s && a ? p(e.id) : r === "connect" ? f(e.id) : d(e.id);
	}, Oe = !(s && e.routeLayers.base === !1), O = s && !fe ? 0 : pe;
	return /* @__PURE__ */ (0, I.jsxs)("div", {
		ref: ee,
		onPointerDown: E,
		className: `relative flex-1 min-w-0 min-h-0 overflow-auto cp-board-dots p-4 ${r === "pan" ? "cursor-grab active:cursor-grabbing" : ""}`,
		children: [/* @__PURE__ */ (0, I.jsxs)("div", {
			className: "relative mx-auto",
			style: {
				width: `${he * t}px`,
				height: `${me * t}px`
			},
			children: [
				fe && /* @__PURE__ */ (0, I.jsx)("div", {
					className: "absolute top-0 left-0 origin-top-left border border-r-0 border-[#282d36] bg-[#16191e]/95 pointer-events-none",
					style: {
						width: "330px",
						height: `${me}px`,
						transform: `scale(${t})`
					},
					children: /* @__PURE__ */ (0, I.jsx)("div", {
						className: "px-3 pt-3 text-[9.5px] font-semibold uppercase tracking-[0.1em] text-[#7c8696] cp-mono",
						children: "Connected planning notes"
					})
				}),
				/* @__PURE__ */ (0, I.jsxs)("div", {
					className: "absolute top-0 origin-top-left bg-[#1a1d22] border border-[#2d333d]",
					style: {
						left: `${O * t}px`,
						width: `${St}px`,
						height: "838px",
						transform: `scale(${t})`
					},
					children: [
						/* @__PURE__ */ (0, I.jsxs)("div", {
							className: "absolute left-3.5 top-2.5 right-3.5 flex items-baseline justify-between",
							children: [/* @__PURE__ */ (0, I.jsxs)("div", { children: [/* @__PURE__ */ (0, I.jsx)("div", {
								className: "cp-display text-[13px] font-bold tracking-[0.08em] text-[#eceff4]",
								children: "CAREER DEVELOPMENT MATRIX"
							}), /* @__PURE__ */ (0, I.jsxs)("div", {
								className: "cp-mono text-[9.5px] tracking-[0.06em] text-[#838d9c] mt-0.5",
								children: ["PERSONAL GRADES / DEVELOPMENT PATH / 2026 → FUTURE", e.filter === "All paths" ? "" : ` · FILTER: ${e.filter.toUpperCase()}`]
							})] }), !e.locked && /* @__PURE__ */ (0, I.jsx)("span", {
								className: "cp-mono text-[9.5px] uppercase tracking-[0.06em] text-[#34d399]",
								children: "Layout unlocked — drag blocks to reposition"
							})]
						}),
						/* @__PURE__ */ (0, I.jsx)("div", {
							className: "absolute left-0 right-0 bg-[#15181c] border-y border-[#2b3038]",
							style: {
								top: "48px",
								height: "26px"
							},
							children: Ot.map((e) => /* @__PURE__ */ (0, I.jsx)("div", {
								className: "absolute top-0 bottom-0 flex items-center px-2.5 cp-mono text-[9px] font-semibold tracking-[0.08em] text-[#9aa4b2]",
								style: {
									left: `${e.x}px`,
									width: `${e.w}px`
								},
								children: e.label
							}, e.label))
						}),
						[
							64,
							324,
							674
						].map((e) => /* @__PURE__ */ (0, I.jsx)("div", {
							className: "absolute bg-[#272c35] pointer-events-none",
							style: {
								left: `${e}px`,
								top: "48px",
								bottom: "32px",
								width: "1px"
							}
						}, e)),
						jt.map((t) => {
							let n = Dt(t.level), r = F(e.nodes, `p${t.level}`)?.status === "current";
							return /* @__PURE__ */ (0, I.jsxs)(S.Fragment, { children: [/* @__PURE__ */ (0, I.jsx)("div", {
								className: "absolute left-0 right-0 bg-[#252a33] pointer-events-none",
								style: {
									top: `${n}px`,
									height: "1px"
								}
							}), /* @__PURE__ */ (0, I.jsxs)("div", {
								className: `absolute left-1 flex items-center justify-center gap-1 cp-mono text-[10.5px] font-semibold select-none ${r ? "text-[#34d399]" : "text-[#848e9d]"}`,
								style: {
									top: `${n + 7}px`,
									width: "56px",
									height: "40px"
								},
								children: [/* @__PURE__ */ (0, I.jsx)("span", { children: P(t.level) }), r && /* @__PURE__ */ (0, I.jsx)("span", {
									className: "text-[9px]",
									"aria-label": "Current stage",
									children: "●"
								})]
							})] }, t.level);
						}),
						Oe && /* @__PURE__ */ (0, I.jsxs)("svg", {
							className: "absolute inset-0 pointer-events-none",
							width: 1120,
							height: 838,
							viewBox: "0 0 1120 838",
							"aria-hidden": "true",
							children: [/* @__PURE__ */ (0, I.jsxs)("defs", { children: [/* @__PURE__ */ (0, I.jsx)("marker", {
								id: "cp-edge-arr",
								viewBox: "0 0 8 8",
								refX: "7",
								refY: "4",
								markerWidth: "5.5",
								markerHeight: "5.5",
								orient: "auto",
								children: /* @__PURE__ */ (0, I.jsx)("path", {
									d: "M0 0L8 4L0 8Z",
									fill: "#637082"
								})
							}), /* @__PURE__ */ (0, I.jsx)("marker", {
								id: "cp-edge-arr-custom",
								viewBox: "0 0 8 8",
								refX: "7",
								refY: "4",
								markerWidth: "5.5",
								markerHeight: "5.5",
								orient: "auto",
								children: /* @__PURE__ */ (0, I.jsx)("path", {
									d: "M0 0L8 4L0 8Z",
									fill: "#34d399"
								})
							})] }), e.edges.map((t, n) => {
								let r = F(e.nodes, t.from), i = F(e.nodes, t.to);
								if (!r || !i) return null;
								let a = Ce(r), o = Ce(i), s;
								if (t.vertical) {
									let e = a.x + 12, t = a.y, n = o.x + 12, r = o.y + o.h;
									s = `M${e} ${t} V${(t + r) / 2} H${n} V${r + 1}`;
								} else {
									let e = a.x + a.w, t = a.y + a.h / 2, n = o.x, r = o.y + o.h / 2;
									s = n >= e + 5 ? `M${e} ${t} H${(e + n) / 2} V${r} H${n - 1}` : `M${e} ${t} H${Math.max(e, n) + 10} V${r - 10} H${n - 8} V${r} H${n - 1}`;
								}
								return /* @__PURE__ */ (0, I.jsx)("path", {
									d: s,
									fill: "none",
									stroke: t.custom ? "#34d399" : "#4f5a69",
									strokeWidth: t.custom ? 1.25 : 1.05,
									strokeDasharray: t.custom ? "4 3" : void 0,
									markerEnd: t.custom ? "url(#cp-edge-arr-custom)" : "url(#cp-edge-arr)"
								}, `${t.from}-${t.to}-${n}`);
							})]
						}),
						e.nodes.map((t) => {
							let n = Ce(t), c = e.filter !== "All paths" && n.track !== "All" && n.track !== e.filter, l = e.routeScope === "all" || ye.has(n.id), u = e.routeScope !== "all" && e.routeFilters.dim && !l, d = e.routeScope !== "all" && (be.has(n.id) || e.routeFilters.dependencies && ye.has(n.id)), f = Se.get(n.id) || (ve ? Qt(ve.color) : "#10b981"), p = !o && n.id === e.selected, m = n.id === i, h = n.tasks.filter((e) => e.done).length, g = n.tasks.length, _ = n.evidenceLinks?.length || 0;
							return /* @__PURE__ */ (0, I.jsxs)("button", {
								type: "button",
								"data-node-id": n.id,
								onClick: () => De(t),
								onPointerDown: (e) => D(e, t),
								title: `${P(n.level)} · ${n.title}${n.sub ? ` — ${n.sub}` : ""} (${h}/${g} criteria)`,
								className: `cp-node cp-kind-${n.type} cp-status-${n.status} ${p ? "cp-chosen" : ""} ${m ? "cp-source" : ""} ${c ? "cp-dim" : ""} ${u ? "cp-route-dim" : ""} ${d ? "cp-route-highlight" : ""} ${!e.locked && r === "select" && !a ? "cursor-move" : "cursor-pointer"}`,
								style: {
									left: `${n.x}px`,
									top: `${n.y}px`,
									width: `${n.w}px`,
									height: `${n.h}px`,
									...d && !p && !s ? { boxShadow: `inset 2.5px 0 0 ${f}` } : {}
								},
								children: [/* @__PURE__ */ (0, I.jsxs)("div", {
									className: "flex items-center justify-between gap-1 w-full min-w-0",
									children: [/* @__PURE__ */ (0, I.jsx)("span", {
										className: `truncate font-semibold leading-tight ${n.type === "assessment" ? "cp-mono text-[10.5px]" : "text-[10.5px]"}`,
										children: n.title
									}), n.type !== "assessment" && g > 0 && /* @__PURE__ */ (0, I.jsxs)("span", {
										className: "cp-mono text-[8.5px] text-[#8d98a8] shrink-0",
										children: [
											h,
											"/",
											g,
											_ > 0 ? ` · ${_}e` : ""
										]
									})]
								}), n.sub && /* @__PURE__ */ (0, I.jsx)("span", {
									className: "truncate text-[8.7px] leading-tight text-[#98a3b3] mt-0.5 w-full",
									children: n.sub
								})]
							}, n.id);
						}),
						/* @__PURE__ */ (0, I.jsxs)("div", {
							className: "absolute left-0 right-0 bottom-0 flex items-center gap-4 px-3 bg-[#15181c] border-t border-[#2b3038] text-[9.5px] text-[#8f99a8]",
							style: { height: "32px" },
							children: [
								/* @__PURE__ */ (0, I.jsxs)("span", {
									className: "flex items-center gap-1.5 whitespace-nowrap",
									children: [/* @__PURE__ */ (0, I.jsx)("span", { className: "inline-block w-2.5 h-2.5 rounded-[2px] bg-[#182521] border border-[#2c5b4a]" }), "Previous experience"]
								}),
								/* @__PURE__ */ (0, I.jsxs)("span", {
									className: "flex items-center gap-1.5 whitespace-nowrap",
									children: [/* @__PURE__ */ (0, I.jsx)("span", { className: "inline-block w-2.5 h-2.5 rounded-[2px] bg-[#152b24] border border-[#10b981]" }), "Current focus"]
								}),
								/* @__PURE__ */ (0, I.jsxs)("span", {
									className: "flex items-center gap-1.5 whitespace-nowrap",
									children: [/* @__PURE__ */ (0, I.jsx)("span", { className: "inline-block w-2.5 h-2.5 rounded-[2px] bg-[#192231] border border-[#36507a]" }), "Foundation"]
								}),
								/* @__PURE__ */ (0, I.jsxs)("span", {
									className: "flex items-center gap-1.5 whitespace-nowrap",
									children: [/* @__PURE__ */ (0, I.jsx)("span", { className: "inline-block w-2.5 h-2.5 rounded-[2px] bg-[#20242b] border border-[#353c47]" }), "Planned"]
								}),
								/* @__PURE__ */ (0, I.jsxs)("span", {
									className: "flex items-center gap-1.5 whitespace-nowrap",
									children: [/* @__PURE__ */ (0, I.jsx)("span", { className: "inline-block w-2.5 h-2.5 rounded-[2px] bg-[#2c1a1c] border border-[#8f3c42]" }), "Blocked"]
								}),
								/* @__PURE__ */ (0, I.jsx)("span", {
									className: "whitespace-nowrap text-[#34d399]",
									children: "┄ Custom link"
								}),
								/* @__PURE__ */ (0, I.jsx)("span", { className: "flex-1" }),
								/* @__PURE__ */ (0, I.jsx)("span", {
									className: "cp-mono text-[9px] text-[#7c8696] whitespace-nowrap",
									children: "Advance ↑ when requirements are met"
								})
							]
						})
					]
				}),
				s && /* @__PURE__ */ (0, I.jsxs)("div", {
					className: "absolute top-0 left-0 origin-top-left pointer-events-none z-10",
					style: {
						width: `${he}px`,
						height: `${me}px`,
						transform: `scale(${t})`
					},
					children: [/* @__PURE__ */ (0, I.jsxs)("svg", {
						width: he,
						height: me,
						viewBox: `0 0 ${he} ${me}`,
						className: "absolute inset-0 pointer-events-none",
						"aria-hidden": "true",
						children: [/* @__PURE__ */ (0, I.jsx)("defs", { children: _e.map((e, t) => {
							let n = Qt(e.color);
							return /* @__PURE__ */ (0, I.jsxs)(S.Fragment, { children: [
								/* @__PURE__ */ (0, I.jsx)("marker", {
									id: `cp-route-arr-${t}`,
									viewBox: "0 0 10 10",
									refX: "9",
									refY: "5",
									markerWidth: "6",
									markerHeight: "6",
									orient: "auto",
									children: /* @__PURE__ */ (0, I.jsx)("path", {
										d: "M0 0L10 5L0 10Z",
										fill: n
									})
								}),
								/* @__PURE__ */ (0, I.jsx)("marker", {
									id: `cp-route-arr-risk-${t}`,
									viewBox: "0 0 10 10",
									refX: "9",
									refY: "5",
									markerWidth: "5.5",
									markerHeight: "5.5",
									orient: "auto",
									children: /* @__PURE__ */ (0, I.jsx)("path", {
										d: "M0 0L10 5L0 10Z",
										fill: "#e06c65"
									})
								}),
								/* @__PURE__ */ (0, I.jsx)("marker", {
									id: `cp-route-arr-fin-${t}`,
									viewBox: "0 0 10 10",
									refX: "9",
									refY: "5",
									markerWidth: "5.5",
									markerHeight: "5.5",
									orient: "auto",
									children: /* @__PURE__ */ (0, I.jsx)("path", {
										d: "M0 0L10 5L0 10Z",
										fill: "#d4a72c"
									})
								})
							] }, e.id);
						}) }), _e.map((t, n) => {
							let r = Qt(t.color), i = fe ? 318 - n % 7 * 8 : 66 + n % 4 * 3, a = t.waypoints.map((t) => F(e.nodes, t)).filter((e) => !!e).map(Ce);
							return /* @__PURE__ */ (0, I.jsxs)("g", { children: [
								e.routeLayers.paths && a.map((e, o) => {
									if (o === 0) return null;
									let s = a[o - 1], c = O + s.x - 2, l = s.y + s.h / 2, u = O + e.x - 3, d = e.y + e.h / 2;
									return /* @__PURE__ */ (0, I.jsx)("path", {
										d: `M${c} ${l} H${i} V${d} H${u}`,
										fill: "none",
										stroke: r,
										strokeWidth: 2.6,
										strokeLinejoin: "round",
										markerEnd: `url(#cp-route-arr-${n})`
									}, `${t.id}-seg-${o}`);
								}),
								e.routeLayers.paths && a.map((e, n) => /* @__PURE__ */ (0, I.jsxs)("g", { children: [
									/* @__PURE__ */ (0, I.jsx)("rect", {
										x: O + e.x - 3,
										y: e.y - 3,
										width: e.w + 6,
										height: e.h + 6,
										rx: 4,
										fill: "none",
										stroke: r,
										strokeWidth: 1.65
									}),
									/* @__PURE__ */ (0, I.jsx)("rect", {
										x: O + e.x - 13,
										y: e.y - 4,
										width: 14,
										height: 13,
										rx: 2,
										fill: r
									}),
									/* @__PURE__ */ (0, I.jsx)("text", {
										x: O + e.x - 6,
										y: e.y + 5.5,
										textAnchor: "middle",
										fontSize: 8.2,
										fontWeight: 700,
										fill: "#0f1215",
										children: n + 1
									})
								] }, `${t.id}-box-${e.id}`)),
								fe && e.routeLayers.notes && e.routeLayers.links && t.notes.map((o) => {
									let s = we(t.id, o), c = s.y + (s.collapsed ? 17 : s.h / 2), l = s.x + s.w, u = a.map((e) => e.y + e.h / 2), d = u.length ? Math.max(Math.min(...u), Math.min(Math.max(...u), c)) : c, f = s.links.filter((e) => s.autoLink === !1 || !t.waypoints.includes(e.to));
									return /* @__PURE__ */ (0, I.jsxs)("g", { children: [s.autoLink !== !1 && a.length > 0 && /* @__PURE__ */ (0, I.jsxs)(I.Fragment, { children: [/* @__PURE__ */ (0, I.jsx)("path", {
										d: `M${l} ${c} H${i} V${d}`,
										fill: "none",
										stroke: r,
										strokeWidth: 2.5,
										strokeLinejoin: "round"
									}), a.length === 1 && /* @__PURE__ */ (0, I.jsx)("path", {
										d: `M${i} ${d} H${O + a[0].x - 3}`,
										fill: "none",
										stroke: r,
										strokeWidth: 2.5,
										strokeLinejoin: "round",
										markerEnd: `url(#cp-route-arr-${n})`
									})] }), f.map((t, a) => {
										let o = F(e.nodes, t.to);
										if (!o) return null;
										let c = Ce(o), u = Kt[t.type] || Kt.Reference, d = u.colorOverride || r, f = s.y + Math.min(s.collapsed ? 17 : s.h - 10, 26 + a * 12), p = O + c.x - 3, m = c.y + c.h / 2, h = u.arrow ? t.type === "Risk" ? `url(#cp-route-arr-risk-${n})` : t.type === "Financial" ? `url(#cp-route-arr-fin-${n})` : `url(#cp-route-arr-${n})` : void 0;
										return /* @__PURE__ */ (0, I.jsx)("path", {
											d: `M${l} ${f} H${i - 10} V${m} H${p}`,
											fill: "none",
											stroke: d,
											strokeWidth: u.width,
											strokeDasharray: u.dash || void 0,
											strokeLinejoin: "round",
											markerEnd: h
										}, `${s.id}-ml-${t.to}-${a}`);
									})] }, `${t.id}-nlinks-${s.id}`);
								})
							] }, t.id);
						})]
					}), fe && e.routeLayers.notes && _e.map((t) => {
						let n = Qt(t.color);
						return t.notes.map((r) => {
							let i = we(t.id, r), a = o?.route === t.id && o?.note === i.id, s = i.links.filter((t) => !!F(e.nodes, t.to)).length, c = i.tasks.filter((e) => e.done).length;
							return /* @__PURE__ */ (0, I.jsxs)("article", {
								"data-note-card": "true",
								className: `absolute flex flex-col pointer-events-auto bg-[#1b1f25] border rounded-[3px] overflow-hidden ${a ? "border-[#eceff4] z-20" : "border-[#2f3641] z-10"}`,
								style: {
									left: `${i.x}px`,
									top: `${i.y}px`,
									width: `${i.w}px`,
									height: `${i.collapsed ? 34 : i.h}px`,
									borderLeftWidth: "3px",
									borderLeftColor: n
								},
								children: [/* @__PURE__ */ (0, I.jsxs)("div", {
									role: "button",
									tabIndex: 0,
									title: "Drag note or click to inspect",
									onPointerDown: (e) => Ee(e, t, r, !1),
									onKeyDown: (e) => {
										(e.key === "Enter" || e.key === " ") && (e.preventDefault(), h(t.id, i.id));
									},
									className: `flex items-center gap-1 px-2 h-[33px] shrink-0 bg-[#21262e] border-b border-[#2c323c] select-none ${t.locked ? "cursor-pointer" : "cursor-grab active:cursor-grabbing"}`,
									children: [
										/* @__PURE__ */ (0, I.jsx)("strong", {
											className: "flex-1 truncate text-[10.5px] font-semibold text-[#eceff4]",
											children: i.title
										}),
										/* @__PURE__ */ (0, I.jsx)("button", {
											type: "button",
											title: "Inspect note",
											onClick: () => h(t.id, i.id),
											className: "p-0.5 text-[#9aa4b2] hover:text-[#eceff4]",
											children: /* @__PURE__ */ (0, I.jsx)(T, { className: "w-3 h-3" })
										}),
										/* @__PURE__ */ (0, I.jsx)("button", {
											type: "button",
											title: i.collapsed ? "Expand note" : "Collapse note",
											onClick: () => g(t.id, i.id),
											className: "p-0.5 text-[#9aa4b2] hover:text-[#eceff4]",
											children: i.collapsed ? /* @__PURE__ */ (0, I.jsx)(ke, { className: "w-3 h-3" }) : /* @__PURE__ */ (0, I.jsx)(Te, { className: "w-3 h-3" })
										})
									]
								}), !i.collapsed && /* @__PURE__ */ (0, I.jsxs)(I.Fragment, { children: [
									/* @__PURE__ */ (0, I.jsxs)("div", {
										className: "flex-1 min-h-0 overflow-y-auto px-2.5 py-2 space-y-1.5 text-[10px]",
										children: [
											/* @__PURE__ */ (0, I.jsxs)("div", {
												className: "cp-mono text-[8.5px] uppercase tracking-[0.06em] text-[#838d9c] truncate",
												children: [
													t.name,
													" / ",
													i.type
												]
											}),
											/* @__PURE__ */ (0, I.jsx)("p", {
												className: "text-[#c8d0dc] leading-snug whitespace-pre-wrap",
												children: i.body || "Add planning notes in the inspector."
											}),
											i.tasks.length > 0 && /* @__PURE__ */ (0, I.jsx)("div", {
												className: "space-y-1 pt-1 border-t border-[#282e37]",
												children: i.tasks.map((e, n) => /* @__PURE__ */ (0, I.jsxs)("label", {
													className: "flex items-start gap-1.5 text-[9.5px] text-[#cfd6e0] cursor-pointer",
													children: [/* @__PURE__ */ (0, I.jsx)("input", {
														type: "checkbox",
														checked: e.done,
														disabled: t.locked,
														onChange: (e) => _(t.id, i.id, n, e.target.checked),
														className: "mt-0.5 accent-[#10b981]"
													}), /* @__PURE__ */ (0, I.jsx)("span", {
														className: e.done ? "line-through text-[#7c8696]" : "",
														children: e.text
													})]
												}, `${i.id}-t-${n}`))
											})
										]
									}),
									/* @__PURE__ */ (0, I.jsxs)("div", {
										className: "flex items-center justify-between px-2 py-1 border-t border-[#282e37] bg-[#181c21] text-[9px] text-[#8a94a3] shrink-0",
										children: [/* @__PURE__ */ (0, I.jsxs)("span", {
											className: "cp-mono",
											children: [
												s,
												" links · ",
												c,
												"/",
												i.tasks.length,
												" tasks"
											]
										}), /* @__PURE__ */ (0, I.jsxs)("button", {
											type: "button",
											disabled: t.locked,
											onClick: () => v(t.id, i.id),
											className: "inline-flex items-center gap-0.5 text-[#a6afbc] hover:text-[#eceff4] disabled:opacity-40",
											children: [/* @__PURE__ */ (0, I.jsx)(xe, { className: "w-2.5 h-2.5" }), "Link"]
										})]
									}),
									!t.locked && /* @__PURE__ */ (0, I.jsx)("div", {
										title: "Drag to resize note",
										onPointerDown: (e) => Ee(e, t, r, !0),
										className: "absolute right-0 bottom-0 w-3 h-3 cursor-nwse-resize",
										style: { background: "linear-gradient(135deg, transparent 50%, #525c6b 50%, #525c6b 100%)" }
									})
								] })]
							}, i.id);
						});
					})]
				})
			]
		}), c && /* @__PURE__ */ (0, I.jsx)("div", {
			className: "fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4",
			onClick: b,
			children: /* @__PURE__ */ (0, I.jsxs)("form", {
				onClick: (e) => e.stopPropagation(),
				onSubmit: (e) => {
					e.preventDefault();
					let t = ce.trim();
					t && x({
						type: ie,
						level: oe,
						title: t,
						sub: ue.trim()
					});
				},
				className: "w-full max-w-sm bg-[#1b1e23] border border-[#323844] rounded-[4px] p-4 space-y-3",
				children: [
					/* @__PURE__ */ (0, I.jsxs)("div", {
						className: "flex items-center justify-between border-b border-[#2a2f38] pb-2",
						children: [/* @__PURE__ */ (0, I.jsx)("h3", {
							className: "cp-display text-[13px] font-semibold text-[#eceff4]",
							children: "Add matrix block"
						}), /* @__PURE__ */ (0, I.jsx)("button", {
							type: "button",
							onClick: b,
							"aria-label": "Close dialog",
							className: "text-[#8e98a7] hover:text-[#eceff4]",
							children: /* @__PURE__ */ (0, I.jsx)(Le, { className: "w-4 h-4" })
						})]
					}),
					/* @__PURE__ */ (0, I.jsxs)("div", {
						className: "space-y-1",
						children: [/* @__PURE__ */ (0, I.jsx)("label", {
							className: "block text-[11px] text-[#a6afbc]",
							children: "Block type"
						}), /* @__PURE__ */ (0, I.jsxs)("select", {
							value: ie,
							onChange: (e) => ae(e.target.value),
							className: "w-full px-2.5 py-1.5 text-[12px] bg-[#22262c] border border-[#323844] rounded-[3px] text-[#eceff4]",
							children: [
								/* @__PURE__ */ (0, I.jsx)("option", {
									value: "position",
									children: "Position / career stage"
								}),
								/* @__PURE__ */ (0, I.jsx)("option", {
									value: "assessment",
									children: "Assessment"
								}),
								/* @__PURE__ */ (0, I.jsx)("option", {
									value: "development",
									children: "Training & development"
								})
							]
						})]
					}),
					/* @__PURE__ */ (0, I.jsxs)("div", {
						className: "space-y-1",
						children: [/* @__PURE__ */ (0, I.jsx)("label", {
							className: "block text-[11px] text-[#a6afbc]",
							children: "Grade level"
						}), /* @__PURE__ */ (0, I.jsx)("select", {
							value: oe,
							onChange: (e) => se(Number(e.target.value)),
							className: "w-full px-2.5 py-1.5 text-[12px] bg-[#22262c] border border-[#323844] rounded-[3px] text-[#eceff4]",
							children: jt.map((e) => /* @__PURE__ */ (0, I.jsxs)("option", {
								value: e.level,
								children: [
									P(e.level),
									" — ",
									e.title
								]
							}, e.level))
						})]
					}),
					/* @__PURE__ */ (0, I.jsxs)("div", {
						className: "space-y-1",
						children: [/* @__PURE__ */ (0, I.jsx)("label", {
							className: "block text-[11px] text-[#a6afbc]",
							children: "Title / short code"
						}), /* @__PURE__ */ (0, I.jsx)("input", {
							type: "text",
							required: !0,
							autoFocus: !0,
							value: ce,
							onChange: (e) => le(e.target.value),
							placeholder: ie === "assessment" ? "e.g. BIM" : "e.g. Revit certification",
							className: "w-full px-2.5 py-1.5 text-[12px] bg-[#22262c] border border-[#323844] rounded-[3px] text-[#eceff4] placeholder-[#6c7685]"
						})]
					}),
					/* @__PURE__ */ (0, I.jsxs)("div", {
						className: "space-y-1",
						children: [/* @__PURE__ */ (0, I.jsx)("label", {
							className: "block text-[11px] text-[#a6afbc]",
							children: "Subtitle / label code"
						}), /* @__PURE__ */ (0, I.jsx)("input", {
							type: "text",
							value: ue,
							onChange: (e) => de(e.target.value),
							placeholder: "Optional short description",
							className: "w-full px-2.5 py-1.5 text-[12px] bg-[#22262c] border border-[#323844] rounded-[3px] text-[#eceff4] placeholder-[#6c7685]"
						})]
					}),
					/* @__PURE__ */ (0, I.jsxs)("div", {
						className: "flex items-center justify-end gap-2 pt-2 border-t border-[#2a2f38]",
						children: [/* @__PURE__ */ (0, I.jsx)("button", {
							type: "button",
							onClick: b,
							className: "px-3 py-1.5 text-[12px] bg-[#22262c] hover:bg-[#2a2f37] border border-[#323844] rounded-[3px] text-[#cbd3de]",
							children: "Cancel"
						}), /* @__PURE__ */ (0, I.jsx)("button", {
							type: "submit",
							className: "px-3 py-1.5 text-[12px] font-medium bg-[#2563eb] hover:bg-[#1d4ed8] rounded-[3px] text-white",
							children: "Add block"
						})]
					})
				]
			})
		})]
	});
}, Gn = "bg-[#1b1e23] border border-[#2b3038] rounded-[4px] p-4", R = "inline-flex items-center gap-1.5 px-2.5 py-1.5 text-[11.5px] bg-[#22262c] hover:bg-[#2a3038] border border-[#323844] rounded-[3px] text-[#dce2eb] whitespace-nowrap cursor-pointer disabled:opacity-40", Kn = {
	done: "text-[#34d399]",
	current: "text-[#10b981] font-semibold",
	foundation: "text-[#60a5fa]",
	planned: "text-[#8e98a7]",
	blocked: "text-rose-300"
}, qn = ({ state: e, context: t, jobMap: n, knowledgeQuery: r, selectedMdIndex: i, onKnowledgeQueryChange: a, onSelectMdIndex: o, onImportMarkdown: s, onExportMarkdown: c, onSetTab: l, onSelectNode: u, onToggleNodeTask: d, onSyncTask: f, onOpenRouteInPlanner: p, onInspectRouteNote: m, onAddNoteToRoute: h, onUpdateNote: g, onUpdateComparison: _, onUpdateFinance: v, onAssignJobToRoute: y, onAddGapToRouteNote: b, onOpenShellTab: x, onOpenInterviewForJob: ee }) => {
	let te = (0, S.useRef)(null), [C, ne] = (0, S.useState)(""), [re, se] = (0, S.useState)("all"), ce = (0, S.useMemo)(() => mn(e), [e]), le = (0, S.useMemo)(() => hn(e), [e]), ue = (0, S.useMemo)(() => gn(e), [e]), pe = (0, S.useMemo)(() => yn(e), [e]), me = (0, S.useMemo)(() => Tn(e, e.tab), [e]), ge = (0, S.useMemo)(() => Cn(e.md), [e.md]), _e = (e, t, n) => /* @__PURE__ */ (0, I.jsxs)("div", {
		className: "flex flex-wrap items-start justify-between gap-3 pb-3 border-b border-[#272c35]",
		children: [/* @__PURE__ */ (0, I.jsxs)("div", { children: [/* @__PURE__ */ (0, I.jsx)("h1", {
			className: "cp-display text-[19px] font-semibold text-[#eceff4] tracking-[-0.01em]",
			children: e
		}), /* @__PURE__ */ (0, I.jsx)("p", {
			className: "text-[12.5px] text-[#96a0ae] mt-0.5",
			children: t
		})] }), n]
	}), ve = (e) => {
		let t = e.tasks.filter((e) => e.done).length, n = e.tasks.length, r = n > 0 ? Math.round(t / n * 100) : 0, i = (e.evidenceLinks?.length || 0) + +!!e.evidence.trim();
		return /* @__PURE__ */ (0, I.jsxs)("article", {
			className: `${Gn} flex flex-col justify-between gap-2.5 hover:border-[#404958] transition-colors`,
			children: [/* @__PURE__ */ (0, I.jsxs)("div", {
				className: "space-y-1",
				children: [
					/* @__PURE__ */ (0, I.jsxs)("div", {
						className: "flex items-center justify-between gap-2 cp-mono text-[10px]",
						children: [/* @__PURE__ */ (0, I.jsxs)("span", {
							className: "text-[#848e9d]",
							children: [
								P(e.level),
								" · ",
								e.type.toUpperCase()
							]
						}), /* @__PURE__ */ (0, I.jsx)("span", {
							className: Kn[e.status],
							children: Lt[e.status]
						})]
					}),
					/* @__PURE__ */ (0, I.jsx)("h3", {
						className: "cp-display text-[14px] font-semibold text-[#eceff4] leading-snug",
						children: e.title
					}),
					e.sub && /* @__PURE__ */ (0, I.jsx)("p", {
						className: "text-[11.5px] text-[#96a0ae]",
						children: e.sub
					}),
					e.duration && /* @__PURE__ */ (0, I.jsxs)("p", {
						className: "cp-mono text-[10px] text-[#7f8a9a]",
						children: ["Timeline: ", e.duration]
					})
				]
			}), /* @__PURE__ */ (0, I.jsxs)("div", {
				className: "space-y-2",
				children: [/* @__PURE__ */ (0, I.jsxs)("div", { children: [/* @__PURE__ */ (0, I.jsxs)("div", {
					className: "flex items-center justify-between text-[10.5px] cp-mono text-[#9aa4b2] mb-1",
					children: [/* @__PURE__ */ (0, I.jsxs)("span", { children: [
						t,
						"/",
						n,
						" criteria"
					] }), /* @__PURE__ */ (0, I.jsx)("span", { children: i > 0 ? `${i} evidence` : "No evidence" })]
				}), /* @__PURE__ */ (0, I.jsx)("div", {
					className: "h-1 bg-[#252a33] rounded-[2px] overflow-hidden",
					children: /* @__PURE__ */ (0, I.jsx)("div", {
						className: "h-full bg-[#10b981]",
						style: { width: `${r}%` }
					})
				})] }), /* @__PURE__ */ (0, I.jsxs)("div", {
					className: "flex items-center justify-between gap-2",
					children: [/* @__PURE__ */ (0, I.jsxs)("button", {
						type: "button",
						onClick: () => u(e.id),
						className: R,
						children: ["Inspect block ", /* @__PURE__ */ (0, I.jsx)(T, { className: "w-3 h-3" })]
					}), e.tasks.some((e) => !e.done) && /* @__PURE__ */ (0, I.jsxs)("button", {
						type: "button",
						onClick: () => {
							let t = e.tasks.findIndex((e) => !e.done);
							if (t < 0) return;
							let n = e.tasks[t];
							f(n.syncedId || `node-${e.id}-${t}`, n.text, `${P(e.level)} · ${e.title}`, n.done, () => void 0);
						},
						className: "text-[10.5px] text-[#8f99a8] hover:text-[#34d399] inline-flex items-center gap-1 cursor-pointer",
						children: [/* @__PURE__ */ (0, I.jsx)(Ne, { className: "w-3 h-3" }), "Sync next"]
					})]
				})]
			})]
		}, e.id);
	}, ye = () => {
		let r = new Set(le.map((e) => e.id)), i = Object.values(n).filter((e) => e.routeIds.some((e) => r.has(e))), a = t.snapshot.skills.filter((e) => e.verified).length, o = re === "verified" ? t.snapshot.skills.filter((e) => e.verified) : t.snapshot.skills;
		return /* @__PURE__ */ (0, I.jsxs)("div", {
			className: "space-y-5",
			children: [
				_e("Route execution overview", "Requirements derive live from connected progression blocks, shared planning note checklists, and Career Engine records.", /* @__PURE__ */ (0, I.jsxs)("div", {
					className: "flex items-center gap-2",
					children: [/* @__PURE__ */ (0, I.jsxs)("button", {
						type: "button",
						onClick: () => l("Progression matrix"),
						className: R,
						children: ["Open matrix ", /* @__PURE__ */ (0, I.jsx)(T, { className: "w-3.5 h-3.5" })]
					}), /* @__PURE__ */ (0, I.jsxs)("button", {
						type: "button",
						onClick: () => l("Route planner"),
						className: "inline-flex items-center gap-1.5 px-3 py-1.5 text-[11.5px] font-medium bg-[#2563eb] hover:bg-[#1d4ed8] rounded-[3px] text-white whitespace-nowrap cursor-pointer",
						children: ["Route planner ", /* @__PURE__ */ (0, I.jsx)(T, { className: "w-3.5 h-3.5" })]
					})]
				})),
				le.length === 0 ? /* @__PURE__ */ (0, I.jsx)("div", {
					className: Gn,
					children: /* @__PURE__ */ (0, I.jsx)("p", {
						className: "text-[12.5px] text-[#96a0ae]",
						children: "No routes in the current scope. Choose a route in the Active Route bar or switch to Compare / All data."
					})
				}) : /* @__PURE__ */ (0, I.jsx)("div", {
					className: "space-y-3.5",
					children: le.map((t) => {
						let n = bn(e, t), r = _n(e, t), i = t.waypoints.map((t) => F(e.nodes, t)).filter((e) => !!(e && e.type === "position")), a = Qt(t.color), o = r.reduce((e, t) => e + (t.evidenceLinks?.length || 0) + +!!t.evidence.trim(), 0);
						return /* @__PURE__ */ (0, I.jsxs)("article", {
							className: "bg-[#1b1e23] border border-[#2b3038] rounded-[4px] p-4 space-y-3.5",
							style: {
								borderTopWidth: "3px",
								borderTopColor: a
							},
							children: [
								/* @__PURE__ */ (0, I.jsxs)("div", {
									className: "flex flex-wrap items-start justify-between gap-2",
									children: [/* @__PURE__ */ (0, I.jsxs)("div", { children: [/* @__PURE__ */ (0, I.jsxs)("div", {
										className: "flex items-center gap-2.5",
										children: [/* @__PURE__ */ (0, I.jsx)("h2", {
											className: "cp-display text-[16px] font-semibold text-[#eceff4]",
											children: t.name
										}), /* @__PURE__ */ (0, I.jsxs)("span", {
											className: "cp-mono text-[10px] uppercase tracking-[0.06em] text-[#9aa4b2]",
											children: [
												t.status,
												" · ",
												t.priority,
												t.duration ? ` · ${t.duration}` : ""
											]
										})]
									}), /* @__PURE__ */ (0, I.jsx)("p", {
										className: "text-[12.5px] text-[#a6afbc] mt-1",
										children: t.objective || "No route objective recorded yet."
									})] }), /* @__PURE__ */ (0, I.jsxs)("div", {
										className: "flex items-center gap-1.5",
										children: [/* @__PURE__ */ (0, I.jsxs)("button", {
											type: "button",
											disabled: t.locked,
											onClick: () => h(t.id),
											className: R,
											children: [/* @__PURE__ */ (0, I.jsx)(ke, { className: "w-3.5 h-3.5" }), "Note"]
										}), /* @__PURE__ */ (0, I.jsxs)("button", {
											type: "button",
											onClick: () => p(t.id),
											className: R,
											children: ["Edit route ", /* @__PURE__ */ (0, I.jsx)(T, { className: "w-3.5 h-3.5" })]
										})]
									})]
								}),
								/* @__PURE__ */ (0, I.jsx)("div", {
									className: "grid grid-cols-2 sm:grid-cols-5 gap-2.5",
									children: [
										{
											label: "Stages",
											val: String(n.stages)
										},
										{
											label: "Assessments",
											val: String(n.assessments)
										},
										{
											label: "Development",
											val: String(n.development)
										},
										{
											label: "Criteria",
											val: `${n.done}/${n.total}`
										},
										{
											label: "Evidence refs",
											val: String(o)
										}
									].map((e) => /* @__PURE__ */ (0, I.jsxs)("div", {
										className: "bg-[#16191e] border border-[#272c35] rounded-[3px] px-3 py-2",
										children: [/* @__PURE__ */ (0, I.jsx)("div", {
											className: "cp-mono text-[9.5px] uppercase tracking-[0.06em] text-[#7f8a9a]",
											children: e.label
										}), /* @__PURE__ */ (0, I.jsx)("div", {
											className: "cp-mono text-[17px] font-semibold text-[#eceff4] mt-0.5",
											children: e.val
										})]
									}, e.label))
								}),
								/* @__PURE__ */ (0, I.jsxs)("div", { children: [/* @__PURE__ */ (0, I.jsxs)("div", {
									className: "flex items-center justify-between text-[11px] mb-1",
									children: [/* @__PURE__ */ (0, I.jsx)("span", {
										className: "text-[#96a0ae]",
										children: "Overall milestone completion"
									}), /* @__PURE__ */ (0, I.jsxs)("span", {
										className: "cp-mono text-[#eceff4] font-medium",
										children: [n.pct, "%"]
									})]
								}), /* @__PURE__ */ (0, I.jsx)("div", {
									className: "h-1.5 bg-[#252a33] rounded-[2px] overflow-hidden",
									children: /* @__PURE__ */ (0, I.jsx)("div", {
										className: "h-full transition-all",
										style: {
											width: `${n.pct}%`,
											backgroundColor: a
										}
									})
								})] }),
								/* @__PURE__ */ (0, I.jsx)("div", {
									className: "flex flex-wrap items-center gap-1.5 text-[11.5px]",
									children: i.length === 0 ? /* @__PURE__ */ (0, I.jsx)("span", {
										className: "text-[#7c8696]",
										children: "No position stages linked yet."
									}) : i.map((e, t) => /* @__PURE__ */ (0, I.jsxs)(S.Fragment, { children: [/* @__PURE__ */ (0, I.jsxs)("button", {
										type: "button",
										onClick: () => u(e.id),
										className: `px-2 py-0.5 rounded-[2px] border text-left cursor-pointer ${e.status === "current" ? "bg-[#152b24] border-[#10b981] text-[#ecfdf5]" : e.status === "done" ? "bg-[#182521] border-[#2c5b4a] text-[#d1fae5]" : "bg-[#20242b] border-[#313844] text-[#d5dce6] hover:border-[#535e70]"}`,
										children: [/* @__PURE__ */ (0, I.jsx)("span", {
											className: "cp-mono text-[10px] mr-1 opacity-75",
											children: P(e.level)
										}), e.title]
									}), t < i.length - 1 && /* @__PURE__ */ (0, I.jsx)("span", {
										className: "text-[#697485]",
										"aria-hidden": "true",
										children: "→"
									})] }, e.id))
								}),
								/* @__PURE__ */ (0, I.jsxs)("div", {
									className: "grid grid-cols-1 md:grid-cols-2 gap-3 pt-2 border-t border-[#272c35] text-[12px]",
									children: [/* @__PURE__ */ (0, I.jsxs)("div", { children: [/* @__PURE__ */ (0, I.jsx)("span", {
										className: "text-[#7f8a9a] font-medium",
										children: "Next recorded criterion: "
									}), /* @__PURE__ */ (0, I.jsx)("span", {
										className: "text-[#e2e7ef]",
										children: n.next
									})] }), /* @__PURE__ */ (0, I.jsxs)("div", { children: [/* @__PURE__ */ (0, I.jsx)("span", {
										className: "text-[#7f8a9a] font-medium",
										children: "Recorded risks: "
									}), /* @__PURE__ */ (0, I.jsx)("span", {
										className: "text-[#b6bfcc]",
										children: t.risks || "Not recorded"
									})] })]
								})
							]
						}, t.id);
					})
				}),
				/* @__PURE__ */ (0, I.jsxs)("div", {
					className: "grid grid-cols-1 lg:grid-cols-2 gap-4",
					children: [/* @__PURE__ */ (0, I.jsxs)("section", {
						className: `${Gn} space-y-3`,
						children: [
							/* @__PURE__ */ (0, I.jsxs)("div", {
								className: "flex items-center justify-between gap-2",
								children: [/* @__PURE__ */ (0, I.jsxs)("div", { children: [/* @__PURE__ */ (0, I.jsx)("h2", {
									className: "cp-display text-[14px] font-semibold text-[#eceff4]",
									children: "Skills & Interview readiness feed"
								}), /* @__PURE__ */ (0, I.jsxs)("p", {
									className: "text-[11px] text-[#8d98a8]",
									children: [
										"Live read from Skills Graph (",
										t.snapshot.skills.length,
										" tracked, ",
										a,
										" ",
										"verified) and Interview Workspace (",
										t.interviewSessionCount,
										" session",
										t.interviewSessionCount === 1 ? "" : "s",
										t.interviewAvgPrepPct === null ? "" : ` · ${t.interviewAvgPrepPct}% avg prep`,
										")."
									]
								})] }), /* @__PURE__ */ (0, I.jsxs)("div", {
									className: "flex items-center gap-1 text-[10.5px]",
									children: [/* @__PURE__ */ (0, I.jsx)("button", {
										type: "button",
										onClick: () => se("all"),
										className: `px-2 py-0.5 rounded-[2px] cursor-pointer ${re === "all" ? "bg-[#2a313c] text-white" : "text-[#848e9d] hover:text-white"}`,
										children: "All"
									}), /* @__PURE__ */ (0, I.jsx)("button", {
										type: "button",
										onClick: () => se("verified"),
										className: `px-2 py-0.5 rounded-[2px] cursor-pointer ${re === "verified" ? "bg-[#173026] text-[#34d399]" : "text-[#848e9d] hover:text-white"}`,
										children: "Verified"
									})]
								})]
							}),
							/* @__PURE__ */ (0, I.jsxs)("div", { children: [/* @__PURE__ */ (0, I.jsx)("div", {
								className: "cp-mono text-[9.5px] uppercase tracking-[0.06em] text-[#7f8a9a] mb-1.5",
								children: "Tracked skills"
							}), o.length === 0 ? /* @__PURE__ */ (0, I.jsx)("p", {
								className: "text-[11.5px] text-[#7c8696]",
								children: "No skills recorded in this filter yet. Add verified competencies in Skills or Profile."
							}) : /* @__PURE__ */ (0, I.jsxs)("div", {
								className: "flex flex-wrap gap-1.5",
								children: [o.slice(0, 18).map((e) => /* @__PURE__ */ (0, I.jsx)("span", {
									className: `px-2 py-0.5 text-[11px] rounded-[2px] border ${e.verified ? "bg-[#162721] border-[#2b5848] text-[#d1fae5]" : "bg-[#20242b] border-[#2f3641] text-[#c5cedb]"}`,
									children: e.name
								}, e.name)), o.length > 18 && /* @__PURE__ */ (0, I.jsxs)("span", {
									className: "cp-mono text-[10.5px] text-[#7f8a9a] self-center",
									children: [
										"+",
										o.length - 18,
										" more"
									]
								})]
							})] }),
							/* @__PURE__ */ (0, I.jsxs)("div", {
								className: "pt-2.5 border-t border-[#272c35]",
								children: [/* @__PURE__ */ (0, I.jsxs)("div", {
									className: "flex items-center justify-between mb-1.5",
									children: [/* @__PURE__ */ (0, I.jsxs)("span", {
										className: "cp-mono text-[9.5px] uppercase tracking-[0.06em] text-[#7f8a9a] inline-flex items-center gap-1",
										children: [
											/* @__PURE__ */ (0, I.jsx)(A, { className: "w-3 h-3 text-amber-400" }),
											"Open Interview Workspace gaps & signals (",
											t.interviewGaps.length,
											")"
										]
									}), /* @__PURE__ */ (0, I.jsxs)("button", {
										type: "button",
										onClick: () => x("interview"),
										className: "text-[10.5px] text-[#8f99a8] hover:text-white inline-flex items-center gap-0.5 cursor-pointer",
										children: ["Interview ", /* @__PURE__ */ (0, I.jsx)(fe, { className: "w-2.5 h-2.5" })]
									})]
								}), t.interviewGaps.length === 0 ? /* @__PURE__ */ (0, I.jsx)("p", {
									className: "text-[11.5px] text-[#7c8696]",
									children: "No gaps or concerns flagged in Interview Workspace sessions yet."
								}) : /* @__PURE__ */ (0, I.jsx)("div", {
									className: "space-y-1.5 max-h-40 overflow-y-auto",
									children: t.interviewGaps.slice(0, 8).map((e) => /* @__PURE__ */ (0, I.jsxs)("div", {
										className: "flex items-start justify-between gap-2 px-2.5 py-1.5 bg-[#16191e] border border-[#272c35] rounded-[3px] text-[11.5px]",
										children: [/* @__PURE__ */ (0, I.jsxs)("div", {
											className: "min-w-0",
											children: [/* @__PURE__ */ (0, I.jsx)("div", {
												className: "text-[#dce2eb] leading-snug",
												children: e.text
											}), /* @__PURE__ */ (0, I.jsxs)("div", {
												className: "cp-mono text-[9.5px] text-[#7c8696] uppercase mt-0.5",
												children: [
													e.kind,
													" · ",
													e.position,
													" — ",
													e.company
												]
											})]
										}), ce && !ce.locked && /* @__PURE__ */ (0, I.jsx)("button", {
											type: "button",
											onClick: () => b(`${e.text} (${e.company})`),
											className: "text-[10px] px-1.5 py-0.5 bg-[#22262c] hover:bg-[#2b313a] border border-[#323844] rounded-[2px] text-[#cfd6e0] shrink-0 cursor-pointer",
											children: "+ Task"
										})]
									}, e.id))
								})]
							}),
							/* @__PURE__ */ (0, I.jsxs)("div", {
								className: "flex flex-wrap gap-2 pt-1",
								children: [/* @__PURE__ */ (0, I.jsxs)("button", {
									type: "button",
									onClick: () => x("skills"),
									className: R,
									children: ["Open Skills Graph ", /* @__PURE__ */ (0, I.jsx)(T, { className: "w-3 h-3" })]
								}), /* @__PURE__ */ (0, I.jsxs)("button", {
									type: "button",
									onClick: () => x("profile"),
									className: R,
									children: [
										/* @__PURE__ */ (0, I.jsx)(he, { className: "w-3 h-3 text-[#34d399]" }),
										"Evidence pool: ",
										t.evidenceOptions.length,
										" records"
									]
								})]
							})
						]
					}), /* @__PURE__ */ (0, I.jsxs)("section", {
						className: `${Gn} space-y-3`,
						children: [
							/* @__PURE__ */ (0, I.jsxs)("div", {
								className: "flex items-center justify-between gap-2",
								children: [/* @__PURE__ */ (0, I.jsxs)("div", { children: [/* @__PURE__ */ (0, I.jsx)("h2", {
									className: "cp-display text-[14px] font-semibold text-[#eceff4]",
									children: "Assigned jobs & applications"
								}), /* @__PURE__ */ (0, I.jsx)("p", {
									className: "text-[11px] text-[#8d98a8]",
									children: "Link Columbus Jobs, Main UI Opportunities, or Applications directly to routes without duplicating records."
								})] }), /* @__PURE__ */ (0, I.jsx)(ae, { className: "w-4 h-4 text-[#7f8a9a] shrink-0" })]
							}),
							ce && /* @__PURE__ */ (0, I.jsxs)("div", {
								className: "flex items-center gap-1.5",
								children: [/* @__PURE__ */ (0, I.jsxs)("select", {
									value: C,
									onChange: (e) => ne(e.target.value),
									"aria-label": "Choose opportunity or application",
									className: "flex-1 min-w-0 px-2.5 py-1.5 text-[11.5px] bg-[#22262c] border border-[#323844] rounded-[3px] text-[#eceff4]",
									children: [/* @__PURE__ */ (0, I.jsx)("option", {
										value: "",
										children: t.jobs.length ? `Assign a saved job or application to ${ce.name}…` : "No saved opportunities or applications yet"
									}), t.jobs.map((e) => /* @__PURE__ */ (0, I.jsxs)("option", {
										value: e.id,
										children: [
											e.position,
											" — ",
											e.company,
											" (",
											e.source,
											")"
										]
									}, e.id))]
								}), /* @__PURE__ */ (0, I.jsxs)("button", {
									type: "button",
									disabled: !C,
									onClick: () => {
										let e = t.jobs.find((e) => e.id === C);
										e && (y(e, ce.id, !0), ne(""));
									},
									className: R,
									children: [/* @__PURE__ */ (0, I.jsx)(ke, { className: "w-3.5 h-3.5" }), "Assign"]
								})]
							}),
							i.length === 0 ? /* @__PURE__ */ (0, I.jsxs)("div", {
								className: "p-3 bg-[#16191e] border border-[#272c35] rounded-[3px] text-[11.5px] text-[#848e9d]",
								children: [
									"No jobs or applications are tagged to the selected route scope yet. Assign one above or use the ",
									/* @__PURE__ */ (0, I.jsx)("strong", {
										className: "text-[#cfd6e0]",
										children: "Assign to route"
									}),
									" selector inside Columbus Jobs, Opportunities, or Applications."
								]
							}) : /* @__PURE__ */ (0, I.jsx)("div", {
								className: "space-y-1.5 max-h-52 overflow-y-auto",
								children: i.map((t) => /* @__PURE__ */ (0, I.jsxs)("div", {
									className: "flex items-start justify-between gap-2 px-2.5 py-2 bg-[#16191e] border border-[#272c35] rounded-[3px]",
									children: [/* @__PURE__ */ (0, I.jsxs)("div", {
										className: "min-w-0",
										children: [
											/* @__PURE__ */ (0, I.jsxs)("div", {
												className: "text-[12px] font-medium text-[#eceff4] truncate",
												children: [
													t.position,
													" — ",
													t.company
												]
											}),
											/* @__PURE__ */ (0, I.jsxs)("div", {
												className: "cp-mono text-[9.5px] text-[#838d9c] mt-0.5 flex flex-wrap items-center gap-1.5",
												children: [
													/* @__PURE__ */ (0, I.jsx)("span", {
														className: "uppercase",
														children: t.source
													}),
													/* @__PURE__ */ (0, I.jsxs)("span", { children: ["· ", t.status] }),
													t.location ? /* @__PURE__ */ (0, I.jsxs)("span", { children: ["· ", t.location] }) : null
												]
											}),
											/* @__PURE__ */ (0, I.jsx)("div", {
												className: "flex flex-wrap gap-1 mt-1",
												children: t.routeIds.map((n) => {
													let r = e.routes.find((e) => e.id === n);
													return r ? /* @__PURE__ */ (0, I.jsxs)("span", {
														className: "inline-flex items-center gap-1 px-1.5 py-0.5 text-[9.5px] bg-[#20242b] border border-[#313844] rounded-[2px] text-[#cfd6e0]",
														children: [
															/* @__PURE__ */ (0, I.jsx)("span", {
																className: "w-1.5 h-1.5 rounded-[1px]",
																style: { backgroundColor: Qt(r.color) }
															}),
															r.name,
															/* @__PURE__ */ (0, I.jsx)("button", {
																type: "button",
																title: "Unassign from route",
																onClick: () => y({
																	id: t.jobId,
																	company: t.company,
																	position: t.position,
																	location: t.location,
																	status: t.status,
																	description: t.description || "",
																	source: t.source
																}, n, !1),
																className: "text-[#7c8696] hover:text-rose-300 cursor-pointer",
																children: /* @__PURE__ */ (0, I.jsx)(Le, { className: "w-2.5 h-2.5" })
															})
														]
													}, n) : null;
												})
											})
										]
									}), /* @__PURE__ */ (0, I.jsx)("button", {
										type: "button",
										onClick: () => ee({
											id: t.jobId,
											company: t.company,
											position: t.position,
											location: t.location,
											description: t.description || "",
											source: t.source
										}),
										className: "px-2 py-1 text-[10.5px] bg-[#182521] hover:bg-[#1e312b] border border-[#2c5b4a] rounded-[2px] text-[#d1fae5] shrink-0 cursor-pointer",
										children: "Prep"
									})]
								}, t.jobId))
							}),
							/* @__PURE__ */ (0, I.jsxs)("div", {
								className: "flex flex-wrap gap-2 pt-1",
								children: [
									/* @__PURE__ */ (0, I.jsxs)("button", {
										type: "button",
										onClick: () => x("jobs"),
										className: R,
										children: ["Columbus Jobs ", /* @__PURE__ */ (0, I.jsx)(T, { className: "w-3 h-3" })]
									}),
									/* @__PURE__ */ (0, I.jsxs)("button", {
										type: "button",
										onClick: () => x("mainUi"),
										className: R,
										children: ["Main UI Workspace ", /* @__PURE__ */ (0, I.jsx)(T, { className: "w-3 h-3" })]
									}),
									/* @__PURE__ */ (0, I.jsxs)("button", {
										type: "button",
										onClick: () => x("careerDoc"),
										className: R,
										children: ["Career Doc ", /* @__PURE__ */ (0, I.jsx)(T, { className: "w-3 h-3" })]
									}),
									/* @__PURE__ */ (0, I.jsxs)("button", {
										type: "button",
										onClick: () => x("tasks"),
										className: R,
										children: ["Tasks ", /* @__PURE__ */ (0, I.jsx)(T, { className: "w-3 h-3" })]
									})
								]
							})
						]
					})]
				})
			]
		});
	}, be = () => /* @__PURE__ */ (0, I.jsxs)("div", {
		className: "space-y-4",
		children: [_e("Compare career routes", "Compare your own assumptions and recorded completion side by side. No fabricated scores or automatic rankings.", /* @__PURE__ */ (0, I.jsxs)("button", {
			type: "button",
			onClick: () => l("Route planner"),
			className: R,
			children: [/* @__PURE__ */ (0, I.jsx)(w, { className: "w-3.5 h-3.5" }), "Route planner"]
		})), ue.length === 0 ? /* @__PURE__ */ (0, I.jsx)("div", {
			className: Gn,
			children: /* @__PURE__ */ (0, I.jsx)("p", {
				className: "text-[12.5px] text-[#96a0ae]",
				children: "Select at least one route under Route filters → Compare selection."
			})
		}) : /* @__PURE__ */ (0, I.jsx)("div", {
			className: "overflow-x-auto border border-[#2b3038] rounded-[4px] bg-[#1b1e23]",
			children: /* @__PURE__ */ (0, I.jsxs)("table", {
				className: "w-full border-collapse text-left text-[12px] min-w-[680px]",
				children: [/* @__PURE__ */ (0, I.jsx)("thead", { children: /* @__PURE__ */ (0, I.jsxs)("tr", {
					className: "bg-[#16191e] border-b border-[#2b3038]",
					children: [/* @__PURE__ */ (0, I.jsx)("th", {
						className: "p-3 w-48 cp-mono text-[10px] uppercase tracking-[0.07em] text-[#9aa4b2] border-r border-[#272c35]",
						children: "Criteria"
					}), ue.map((e) => /* @__PURE__ */ (0, I.jsxs)("th", {
						className: "p-3 min-w-[210px] font-semibold text-[#eceff4] border-r last:border-r-0 border-[#272c35]",
						style: { borderTop: `3px solid ${Qt(e.color)}` },
						children: [/* @__PURE__ */ (0, I.jsx)("div", { children: e.name }), /* @__PURE__ */ (0, I.jsxs)("div", {
							className: "cp-mono text-[10px] font-normal text-[#848e9d] mt-0.5",
							children: [
								e.status,
								" · ",
								e.priority,
								e.locked ? " · locked" : ""
							]
						})]
					}, e.id))]
				}) }), /* @__PURE__ */ (0, I.jsxs)("tbody", { children: [
					/* @__PURE__ */ (0, I.jsxs)("tr", {
						className: "border-b border-[#272c35]",
						children: [/* @__PURE__ */ (0, I.jsx)("th", {
							className: "p-3 text-[11.5px] font-medium text-[#b5becb] bg-[#171a1f] border-r border-[#272c35]",
							children: "Route sequence"
						}), ue.map((t) => /* @__PURE__ */ (0, I.jsx)("td", {
							className: "p-3 text-[11.5px] text-[#cfd6e0] border-r last:border-r-0 border-[#272c35]",
							children: t.waypoints.length ? t.waypoints.map((t) => tn(e.nodes, t)).join(" → ") : "No stages linked"
						}, t.id))]
					}),
					/* @__PURE__ */ (0, I.jsxs)("tr", {
						className: "border-b border-[#272c35]",
						children: [/* @__PURE__ */ (0, I.jsx)("th", {
							className: "p-3 text-[11.5px] font-medium text-[#b5becb] bg-[#171a1f] border-r border-[#272c35]",
							children: "Recorded progress"
						}), ue.map((t) => {
							let n = bn(e, t);
							return /* @__PURE__ */ (0, I.jsxs)("td", {
								className: "p-3 cp-mono text-[11.5px] text-[#34d399] border-r last:border-r-0 border-[#272c35]",
								children: [
									n.done,
									"/",
									n.total,
									" criteria",
									n.total ? ` · ${n.pct}%` : ""
								]
							}, t.id);
						})]
					}),
					Ht.map((e) => /* @__PURE__ */ (0, I.jsxs)("tr", {
						className: "border-b last:border-b-0 border-[#272c35]",
						children: [/* @__PURE__ */ (0, I.jsx)("th", {
							className: "p-3 align-top text-[11.5px] font-medium text-[#b5becb] bg-[#171a1f] border-r border-[#272c35]",
							children: e
						}), ue.map((t) => /* @__PURE__ */ (0, I.jsx)("td", {
							className: "p-2 align-top border-r last:border-r-0 border-[#272c35]",
							children: /* @__PURE__ */ (0, I.jsx)("textarea", {
								rows: 2,
								disabled: t.locked,
								"aria-label": `${e} — ${t.name}`,
								value: t.comparison[e] || "",
								placeholder: "Not evaluated",
								onChange: (n) => _(t.id, e, n.target.value),
								className: "w-full px-2 py-1.5 text-[11.5px] bg-[#22262c] border border-[#2f3642] rounded-[3px] text-[#e6ebf2] placeholder-[#646e7d] focus:outline-none focus:border-[#3b82f6] disabled:opacity-50"
							})
						}, t.id))]
					}, e))
				] })]
			})
		})]
	}), xe = () => e.routeScope === "all" ? /* @__PURE__ */ (0, I.jsxs)("div", {
		className: "space-y-4",
		children: [
			_e("Converging career paths", "Parallel discipline tracks from foundation through specialized practice, converging into independent work and business ownership (L08–L12)."),
			/* @__PURE__ */ (0, I.jsx)("div", {
				className: "grid grid-cols-1 lg:grid-cols-3 gap-3.5",
				children: Gt.map((t) => /* @__PURE__ */ (0, I.jsxs)("article", {
					className: `${Gn} flex flex-col gap-3`,
					children: [
						/* @__PURE__ */ (0, I.jsxs)("div", { children: [
							/* @__PURE__ */ (0, I.jsxs)("div", {
								className: "cp-mono text-[10px] uppercase tracking-[0.07em] text-[#34d399]",
								children: [t.track, " track"]
							}),
							/* @__PURE__ */ (0, I.jsx)("h3", {
								className: "cp-display text-[15px] font-semibold text-[#eceff4] mt-0.5",
								children: t.title
							}),
							/* @__PURE__ */ (0, I.jsx)("p", {
								className: "text-[12px] text-[#9aa4b2] mt-1 leading-relaxed",
								children: t.summary
							})
						] }),
						/* @__PURE__ */ (0, I.jsx)("ul", {
							className: "space-y-1 text-[11.5px] text-[#c8d0dc] border-y border-[#272c35] py-2.5",
							children: t.focusAreas.map((e) => /* @__PURE__ */ (0, I.jsxs)("li", {
								className: "flex items-center gap-2",
								children: [/* @__PURE__ */ (0, I.jsx)("span", { className: "w-1 h-1 bg-[#10b981] shrink-0" }), e]
							}, e))
						}),
						/* @__PURE__ */ (0, I.jsx)("div", {
							className: "space-y-1",
							children: t.stages.map((t) => {
								let n = F(e.nodes, t);
								return n ? /* @__PURE__ */ (0, I.jsxs)("button", {
									type: "button",
									onClick: () => u(n.id),
									className: "w-full flex items-center justify-between px-2.5 py-1.5 text-[11.5px] bg-[#16191e] hover:bg-[#22262c] border border-[#272c35] rounded-[3px] text-[#dce2eb] cursor-pointer",
									children: [/* @__PURE__ */ (0, I.jsxs)("span", {
										className: "truncate",
										children: [/* @__PURE__ */ (0, I.jsx)("span", {
											className: "cp-mono text-[10px] text-[#848e9d] mr-1.5",
											children: P(n.level)
										}), n.title]
									}), /* @__PURE__ */ (0, I.jsx)(T, { className: "w-3 h-3 text-[#7c8696] shrink-0" })]
								}, t) : null;
							})
						})
					]
				}, t.track))
			}),
			/* @__PURE__ */ (0, I.jsxs)("div", {
				className: "bg-[#16191e] border border-[#2b3038] rounded-[4px] p-4 flex flex-wrap items-center justify-between gap-3",
				children: [/* @__PURE__ */ (0, I.jsxs)("div", { children: [/* @__PURE__ */ (0, I.jsx)("div", {
					className: "cp-mono text-[10px] uppercase tracking-[0.07em] text-[#848e9d]",
					children: "Convergence horizon"
				}), /* @__PURE__ */ (0, I.jsx)("div", {
					className: "cp-display text-[14px] font-semibold text-[#eceff4] mt-0.5",
					children: "L08 Independent design professional → L09 Business founder → L10–L12 Sustainable ownership"
				})] }), /* @__PURE__ */ (0, I.jsxs)("button", {
					type: "button",
					onClick: () => l("Business"),
					className: R,
					children: ["Review business stages ", /* @__PURE__ */ (0, I.jsx)(T, { className: "w-3.5 h-3.5" })]
				})]
			})
		]
	}) : /* @__PURE__ */ (0, I.jsxs)("div", {
		className: "space-y-4",
		children: [_e("Selected career paths", "Ordered waypoints in the active or compared routes. Switch scope to All data to view converging discipline tracks."), /* @__PURE__ */ (0, I.jsx)("div", {
			className: "space-y-3",
			children: le.map((t) => /* @__PURE__ */ (0, I.jsxs)("article", {
				className: Gn,
				style: { borderLeft: `3px solid ${Qt(t.color)}` },
				children: [
					/* @__PURE__ */ (0, I.jsxs)("div", {
						className: "flex items-center justify-between gap-2 mb-1",
						children: [/* @__PURE__ */ (0, I.jsx)("h3", {
							className: "cp-display text-[15px] font-semibold text-[#eceff4]",
							children: t.name
						}), /* @__PURE__ */ (0, I.jsxs)("button", {
							type: "button",
							onClick: () => p(t.id),
							className: R,
							children: ["Open in planner ", /* @__PURE__ */ (0, I.jsx)(T, { className: "w-3 h-3" })]
						})]
					}),
					/* @__PURE__ */ (0, I.jsx)("p", {
						className: "text-[12px] text-[#9aa4b2] mb-3",
						children: t.objective
					}),
					/* @__PURE__ */ (0, I.jsx)("div", {
						className: "flex flex-wrap items-center gap-1.5",
						children: t.waypoints.map((n, r) => {
							let i = F(e.nodes, n);
							return i ? /* @__PURE__ */ (0, I.jsxs)(S.Fragment, { children: [/* @__PURE__ */ (0, I.jsxs)("button", {
								type: "button",
								onClick: () => u(i.id),
								className: R,
								children: [/* @__PURE__ */ (0, I.jsx)("span", {
									className: "cp-mono text-[10px] text-[#848e9d]",
									children: P(i.level)
								}), i.title]
							}), r < t.waypoints.length - 1 && /* @__PURE__ */ (0, I.jsx)("span", {
								className: "text-[#6c7685]",
								children: "→"
							})] }, n) : null;
						})
					})
				]
			}, t.id))
		})]
	}), Se = () => {
		let e = pe.filter((e) => e.type === "position").sort((e, t) => e.level - t.level);
		return /* @__PURE__ */ (0, I.jsxs)("div", {
			className: "space-y-4",
			children: [_e("Milestones & advancement criteria", "Check off verified requirements or sync individual items straight into Career Engine workspace Tasks."), e.length === 0 ? /* @__PURE__ */ (0, I.jsx)("div", {
				className: Gn,
				children: /* @__PURE__ */ (0, I.jsx)("p", {
					className: "text-[12px] text-[#96a0ae]",
					children: "No position stages match the current route scope and completion filter."
				})
			}) : /* @__PURE__ */ (0, I.jsx)("div", {
				className: "space-y-3",
				children: e.map((e) => {
					let t = e.tasks.filter((e) => e.done).length;
					return /* @__PURE__ */ (0, I.jsxs)("article", {
						className: `${Gn} space-y-2.5`,
						children: [/* @__PURE__ */ (0, I.jsxs)("div", {
							className: "flex flex-wrap items-center justify-between gap-2",
							children: [/* @__PURE__ */ (0, I.jsxs)("div", { children: [
								/* @__PURE__ */ (0, I.jsx)("span", {
									className: "cp-mono text-[10.5px] text-[#34d399] mr-2",
									children: P(e.level)
								}),
								/* @__PURE__ */ (0, I.jsx)("strong", {
									className: "cp-display text-[14px] text-[#eceff4]",
									children: e.title
								}),
								/* @__PURE__ */ (0, I.jsxs)("span", {
									className: "text-[11.5px] text-[#8d98a8] ml-2",
									children: [
										"(",
										t,
										"/",
										e.tasks.length,
										")"
									]
								})
							] }), /* @__PURE__ */ (0, I.jsxs)("button", {
								type: "button",
								onClick: () => u(e.id),
								className: R,
								children: ["Inspect ", /* @__PURE__ */ (0, I.jsx)(T, { className: "w-3 h-3" })]
							})]
						}), /* @__PURE__ */ (0, I.jsx)("div", {
							className: "space-y-1.5",
							children: e.tasks.map((t, n) => /* @__PURE__ */ (0, I.jsxs)("div", {
								className: "flex items-center gap-2 px-2.5 py-1.5 bg-[#16191e] border border-[#272c35] rounded-[3px] text-[12px]",
								children: [
									/* @__PURE__ */ (0, I.jsx)("input", {
										type: "checkbox",
										checked: t.done,
										onChange: (t) => d(e.id, n, t.target.checked),
										className: "accent-[#10b981]"
									}),
									/* @__PURE__ */ (0, I.jsx)("span", {
										className: `flex-1 ${t.done ? "line-through text-[#7c8696]" : "text-[#dce2eb]"}`,
										children: t.text
									}),
									/* @__PURE__ */ (0, I.jsx)("button", {
										type: "button",
										onClick: () => {
											f(t.syncedId || `node-${e.id}-${n}`, t.text, `${P(e.level)} · ${e.title}`, t.done, () => void 0);
										},
										className: `inline-flex items-center gap-1 px-2 py-0.5 text-[10.5px] rounded-[2px] border cursor-pointer ${t.syncedId ? "bg-[#162721] border-[#2c5b4a] text-[#34d399]" : "bg-[#22262c] border-[#323844] text-[#a6afbc] hover:text-white"}`,
										children: t.syncedId ? /* @__PURE__ */ (0, I.jsxs)(I.Fragment, { children: [/* @__PURE__ */ (0, I.jsx)(oe, { className: "w-3 h-3" }), " Synced"] }) : /* @__PURE__ */ (0, I.jsxs)(I.Fragment, { children: [/* @__PURE__ */ (0, I.jsx)(Ne, { className: "w-3 h-3" }), " Sync task"] })
									})
								]
							}, `${e.id}-m-${n}`))
						})]
					}, e.id);
				})
			})]
		});
	}, Ce = (e, t, n, r) => /* @__PURE__ */ (0, I.jsxs)("div", {
		className: "space-y-4",
		children: [_e(e, t), n.length === 0 ? /* @__PURE__ */ (0, I.jsx)("div", {
			className: Gn,
			children: /* @__PURE__ */ (0, I.jsx)("p", {
				className: "text-[12.5px] text-[#96a0ae]",
				children: r
			})
		}) : /* @__PURE__ */ (0, I.jsx)("div", {
			className: "grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3",
			children: n.map(ve)
		})]
	}), we = () => {
		let { record: t, routeScoped: n } = Sn(e), r = Number(t.living || 0) + Number(t.operating || 0), i = Number(t.revenue || 0) - Number(t.operating || 0), a = r > 0 && t.savings !== null ? t.savings / r : null;
		return /* @__PURE__ */ (0, I.jsxs)("div", {
			className: "space-y-4",
			children: [
				_e("Financial readiness", "Enter your own figures. This is a transparent planning calculator — not a forecast or financial recommendation."),
				/* @__PURE__ */ (0, I.jsx)("div", {
					className: "px-3 py-2 bg-[#16191e] border border-[#2b3038] rounded-[3px] text-[11.5px] text-[#9aa4b2]",
					children: n ? `Editing route-specific figures for ${n.name}. Blank means not entered; calculations treat missing expenses or revenue as zero. Excluded from employer-safe exports.` : "Editing shared financial baseline (All data / Compare scope). Switch scope to Active route to store per-route inputs."
				}),
				/* @__PURE__ */ (0, I.jsx)("div", {
					className: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3",
					children: [
						{
							key: "savings",
							label: "Available savings ($)"
						},
						{
							key: "living",
							label: "Monthly living expenses ($)"
						},
						{
							key: "operating",
							label: "Monthly business operating expenses ($)"
						},
						{
							key: "revenue",
							label: "Monthly business revenue ($)"
						}
					].map(({ key: e, label: n }) => /* @__PURE__ */ (0, I.jsxs)("div", {
						className: Gn,
						children: [/* @__PURE__ */ (0, I.jsx)("label", {
							className: "block text-[11px] font-medium text-[#9aa4b2] mb-2",
							children: n
						}), /* @__PURE__ */ (0, I.jsx)("input", {
							type: "number",
							min: 0,
							step: "0.01",
							value: t[e] ?? "",
							placeholder: "Not entered",
							onChange: (t) => {
								let n = t.target.value;
								v(e, n === "" ? null : Math.max(0, Number(n) || 0));
							},
							className: "w-full px-2.5 py-2 cp-mono text-[13px] bg-[#22262c] border border-[#323844] rounded-[3px] text-[#eceff4] placeholder-[#667080] focus:outline-none focus:border-[#3b82f6]"
						})]
					}, e))
				}),
				/* @__PURE__ */ (0, I.jsxs)("div", {
					className: "grid grid-cols-1 md:grid-cols-3 gap-3",
					children: [
						/* @__PURE__ */ (0, I.jsxs)("div", {
							className: Gn,
							children: [/* @__PURE__ */ (0, I.jsx)("div", {
								className: "cp-mono text-[10px] uppercase tracking-[0.07em] text-[#848e9d]",
								children: "Cash runway (no income)"
							}), /* @__PURE__ */ (0, I.jsx)("div", {
								className: "cp-mono text-[24px] font-semibold text-[#eceff4] mt-2",
								children: a === null ? "Enter expenses" : `${a.toFixed(1)} months`
							})]
						}),
						/* @__PURE__ */ (0, I.jsxs)("div", {
							className: Gn,
							children: [/* @__PURE__ */ (0, I.jsx)("div", {
								className: "cp-mono text-[10px] uppercase tracking-[0.07em] text-[#848e9d]",
								children: "Business income after operating costs"
							}), /* @__PURE__ */ (0, I.jsx)("div", {
								className: `cp-mono text-[24px] font-semibold mt-2 ${i > 0 ? "text-[#34d399]" : i < 0 ? "text-rose-300" : "text-[#eceff4]"}`,
								children: en(i)
							})]
						}),
						/* @__PURE__ */ (0, I.jsxs)("div", {
							className: Gn,
							children: [/* @__PURE__ */ (0, I.jsx)("div", {
								className: "cp-mono text-[10px] uppercase tracking-[0.07em] text-[#848e9d]",
								children: "Monthly combined spending"
							}), /* @__PURE__ */ (0, I.jsx)("div", {
								className: "cp-mono text-[24px] font-semibold text-[#eceff4] mt-2",
								children: en(r)
							})]
						})
					]
				})
			]
		});
	}, E = () => {
		let t = r.trim().toLowerCase(), n = ge.filter((e) => !t || e.text.toLowerCase().includes(t) || e.title.toLowerCase().includes(t)).sort((t, n) => Number(wn(e, n.title)) - Number(wn(e, t.title))), l = i === null ? void 0 : ge.find((e) => e.index === i);
		return /* @__PURE__ */ (0, I.jsxs)("div", {
			className: "space-y-4",
			children: [
				_e("Career knowledge base", "Shared private strategy guide (2026 Job Problem). Sections cited by the active route sort to the top automatically.", /* @__PURE__ */ (0, I.jsx)("span", {
					className: "cp-mono text-[10px] uppercase tracking-[0.07em] text-[#8d98a8] border border-[#2f3641] px-2 py-1 rounded-[2px]",
					children: "Private strategy document"
				})),
				/* @__PURE__ */ (0, I.jsxs)("div", {
					className: `${Gn} flex flex-wrap items-center gap-2`,
					children: [
						/* @__PURE__ */ (0, I.jsxs)("div", {
							className: "relative flex-1 min-w-[200px]",
							children: [/* @__PURE__ */ (0, I.jsx)(Me, { className: "w-3.5 h-3.5 text-[#7c8696] absolute left-2.5 top-1/2 -translate-y-1/2" }), /* @__PURE__ */ (0, I.jsx)("input", {
								type: "text",
								value: r,
								onChange: (e) => a(e.target.value),
								placeholder: "Search sections or keywords…",
								className: "w-full pl-8 pr-2.5 py-1.5 text-[12px] bg-[#22262c] border border-[#323844] rounded-[3px] text-[#eceff4] placeholder-[#6c7685]"
							})]
						}),
						/* @__PURE__ */ (0, I.jsx)("input", {
							ref: te,
							type: "file",
							accept: ".md,.markdown,text/markdown,text/plain",
							className: "hidden",
							onChange: async (e) => {
								let t = e.target.files?.[0];
								t && s(await t.text()), e.target.value = "";
							}
						}),
						/* @__PURE__ */ (0, I.jsxs)("button", {
							type: "button",
							onClick: () => te.current?.click(),
							className: R,
							children: [/* @__PURE__ */ (0, I.jsx)(Ie, { className: "w-3.5 h-3.5" }), "Import Markdown"]
						}),
						/* @__PURE__ */ (0, I.jsxs)("button", {
							type: "button",
							onClick: c,
							className: R,
							children: [/* @__PURE__ */ (0, I.jsx)(de, { className: "w-3.5 h-3.5" }), "Export Markdown"]
						})
					]
				}),
				l && /* @__PURE__ */ (0, I.jsxs)("section", {
					className: "bg-[#16191e] border border-[#323a46] rounded-[4px] p-4 space-y-2.5",
					children: [/* @__PURE__ */ (0, I.jsxs)("div", {
						className: "flex items-center justify-between gap-2 pb-2 border-b border-[#272c35]",
						children: [/* @__PURE__ */ (0, I.jsxs)("div", {
							className: "flex items-center gap-2 min-w-0",
							children: [/* @__PURE__ */ (0, I.jsx)(ie, { className: "w-4 h-4 text-[#34d399] shrink-0" }), /* @__PURE__ */ (0, I.jsx)("h2", {
								className: "cp-display text-[14.5px] font-semibold text-[#eceff4] truncate",
								children: l.title
							})]
						}), /* @__PURE__ */ (0, I.jsxs)("button", {
							type: "button",
							onClick: () => o(null),
							className: R,
							children: [/* @__PURE__ */ (0, I.jsx)(Le, { className: "w-3 h-3" }), "Close reader"]
						})]
					}), /* @__PURE__ */ (0, I.jsx)("pre", {
						className: "whitespace-pre-wrap font-sans text-[12.5px] leading-relaxed text-[#d3dae4] max-h-[420px] overflow-y-auto",
						children: l.text
					})]
				}),
				/* @__PURE__ */ (0, I.jsxs)("div", {
					className: "grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3",
					children: [n.map((t) => {
						let n = wn(e, t.title), r = i === t.index;
						return /* @__PURE__ */ (0, I.jsxs)("article", {
							className: `${Gn} flex flex-col justify-between gap-2.5 ${r ? "border-[#10b981]" : ""}`,
							children: [/* @__PURE__ */ (0, I.jsxs)("div", { children: [/* @__PURE__ */ (0, I.jsx)("div", {
								className: `cp-mono text-[9.5px] uppercase tracking-[0.07em] ${n ? "text-[#34d399]" : "text-[#7f8a9a]"}`,
								children: n ? "Route reference" : "Guide section"
							}), /* @__PURE__ */ (0, I.jsx)("h3", {
								className: "cp-display text-[13.5px] font-semibold text-[#eceff4] mt-1 leading-snug",
								children: t.title
							})] }), /* @__PURE__ */ (0, I.jsx)("div", { children: /* @__PURE__ */ (0, I.jsxs)("button", {
								type: "button",
								onClick: () => o(t.index),
								className: R,
								children: ["Read section ", /* @__PURE__ */ (0, I.jsx)(T, { className: "w-3 h-3" })]
							}) })]
						}, t.index);
					}), n.length === 0 && /* @__PURE__ */ (0, I.jsx)("p", {
						className: "text-[12.5px] text-[#96a0ae]",
						children: "No matching Markdown sections found."
					})]
				})
			]
		});
	}, D = null;
	switch (e.tab) {
		case "Route overview":
			D = ye();
			break;
		case "Route comparison":
			D = be();
			break;
		case "Career paths":
			D = xe();
			break;
		case "Assessments":
			D = Ce("Assessments", "Verification gates across scoped progression levels. Attach Profile, Resume, or Portfolio evidence inside the inspector.", pe.filter((e) => e.type === "assessment").sort((e, t) => e.level - t.level), "No assessments match the active route scope and completion filter.");
			break;
		case "Development":
			D = Ce("Training & development", "Structured capability-building programs linked to scoped career grades.", pe.filter((e) => e.type === "development").sort((e, t) => e.level - t.level), "No development programs match the active route scope and completion filter.");
			break;
		case "Milestones":
			D = Se();
			break;
		case "History":
			D = Ce("History & educational foundation", "Previous roles and educational foundation (L00–L02). Completing a role does not imply all permitted evidence has been gathered.", pe.filter((e) => e.type === "position" && (e.status === "done" || e.status === "foundation" || e.level <= 2)).sort((e, t) => t.level - e.level), "No historical or foundation stages in the active scope. Switch scope to All data to view L00–L02.");
			break;
		case "Business":
			D = Ce("Independent work & business ownership", "Validate paying demand, operating readiness, and financial runway before transitioning (L07–L12).", pe.filter((e) => e.type === "position" && e.level >= 7).sort((e, t) => e.level - t.level), "No independent or business stages (L07–L12) in the active scope. Switch to R03 · Business ownership or All data.");
			break;
		case "Financial":
			D = we();
			break;
		case "Knowledge":
			D = E();
			break;
		default: D = ye();
	}
	return /* @__PURE__ */ (0, I.jsx)("div", {
		className: "flex-1 min-w-0 min-h-0 overflow-y-auto px-5 py-5 bg-[#141619]",
		children: /* @__PURE__ */ (0, I.jsxs)("div", {
			className: "max-w-6xl mx-auto space-y-6",
			children: [D, me.length > 0 && /* @__PURE__ */ (0, I.jsxs)("section", {
				className: "pt-5 border-t border-[#272c35] space-y-3",
				children: [/* @__PURE__ */ (0, I.jsxs)("div", { children: [/* @__PURE__ */ (0, I.jsx)("h2", {
					className: "cp-display text-[15px] font-semibold text-[#eceff4]",
					children: "Connected planning notes"
				}), /* @__PURE__ */ (0, I.jsx)("p", {
					className: "text-[11.5px] text-[#8d98a8]",
					children: "Shared records — edits sync immediately to the Route planner canvas and matching tabs."
				})] }), /* @__PURE__ */ (0, I.jsx)("div", {
					className: "grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3",
					children: me.map(({ route: e, note: t }) => /* @__PURE__ */ (0, I.jsxs)("article", {
						className: "bg-[#1b1e23] border border-[#2b3038] rounded-[4px] p-3.5 space-y-2.5",
						style: {
							borderLeftWidth: "3px",
							borderLeftColor: Qt(e.color)
						},
						children: [
							/* @__PURE__ */ (0, I.jsxs)("div", { children: [/* @__PURE__ */ (0, I.jsxs)("div", {
								className: "cp-mono text-[9.5px] uppercase tracking-[0.06em] text-[#848e9d]",
								children: [
									e.name,
									" / ",
									t.type
								]
							}), /* @__PURE__ */ (0, I.jsx)("h3", {
								className: "cp-display text-[13.5px] font-semibold text-[#eceff4] mt-0.5",
								children: t.title
							})] }),
							/* @__PURE__ */ (0, I.jsx)("textarea", {
								rows: 3,
								disabled: e.locked,
								"aria-label": `Planning note — ${t.title}`,
								value: t.body,
								onChange: (n) => g(e.id, t.id, { body: n.target.value }),
								className: "w-full px-2.5 py-1.5 text-[11.5px] bg-[#22262c] border border-[#303642] rounded-[3px] text-[#dce2eb] focus:outline-none focus:border-[#3b82f6] disabled:opacity-50"
							}),
							t.tasks.length > 0 && /* @__PURE__ */ (0, I.jsx)("div", {
								className: "space-y-1",
								children: t.tasks.map((n, r) => /* @__PURE__ */ (0, I.jsxs)("label", {
									className: "flex items-start gap-2 text-[11.5px] text-[#cfd6e0] cursor-pointer",
									children: [/* @__PURE__ */ (0, I.jsx)("input", {
										type: "checkbox",
										disabled: e.locked,
										checked: n.done,
										onChange: (n) => {
											let i = n.target.checked, a = t.tasks.map((e, t) => t === r ? {
												...e,
												done: i
											} : e);
											g(e.id, t.id, { tasks: a });
										},
										className: "mt-0.5 accent-[#10b981]"
									}), /* @__PURE__ */ (0, I.jsx)("span", {
										className: n.done ? "line-through text-[#7c8696]" : "",
										children: n.text
									})]
								}, `${t.id}-shared-t-${r}`))
							}),
							/* @__PURE__ */ (0, I.jsxs)("button", {
								type: "button",
								onClick: () => m(e.id, t.id),
								className: R,
								children: ["Inspect note ", /* @__PURE__ */ (0, I.jsx)(T, { className: "w-3 h-3" })]
							})
						]
					}, t.id))
				})]
			})]
		})
	});
}, z = "inline-flex items-center gap-1 px-2 py-1 text-[11px] bg-[#20242a] hover:bg-[#292f37] border border-[#2f3641] rounded-[3px] text-[#d5dce6] whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-40", Jn = "inline-flex items-center gap-1 px-2 py-1 text-[11px] bg-[#162b23] border border-[#10b981] rounded-[3px] text-[#ecfdf5] whitespace-nowrap shrink-0 cursor-pointer", Yn = ({ bridgeRef: e, controllerRef: t }) => {
	let [n, r] = (0, S.useState)(() => pn()), [i, a] = (0, S.useState)(() => On()), [o, s] = (0, S.useState)(() => Nn(e.current, On())), [c, l] = (0, S.useState)(1), [u, d] = (0, S.useState)(!0), [f, p] = (0, S.useState)("select"), [m, h] = (0, S.useState)(null), [g, _] = (0, S.useState)(null), [v, y] = (0, S.useState)(""), [b, x] = (0, S.useState)(!1), [ee, te] = (0, S.useState)(!1), [C, ne] = (0, S.useState)(!1), [w, T] = (0, S.useState)("Select a block, route, or planning note to inspect."), [re, ie] = (0, S.useState)("Saved locally"), [ae, ue] = (0, S.useState)(!1), fe = (0, S.useRef)(null), [pe, me] = (0, S.useState)(""), [he, ge] = (0, S.useState)(null), [Te, Me] = (0, S.useState)(null), [Ne, Fe] = (0, S.useState)(null), [A, Be] = (0, S.useState)(null), [Ve, He] = (0, S.useState)(null), [Ue, We] = (0, S.useState)(null), Ge = (0, S.useRef)(null), Ke = (0, S.useRef)(n);
	Ke.current = n;
	let qe = (0, S.useRef)(i);
	qe.current = i;
	let Je = (0, S.useRef)(o);
	Je.current = o;
	let j = (0, S.useCallback)((t, n) => {
		We({
			kind: t,
			text: n
		}), e.current.notifyToast(t, n);
	}, [e]);
	(0, S.useEffect)(() => {
		if (!Ue) return;
		let e = window.setTimeout(() => We(null), 3200);
		return () => window.clearTimeout(e);
	}, [Ue]), (0, S.useEffect)(() => {
		let t = Dn(n, i, e.current);
		ie(t.ok ? "Saved locally" : "Storage unavailable — export JSON");
	}, [
		n,
		i,
		e
	]);
	let Ye = (0, S.useCallback)(() => {
		let t = On();
		a(t), s(Nn(e.current, t));
	}, [e]);
	(0, S.useEffect)(() => {
		let t = () => {
			s(Nn(e.current, qe.current));
		}, n = () => {
			let t = On();
			a(t), s(Nn(e.current, t));
		}, r = (e) => {
			e.key === "career_engine_career_plan_job_routes_v1" ? n() : (e.key === "career_engine_canonical_profile_v1" || e.key === "career_launch_system_db_v2" || e.key === "career_engine_interview_sessions_v1" || e.key === "career_engine_interview_analytics_v1" || e.key === "xelime-career-workspace-v2" || e.key === "career_engine_standalone_store_v1") && t();
		};
		return window.addEventListener("ce:interview-analytics-updated", t), window.addEventListener("ce:profile-synced", t), window.addEventListener("ce:career-plan-job-routes-updated", n), window.addEventListener("storage", r), () => {
			window.removeEventListener("ce:interview-analytics-updated", t), window.removeEventListener("ce:profile-synced", t), window.removeEventListener("ce:career-plan-job-routes-updated", n), window.removeEventListener("storage", r);
		};
	}, [e]), (0, S.useEffect)(() => {
		let e = (e) => {
			e.key === "Escape" && (te(!1), ne(!1), x(!1), y(""), h(null));
		};
		return window.addEventListener("keydown", e), () => window.removeEventListener("keydown", e);
	}, []);
	let M = (0, S.useCallback)((e) => {
		r((t) => {
			let n = e(t);
			return {
				...n,
				routes: n.routes.map((e) => an(n.nodes, e))
			};
		});
	}, []), Xe = (0, S.useCallback)((e) => {
		_(null), y(""), p("select"), h(null), te(!1), ne(!1), r((t) => ({
			...t,
			tab: e,
			...e === "Canvas editor" ? { locked: !1 } : {}
		})), e === "Canvas editor" && T("Canvas unlocked — drag blocks to arrange, or switch to Connect to link them.");
	}, []), Ze = (0, S.useCallback)(() => {
		ue((t) => {
			if (!t) return fe.current = e.current.getOuterPanelsCollapsed(), e.current.setOuterPanelsCollapsed({
				left: !0,
				right: !0
			}), !0;
			let n = fe.current || {
				left: !1,
				right: !1
			};
			return e.current.setOuterPanelsCollapsed(n), fe.current = null, !1;
		});
	}, [e]), Qe = (0, S.useCallback)((e) => {
		_(null), r((t) => ({
			...t,
			selected: e,
			inspector: !0
		}));
	}, []), $e = (0, S.useCallback)((e, t) => {
		r((n) => ({
			...n,
			nodes: n.nodes.map((n) => n.id === e ? {
				...n,
				...t
			} : n)
		}));
	}, []), et = (0, S.useCallback)((e) => {
		M((t) => {
			let n = t.nodes.filter((t) => t.id !== e), r = t.edges.filter((t) => t.from !== e && t.to !== e), i = t.routes.map((t) => ({
				...t,
				waypoints: t.waypoints.filter((t) => t !== e),
				notes: t.notes.map((t) => ({
					...t,
					links: t.links.filter((t) => t.to !== e)
				}))
			}));
			return {
				...t,
				nodes: n,
				edges: r,
				routes: i,
				selected: t.selected === e ? n[0]?.id || null : t.selected
			};
		}), T("Block deleted.");
	}, [M]), tt = (0, S.useCallback)((e, t, n) => {
		r((r) => ({
			...r,
			nodes: r.nodes.map((r) => r.id === e ? {
				...r,
				x: t,
				y: n
			} : r)
		}));
	}, []), nt = (0, S.useCallback)((e) => {
		h((t) => t ? (t === e ? T("Connection cancelled.") : (r((n) => n.edges.some((n) => n.from === t && n.to === e) ? n : {
			...n,
			edges: [...n.edges, {
				from: t,
				to: e,
				custom: !0
			}]
		}), T("Connection added (or already exists). Select another source block.")), null) : (T("Select the destination block to create a custom link."), e));
	}, []), rt = (0, S.useCallback)((e, t) => {
		r((n) => ({
			...n,
			edges: n.edges.filter((n) => n.from !== e || n.to !== t)
		}));
	}, []), it = (0, S.useCallback)((e) => {
		let t = `n${Date.now()}`;
		r((n) => {
			let r = n.nodes.filter((t) => t.level === e.level && t.type === e.type).length, i = e.type === "position" ? 80 : e.type === "assessment" ? 346 : 696, a = e.type === "position" ? 235 : e.type === "assessment" ? 88 : 176, o = e.type === "position" ? 40 : e.type === "assessment" ? 36 : 44, s = {
				id: t,
				type: e.type,
				level: e.level,
				title: e.title,
				sub: e.sub,
				status: "planned",
				track: "All",
				x: Math.min(St - a - 4, i + r * 12),
				y: Math.min(838 - o - 38, Dt(e.level) + 6 + r * 9),
				w: a,
				h: o,
				notes: "",
				evidence: "",
				duration: "",
				tasks: [],
				evidenceLinks: []
			};
			return {
				...n,
				nodes: [...n.nodes, s],
				locked: !1,
				selected: t,
				inspector: !0
			};
		}), _(null), x(!1), T("Block added and layout unlocked. Drag to position or use Connect to link.");
	}, []), at = (0, S.useCallback)((e, t) => {
		M((t) => ({
			...t,
			activeRoute: e,
			inspector: !0,
			routes: t.routes.map((t) => t.id === e ? {
				...t,
				visible: !0
			} : t)
		})), _({
			route: e,
			note: t
		}), y("");
	}, [M]), ot = (0, S.useCallback)(() => {
		let e = Ke.current.routes.length, t = rn(`Route ${String(e + 1).padStart(2, "0")}`, Ut[e % Ut.length], [], "");
		r((e) => ({
			...e,
			routes: [...e.routes, t],
			activeRoute: t.id,
			compareIds: [...e.compareIds, t.id],
			inspector: !0,
			tab: "Route planner"
		})), _({
			route: t.id,
			note: null
		}), y(""), T("New route created. Click Waypoints to sequence stages on the matrix.");
	}, []), st = (0, S.useCallback)((e, t) => {
		M((n) => ({
			...n,
			routes: n.routes.map((n) => n.id === e ? {
				...n,
				...t
			} : n)
		}));
	}, [M]), ct = (0, S.useCallback)((e) => {
		let t = Ke.current.routes.find((t) => t.id === e);
		if (!t) return;
		let n = {
			...JSON.parse(JSON.stringify(t)),
			id: N(),
			name: `${t.name} · Alternative`,
			locked: !1,
			visible: !0
		};
		n.notes = n.notes.map((e) => ({
			...e,
			id: N(),
			y: e.y + 35
		})), r((e) => ({
			...e,
			routes: [...e.routes, n],
			activeRoute: n.id,
			compareIds: [...e.compareIds, n.id],
			inspector: !0
		})), _({
			route: n.id,
			note: null
		}), j("info", `Branched “${n.name}”.`);
	}, [j]), lt = (0, S.useCallback)((e) => {
		r((t) => {
			let n = t.routes.filter((t) => t.id !== e), r = t.activeRoute === e ? n[0]?.id || null : t.activeRoute;
			return {
				...t,
				routes: n,
				activeRoute: r,
				compareIds: t.compareIds.filter((t) => t !== e)
			};
		}), _(null), y(""), T("Route deleted. Base matrix blocks were not modified.");
	}, []), ut = (0, S.useCallback)((e) => {
		let t = Ke.current.routes.find((t) => t.id === e);
		if (!t || t.locked) return;
		let n = Math.max(78, ...Ke.current.routes.filter((e) => e.visible).flatMap((e) => e.notes.map((e) => e.y + (e.collapsed ? 34 : e.h) + 12))), r = nn("New planning note", "", n, []);
		M((t) => ({
			...t,
			activeRoute: e,
			inspector: !0,
			notesGutterCollapsed: !1,
			routeLayers: {
				...t.routeLayers,
				notes: !0
			},
			routes: t.routes.map((t) => t.id === e ? {
				...t,
				visible: !0,
				notes: [...t.notes, r]
			} : t)
		})), _({
			route: e,
			note: r.id
		}), Me((e) => ({
			y: n,
			seq: (e?.seq || 0) + 1
		}));
	}, [M]), dt = (0, S.useCallback)((e, t, n) => {
		M((r) => ({
			...r,
			routes: r.routes.map((r) => r.id === e ? {
				...r,
				notes: r.notes.map((e) => e.id === t ? {
					...e,
					...n
				} : e)
			} : r)
		}));
	}, [M]), ft = (0, S.useCallback)((e, t) => {
		M((n) => ({
			...n,
			routes: n.routes.map((n) => n.id === e ? {
				...n,
				notes: n.notes.filter((e) => e.id !== t)
			} : n)
		})), _({
			route: e,
			note: null
		});
	}, [M]), pt = (0, S.useCallback)((e, t) => {
		M((n) => ({
			...n,
			routes: n.routes.map((n) => n.id !== e || n.locked || n.waypoints.includes(t) ? n : {
				...n,
				visible: !0,
				waypoints: [...n.waypoints, t]
			})
		}));
	}, [M]), mt = (0, S.useCallback)((e, t, n) => {
		M((r) => ({
			...r,
			routes: r.routes.map((r) => {
				if (r.id !== e || r.locked) return r;
				let i = t + n;
				if (i < 0 || i >= r.waypoints.length) return r;
				let a = [...r.waypoints];
				return [a[t], a[i]] = [a[i], a[t]], {
					...r,
					waypoints: a
				};
			})
		}));
	}, [M]), ht = (0, S.useCallback)((e, t) => {
		M((n) => ({
			...n,
			routes: n.routes.map((n) => n.id === e && !n.locked ? {
				...n,
				waypoints: n.waypoints.filter((e, n) => n !== t)
			} : n)
		}));
	}, [M]), gt = (0, S.useCallback)((e, t, n) => {
		M((r) => ({
			...r,
			routes: r.routes.map((r) => r.id !== e || r.locked ? r : {
				...r,
				visible: !0,
				notes: r.notes.map((e) => e.id !== t || e.links.some((e) => e.to === n) ? e : {
					...e,
					links: [...e.links, {
						to: n,
						type: "Reference"
					}]
				})
			})
		}));
	}, [M]), _t = (0, S.useCallback)((e, t, n, i) => {
		r((r) => ({
			...r,
			routes: r.routes.map((r) => r.id === e && !r.locked ? {
				...r,
				notes: r.notes.map((e) => e.id === t ? {
					...e,
					links: e.links.map((e, t) => t === n ? {
						...e,
						type: i
					} : e)
				} : e)
			} : r)
		}));
	}, []), vt = (0, S.useCallback)((e, t, n) => {
		M((r) => ({
			...r,
			routes: r.routes.map((r) => r.id !== e || r.locked ? r : {
				...r,
				notes: r.notes.map((e) => {
					if (e.id !== t) return e;
					let r = !!e.links[n]?.auto, i = e.links.filter((e, t) => t !== n).map((e) => r ? {
						...e,
						auto: !1
					} : e);
					return {
						...e,
						autoLink: !r && e.autoLink,
						links: i
					};
				})
			})
		}));
	}, [M]), yt = (0, S.useCallback)((e, t, n) => {
		M((r) => ({
			...r,
			routes: r.routes.map((r) => r.id === e && !r.locked ? {
				...r,
				notes: r.notes.map((e) => e.id === t ? {
					...e,
					autoLink: n,
					links: n ? e.links : e.links.map((e) => ({
						...e,
						auto: !1
					}))
				} : e)
			} : r)
		}));
	}, [M]), bt = (0, S.useCallback)((e) => {
		r((e) => e.tab === "Route planner" ? e : {
			...e,
			tab: "Route planner"
		}), p("select"), h(null), y((t) => {
			let n = t === e ? "" : e;
			return T(n === "waypoint" ? "Click matrix blocks in travel order (first = start, last = destination). Press Waypoints again to finish." : n === "note" ? "Click any matrix block to attach the selected note. Press Link note again to finish." : "Route picking finished."), n;
		});
	}, []), Ct = (0, S.useCallback)((e) => {
		let t = mn(Ke.current);
		if (t && !t.locked) {
			if (v === "waypoint") {
				if (t.waypoints.includes(e)) {
					T("Block is already a waypoint on this route. Reorder it in the inspector.");
					return;
				}
				pt(t.id, e), T("Waypoint added. Click another block or press Waypoints to finish.");
			} else if (v === "note" && g?.note) {
				let n = t.notes.find((e) => e.id === g.note);
				if (!n) return;
				if (n.links.some((t) => t.to === e)) {
					T("Note is already linked to that block.");
					return;
				}
				gt(t.id, n.id, e), T("Note linked. Click another block or press Link note to finish.");
			}
		}
	}, [
		v,
		g,
		pt,
		gt
	]), wt = (0, S.useCallback)((t, n, r, i, a) => {
		Mn(e.current, t, n, r, i) ? (a(), j("success", "Task synced to Career Engine workspace.")) : j("error", "Unable to sync task to workspace storage.");
	}, [e, j]), Tt = (0, S.useCallback)((e, t, n) => {
		a((r) => {
			let i = jn(r, e, t, n);
			return kn(i), i;
		});
		let r = Ke.current.routes.find((e) => e.id === t);
		j("info", n ? `Assigned ${e.position} to ${r?.name || "route"}.` : `Removed ${e.position} from ${r?.name || "route"}.`);
	}, [j]), Et = (0, S.useCallback)((e) => {
		let t = mn(Ke.current);
		t && !t.locked && (M((n) => ({
			...n,
			routes: n.routes.map((n) => {
				if (n.id !== t.id) return n;
				let r = n.notes.find((e) => e.type === "Qualifications" || e.type === "Checklist");
				if (r) return r.tasks.some((t) => t.text === e) ? n : {
					...n,
					notes: n.notes.map((t) => t.id === r.id ? {
						...t,
						tasks: [...t.tasks, {
							text: e,
							done: !1
						}]
					} : t)
				};
				let i = nn("Interview & qualification gaps", "Action items pulled from Interview Workspace session findings.", Math.max(84, ...n.notes.map((e) => e.y + e.h + 14)), [], [e], "Qualifications");
				return {
					...n,
					notes: [...n.notes, i]
				};
			})
		})), j("success", "Added interview signal to route note checklist."));
	}, [M, j]), Ot = (0, S.useCallback)((e) => {
		let t = e.match(/\d+/)?.[0]?.replace(/^0+/, "") || "", n = Cn(Ke.current.md), i = t ? n.find((e) => e.title.replace(/^0+/, "").startsWith(t)) : void 0;
		me(i ? "" : t), ge(i ? i.index : null), r((e) => ({
			...e,
			tab: "Knowledge"
		}));
	}, []), kt = (0, S.useCallback)((e, t) => {
		r((n) => {
			let r = n.routeScope === "active" ? mn(n) : void 0;
			if (!r) return {
				...n,
				finance: {
					...n.finance,
					[e]: t
				}
			};
			let i = r.finance || {
				savings: null,
				living: null,
				operating: null,
				revenue: null
			};
			return {
				...n,
				routes: n.routes.map((n) => n.id === r.id ? {
					...n,
					finance: {
						...i,
						[e]: t
					}
				} : n)
			};
		});
	}, []), At = (e) => {
		let t = e.currentTarget, i = e.clientX, a = n.width;
		t.setPointerCapture(e.pointerId);
		let o = (e) => {
			let t = Math.max(248, Math.min(Math.round(window.innerWidth * .45), a + i - e.clientX));
			r((e) => ({
				...e,
				width: t
			}));
		}, s = () => {
			t.removeEventListener("pointermove", o), t.removeEventListener("pointerup", s), t.removeEventListener("pointercancel", s);
		};
		t.addEventListener("pointermove", o), t.addEventListener("pointerup", s), t.addEventListener("pointercancel", s);
	}, jt = (0, S.useCallback)(async (t) => {
		let n = Ke.current, i = qe.current;
		if (t === "create-route") ot();
		else if (t === "save-plan") {
			let t = Dn(n, i, e.current);
			ie(t.ok ? "Saved locally" : "Storage unavailable — export JSON"), j(t.ok ? "success" : "error", t.ok ? "Career plan saved locally." : "Could not save to local storage.");
		} else if (t === "export-markdown") xt("Career_Routes.md", Pn(n), "text/markdown"), j("success", "Exported Career_Routes.md.");
		else if (t === "export-json") xt("Career_Progression_Plan.json", In(n, i, "internal-backup"), "application/json"), j("success", "Exported Career_Progression_Plan.json.");
		else if (t === "print-matrix") Ln(n);
		else {
			He(t);
			try {
				let a = Nn(e.current, i);
				s(a);
				let o = await zn(t, n, a, i);
				Be(o), o.targetTab && r((e) => ({
					...e,
					tab: o.targetTab || e.tab
				}));
			} catch {
				j("error", "Unable to run Career Plan action.");
			} finally {
				He(null);
			}
		}
	}, [
		e,
		ot,
		j
	]), Mt = (0, S.useCallback)(() => {
		if (!A) return;
		let t = mn(Ke.current);
		if (A.applyTasks && A.applyTasks.length > 0) {
			let n = 0;
			A.applyTasks.forEach((r, i) => {
				Mn(e.current, `${A.id}-${i}`, r, t?.name || "Career Plan", !1) && n++;
			}), j("success", `Synced ${n} milestone task${n === 1 ? "" : "s"} to workspace.`), Be(null);
		} else if (A.applyNote && t && !t.locked) {
			let e = Math.max(84, ...t.notes.map((e) => e.y + (e.collapsed ? 34 : e.h) + 14)), n = nn(A.applyNote.title, A.markdown, e, [], A.applyNote.tasks || [], A.applyNote.type);
			M((e) => ({
				...e,
				routes: e.routes.map((e) => e.id === t.id ? {
					...e,
					notes: [...e.notes, n]
				} : e)
			})), _({
				route: t.id,
				note: n.id
			}), r((e) => ({
				...e,
				inspector: !0
			})), j("success", `Saved note “${n.title}” to ${t.name}.`), Be(null);
		}
	}, [
		A,
		e,
		j,
		M
	]);
	(0, S.useEffect)(() => {
		t.current = {
			notifyTargetSettings: () => {
				s(Nn(e.current, qe.current));
			},
			runAction: (e) => {
				jt(e);
			},
			getExportSnapshot: (e) => {
				let t = Ke.current, n = qe.current, r = mn(t), i = t.nodes.find((e) => e.type === "position" && e.status === "current");
				return {
					title: r ? `Career Plan — ${r.name}` : "Career Plan",
					markdown: Fn(t, n, e),
					json: In(t, n, e),
					activeRoute: r?.name || "",
					currentStage: i?.title || "",
					employerSafe: e !== "internal-backup"
				};
			},
			openRoute: (e, t) => {
				r((n) => ({
					...n,
					...e && n.routes.some((t) => t.id === e) ? {
						activeRoute: e,
						routeScope: "active"
					} : {},
					...t && Nt.includes(t) ? { tab: t } : {}
				}));
			},
			assignJob: (e) => {
				let t = Ke.current.routes, n = e.routeId && t.some((t) => t.id === e.routeId) ? e.routeId : typeof e.seedIndex == "number" && t[e.seedIndex] ? t[e.seedIndex].id : Ke.current.activeRoute || t[0]?.id;
				if (!n) return;
				let i = t.find((e) => e.id === n), o = !0;
				a((t) => {
					let r = jn(t, e, n, e.openAfterAssign ? !0 : void 0);
					return o = Object.values(r).some((t) => (e.id ? t.jobId === e.id : t.company === e.company && t.position === e.position) && t.routeIds.includes(n)), kn(r), r;
				}), j("success", o ? `Assigned ${e.position} to ${i?.name || "route"}.` : `Removed ${e.position} from ${i?.name || "route"}.`), window.setTimeout(Ye, 0), e.openAfterAssign && r((e) => ({
					...e,
					activeRoute: n,
					routeScope: "active",
					tab: "Route overview"
				}));
			},
			refreshExternalContext: Ye,
			setActiveVisible: (t) => {
				t ? Ye() : fe.current && (e.current.setOuterPanelsCollapsed(fe.current), fe.current = null, ue(!1));
			}
		};
	}, [
		e,
		t,
		Ye,
		jt
	]);
	let Ft = (0, S.useMemo)(() => mn(n), [n]), It = (0, S.useMemo)(() => bn(n, Ft), [n, Ft]), Lt = (0, S.useMemo)(() => n.nodes.find((e) => e.type === "position" && e.status === "current"), [n.nodes]), Rt = (0, S.useMemo)(() => n.nodes.filter((e) => e.type === "position").length, [n.nodes]), zt = (0, S.useMemo)(() => {
		let e = n.nodes.filter((e) => e.type === "position").flatMap((e) => e.tasks);
		return {
			done: e.filter((e) => e.done).length,
			total: e.length
		};
	}, [n.nodes]), Bt = Jt(n.tab), Vt = n.tab === "Route planner";
	return /* @__PURE__ */ (0, I.jsxs)("div", {
		className: "cp-root flex flex-col w-full h-full min-h-0 overflow-hidden bg-[#141619] text-[#eceff4]",
		children: [
			/* @__PURE__ */ (0, I.jsxs)("header", {
				className: "flex items-center justify-between gap-3 px-3.5 h-10 shrink-0 bg-[#181b20] border-b border-[#282e37]",
				children: [/* @__PURE__ */ (0, I.jsxs)("div", {
					className: "flex items-center gap-2.5 min-w-0",
					children: [
						/* @__PURE__ */ (0, I.jsx)("span", {
							className: "cp-display text-[12px] font-bold tracking-[0.07em] uppercase text-[#eceff4] whitespace-nowrap",
							children: "Career progression"
						}),
						/* @__PURE__ */ (0, I.jsx)("span", {
							className: "text-[#3b424f]",
							children: "|"
						}),
						/* @__PURE__ */ (0, I.jsx)("span", {
							className: "text-[11.5px] text-[#34d399] truncate",
							children: Lt ? `Current focus · ${Lt.title}` : "No current stage set"
						})
					]
				}), /* @__PURE__ */ (0, I.jsxs)("div", {
					className: "flex items-center gap-1.5 shrink-0",
					children: [/* @__PURE__ */ (0, I.jsxs)("button", {
						type: "button",
						onClick: Ze,
						title: ae ? "Restore Target Settings & Action Desk" : "Expand canvas by hiding outer panels",
						className: ae ? Jn : z,
						children: [ae ? /* @__PURE__ */ (0, I.jsx)(D, { className: "w-3.5 h-3.5" }) : /* @__PURE__ */ (0, I.jsx)(we, { className: "w-3.5 h-3.5" }), "Focus"]
					}), /* @__PURE__ */ (0, I.jsxs)("button", {
						type: "button",
						onClick: () => r((e) => ({
							...e,
							inspector: !e.inspector
						})),
						className: n.inspector ? Jn : z,
						children: [n.inspector ? /* @__PURE__ */ (0, I.jsx)(O, { className: "w-3.5 h-3.5" }) : /* @__PURE__ */ (0, I.jsx)(k, { className: "w-3.5 h-3.5" }), "Details"]
					})]
				})]
			}),
			/* @__PURE__ */ (0, I.jsxs)("div", {
				className: "flex items-center gap-2 px-3.5 py-1.5 shrink-0 bg-[#15181d] border-b border-[#262b34] overflow-x-auto cp-no-scrollbar",
				children: [
					/* @__PURE__ */ (0, I.jsxs)("div", {
						className: "flex items-center gap-1.5 shrink-0",
						children: [
							/* @__PURE__ */ (0, I.jsx)("span", {
								className: "w-2.5 h-2.5 rounded-[2px] shrink-0",
								style: { backgroundColor: Qt(Ft?.color) }
							}),
							/* @__PURE__ */ (0, I.jsx)("label", {
								className: "cp-mono text-[10px] uppercase tracking-[0.06em] text-[#848e9d] whitespace-nowrap",
								children: "Route"
							}),
							/* @__PURE__ */ (0, I.jsxs)("select", {
								"aria-label": "Active career route",
								value: n.activeRoute || "",
								onChange: (e) => {
									let t = e.target.value || null;
									_(null), y(""), r((e) => ({
										...e,
										activeRoute: t,
										routeScope: e.routeScope === "all" ? "active" : e.routeScope,
										routes: e.routes.map((e) => e.id === t ? {
											...e,
											visible: !0
										} : e)
									}));
								},
								className: "px-2 py-1 text-[11.5px] bg-[#20242a] border border-[#303642] rounded-[3px] text-[#eceff4] max-w-[220px]",
								children: [/* @__PURE__ */ (0, I.jsx)("option", {
									value: "",
									children: "No route"
								}), n.routes.map((e) => /* @__PURE__ */ (0, I.jsx)("option", {
									value: e.id,
									children: e.name
								}, e.id))]
							})
						]
					}),
					/* @__PURE__ */ (0, I.jsxs)("select", {
						"aria-label": "Route data scope",
						value: n.routeScope,
						onChange: (e) => r((t) => ({
							...t,
							routeScope: e.target.value
						})),
						className: "px-2 py-1 text-[11.5px] bg-[#20242a] border border-[#303642] rounded-[3px] text-[#d5dce6] shrink-0",
						children: [
							/* @__PURE__ */ (0, I.jsx)("option", {
								value: "active",
								children: "Active route"
							}),
							/* @__PURE__ */ (0, I.jsx)("option", {
								value: "all",
								children: "All data"
							}),
							/* @__PURE__ */ (0, I.jsx)("option", {
								value: "compare",
								children: "Compare routes"
							})
						]
					}),
					/* @__PURE__ */ (0, I.jsxs)("button", {
						type: "button",
						onClick: () => Xe("Route overview"),
						className: n.tab === "Route overview" ? Jn : z,
						children: [/* @__PURE__ */ (0, I.jsx)(je, { className: "w-3 h-3" }), "Overview"]
					}),
					/* @__PURE__ */ (0, I.jsx)("div", {
						className: "relative shrink-0",
						children: /* @__PURE__ */ (0, I.jsxs)("button", {
							type: "button",
							onClick: () => {
								te((e) => !e), ne(!1);
							},
							className: ee ? Jn : z,
							children: [
								/* @__PURE__ */ (0, I.jsx)(_e, { className: "w-3 h-3" }),
								"Route filters",
								/* @__PURE__ */ (0, I.jsx)(se, { className: "w-3 h-3" })
							]
						})
					}),
					Vt && /* @__PURE__ */ (0, I.jsxs)("button", {
						type: "button",
						onClick: () => r((e) => ({
							...e,
							notesGutterCollapsed: !e.notesGutterCollapsed
						})),
						className: z,
						title: "Toggle connected planning notes gutter",
						children: [n.notesGutterCollapsed ? /* @__PURE__ */ (0, I.jsx)(Oe, { className: "w-3.5 h-3.5" }) : /* @__PURE__ */ (0, I.jsx)(De, { className: "w-3.5 h-3.5" }), "Notes gutter"]
					}),
					/* @__PURE__ */ (0, I.jsx)("span", { className: "flex-1" }),
					/* @__PURE__ */ (0, I.jsx)("span", {
						className: "cp-mono text-[11px] text-[#9aa4b2] whitespace-nowrap shrink-0",
						children: Ft ? `${It.stages} stages · ${It.done}/${It.total} criteria · ${It.total ? `${It.pct}%` : "Not measured"}` : "Create a route to get started"
					})
				]
			}),
			ee && /* @__PURE__ */ (0, I.jsx)("div", {
				className: "relative z-40",
				children: /* @__PURE__ */ (0, I.jsxs)("div", {
					className: "absolute left-3.5 top-1 w-64 bg-[#1d2128] border border-[#363e4b] rounded-[4px] p-3 space-y-2.5 text-[11.5px]",
					children: [
						/* @__PURE__ */ (0, I.jsxs)("div", {
							className: "flex items-center justify-between border-b border-[#2a303a] pb-1.5",
							children: [/* @__PURE__ */ (0, I.jsx)("span", {
								className: "cp-mono text-[10px] uppercase tracking-[0.06em] text-[#9aa4b2]",
								children: "Route filters"
							}), /* @__PURE__ */ (0, I.jsx)("button", {
								type: "button",
								onClick: () => te(!1),
								className: "text-[#848e9d] hover:text-white cursor-pointer",
								children: /* @__PURE__ */ (0, I.jsx)(Le, { className: "w-3.5 h-3.5" })
							})]
						}),
						/* @__PURE__ */ (0, I.jsxs)("label", {
							className: "flex items-center gap-2 cursor-pointer text-[#d5dce6]",
							children: [/* @__PURE__ */ (0, I.jsx)("input", {
								type: "checkbox",
								checked: n.routeFilters.dim,
								onChange: (e) => r((t) => ({
									...t,
									routeFilters: {
										...t.routeFilters,
										dim: e.target.checked
									}
								})),
								className: "accent-[#10b981]"
							}), "Dim unrelated matrix blocks"]
						}),
						/* @__PURE__ */ (0, I.jsxs)("label", {
							className: "flex items-center gap-2 cursor-pointer text-[#d5dce6]",
							children: [/* @__PURE__ */ (0, I.jsx)("input", {
								type: "checkbox",
								checked: n.routeFilters.dependencies,
								onChange: (e) => r((t) => ({
									...t,
									routeFilters: {
										...t.routeFilters,
										dependencies: e.target.checked
									}
								})),
								className: "accent-[#10b981]"
							}), "Highlight dependencies"]
						}),
						/* @__PURE__ */ (0, I.jsxs)("label", {
							className: "block space-y-1 text-[#a6afbc]",
							children: [/* @__PURE__ */ (0, I.jsx)("span", {
								className: "text-[10.5px]",
								children: "Completion"
							}), /* @__PURE__ */ (0, I.jsxs)("select", {
								value: n.routeFilters.completion,
								onChange: (e) => r((t) => ({
									...t,
									routeFilters: {
										...t.routeFilters,
										completion: e.target.value
									}
								})),
								className: "w-full px-2 py-1 text-[11.5px] bg-[#242932] border border-[#333a47] rounded-[3px] text-[#eceff4]",
								children: [
									/* @__PURE__ */ (0, I.jsx)("option", {
										value: "all",
										children: "All"
									}),
									/* @__PURE__ */ (0, I.jsx)("option", {
										value: "done",
										children: "Completed"
									}),
									/* @__PURE__ */ (0, I.jsx)("option", {
										value: "pending",
										children: "Outstanding"
									})
								]
							})]
						}),
						/* @__PURE__ */ (0, I.jsxs)("div", {
							className: "pt-2 border-t border-[#2a303a] space-y-1.5",
							children: [/* @__PURE__ */ (0, I.jsx)("div", {
								className: "cp-mono text-[9.5px] uppercase tracking-[0.06em] text-[#848e9d]",
								children: "Compare selection"
							}), n.routes.map((e) => /* @__PURE__ */ (0, I.jsxs)("label", {
								className: "flex items-center gap-2 cursor-pointer text-[#d5dce6]",
								children: [
									/* @__PURE__ */ (0, I.jsx)("input", {
										type: "checkbox",
										checked: n.compareIds.includes(e.id),
										onChange: (t) => r((n) => ({
											...n,
											compareIds: t.target.checked ? Array.from(/* @__PURE__ */ new Set([...n.compareIds, e.id])) : n.compareIds.filter((t) => t !== e.id)
										})),
										className: "accent-[#10b981]"
									}),
									/* @__PURE__ */ (0, I.jsx)("span", {
										className: "w-2 h-2 rounded-[2px] shrink-0",
										style: { backgroundColor: Qt(e.color) }
									}),
									/* @__PURE__ */ (0, I.jsx)("span", {
										className: "truncate",
										children: e.name
									})
								]
							}, e.id))]
						})
					]
				})
			}),
			/* @__PURE__ */ (0, I.jsx)("nav", {
				"aria-label": "Career Plan sections",
				className: "flex items-center gap-0.5 px-2.5 shrink-0 bg-[#181b20] border-b border-[#282e37] overflow-x-auto cp-no-scrollbar",
				children: Nt.map((e) => {
					let t = n.tab === e;
					return /* @__PURE__ */ (0, I.jsx)("button", {
						type: "button",
						onClick: () => Xe(e),
						className: `px-2.5 py-2 text-[11.5px] whitespace-nowrap shrink-0 border-b-2 transition-colors cursor-pointer ${t ? "border-[#10b981] text-[#eceff4] font-medium" : "border-transparent text-[#8f99a8] hover:text-[#dce2eb]"}`,
						children: e
					}, e);
				})
			}),
			Bt && /* @__PURE__ */ (0, I.jsxs)("div", {
				className: "flex items-center gap-1.5 px-3 py-1.5 shrink-0 bg-[#16191e] border-b border-[#262b34] overflow-x-auto cp-no-scrollbar",
				children: [
					/* @__PURE__ */ (0, I.jsxs)("button", {
						type: "button",
						onClick: () => {
							y(""), h(null), p("select"), T(n.locked ? "Select a block to inspect its requirements." : "Drag blocks to reposition them on the matrix.");
						},
						className: f === "select" && !v ? Jn : z,
						children: [/* @__PURE__ */ (0, I.jsx)(Ee, { className: "w-3 h-3" }), "Select"]
					}),
					/* @__PURE__ */ (0, I.jsxs)("button", {
						type: "button",
						onClick: () => {
							y(""), h(null), p("pan"), T("Drag empty canvas space to pan.");
						},
						className: f === "pan" ? Jn : z,
						children: [/* @__PURE__ */ (0, I.jsx)(ye, { className: "w-3 h-3" }), "Pan"]
					}),
					/* @__PURE__ */ (0, I.jsxs)("button", {
						type: "button",
						onClick: () => {
							y(""), h(null), p("connect"), T("Select a source block, then select a destination block.");
						},
						className: f === "connect" ? Jn : z,
						children: [/* @__PURE__ */ (0, I.jsx)(xe, { className: "w-3 h-3" }), "Connect"]
					}),
					/* @__PURE__ */ (0, I.jsxs)("button", {
						type: "button",
						onClick: () => {
							r((e) => ({
								...e,
								locked: !e.locked
							})), p("select"), y("");
						},
						className: n.locked ? z : Jn,
						children: [n.locked ? /* @__PURE__ */ (0, I.jsx)(Ce, { className: "w-3 h-3" }) : /* @__PURE__ */ (0, I.jsx)(Se, { className: "w-3 h-3" }), n.locked ? "Locked" : "Unlocked"]
					}),
					/* @__PURE__ */ (0, I.jsxs)("button", {
						type: "button",
						onClick: () => x(!0),
						className: "inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium bg-[#2563eb] hover:bg-[#1d4ed8] rounded-[3px] text-white whitespace-nowrap shrink-0 cursor-pointer",
						children: [/* @__PURE__ */ (0, I.jsx)(ke, { className: "w-3 h-3" }), "Add block"]
					}),
					/* @__PURE__ */ (0, I.jsx)("select", {
						"aria-label": "Filter by career path",
						value: n.filter,
						onChange: (e) => r((t) => ({
							...t,
							filter: e.target.value
						})),
						className: "px-2 py-1 text-[11px] bg-[#20242a] border border-[#2f3641] rounded-[3px] text-[#d5dce6] shrink-0",
						children: Pt.map((e) => /* @__PURE__ */ (0, I.jsx)("option", {
							value: e,
							children: e
						}, e))
					}),
					/* @__PURE__ */ (0, I.jsx)("span", { className: "h-4 w-px bg-[#2b3038] mx-0.5 shrink-0" }),
					/* @__PURE__ */ (0, I.jsx)("button", {
						type: "button",
						title: "Zoom out",
						onClick: () => {
							d(!1), l((e) => Math.max(.28, Math.round((e - .1) * 100) / 100));
						},
						className: z,
						children: /* @__PURE__ */ (0, I.jsx)(ze, { className: "w-3 h-3" })
					}),
					/* @__PURE__ */ (0, I.jsxs)("span", {
						className: "cp-mono text-[10.5px] text-[#9aa4b2] w-10 text-center shrink-0",
						children: [Math.round(c * 100), "%"]
					}),
					/* @__PURE__ */ (0, I.jsx)("button", {
						type: "button",
						title: "Zoom in",
						onClick: () => {
							d(!1), l((e) => Math.min(2.4, Math.round((e + .1) * 100) / 100));
						},
						className: z,
						children: /* @__PURE__ */ (0, I.jsx)(Re, { className: "w-3 h-3" })
					}),
					/* @__PURE__ */ (0, I.jsx)("button", {
						type: "button",
						onClick: () => d(!0),
						className: u ? Jn : z,
						children: "Fit"
					}),
					/* @__PURE__ */ (0, I.jsx)("span", { className: "flex-1" }),
					/* @__PURE__ */ (0, I.jsxs)("button", {
						type: "button",
						onClick: () => void jt("export-json"),
						className: z,
						children: [/* @__PURE__ */ (0, I.jsx)(de, { className: "w-3 h-3" }), "Export JSON"]
					}),
					/* @__PURE__ */ (0, I.jsxs)("button", {
						type: "button",
						onClick: () => Ge.current?.click(),
						className: z,
						children: [/* @__PURE__ */ (0, I.jsx)(Ie, { className: "w-3 h-3" }), "Import JSON"]
					}),
					/* @__PURE__ */ (0, I.jsxs)("button", {
						type: "button",
						onClick: () => Ln(n),
						className: z,
						children: [/* @__PURE__ */ (0, I.jsx)(Ae, { className: "w-3 h-3" }), "Print / PDF"]
					})
				]
			}),
			/* @__PURE__ */ (0, I.jsx)("input", {
				ref: Ge,
				type: "file",
				accept: "application/json,.json",
				className: "hidden",
				onChange: async (e) => {
					let t = e.target.files?.[0];
					if (e.target.value = "", t) try {
						let e = fn(JSON.parse(await t.text()), "Route overview");
						if (!e.ok) {
							j("error", `Invalid backup file: ${e.error}`);
							return;
						}
						Fe({
							filename: t.name,
							state: e.state
						});
					} catch {
						j("error", "Unable to read JSON file. Please verify the syntax.");
					}
				}
			}),
			Vt && /* @__PURE__ */ (0, I.jsxs)("div", {
				className: "flex items-center gap-1.5 px-3 py-1.5 shrink-0 bg-[#14171c] border-b border-[#262b34] overflow-x-auto cp-no-scrollbar",
				children: [
					/* @__PURE__ */ (0, I.jsxs)("button", {
						type: "button",
						onClick: ot,
						className: z,
						children: [/* @__PURE__ */ (0, I.jsx)(ke, { className: "w-3 h-3" }), "Route"]
					}),
					/* @__PURE__ */ (0, I.jsxs)("button", {
						type: "button",
						disabled: !Ft || Ft.locked,
						onClick: () => Ft && ut(Ft.id),
						className: z,
						children: [/* @__PURE__ */ (0, I.jsx)(ke, { className: "w-3 h-3" }), "Note"]
					}),
					/* @__PURE__ */ (0, I.jsxs)("button", {
						type: "button",
						disabled: !Ft,
						onClick: () => Ft && at(Ft.id, null),
						className: z,
						children: [/* @__PURE__ */ (0, I.jsx)(Pe, { className: "w-3 h-3" }), "Route details"]
					}),
					/* @__PURE__ */ (0, I.jsxs)("button", {
						type: "button",
						disabled: !Ft || Ft.locked,
						onClick: () => bt("waypoint"),
						className: v === "waypoint" ? Jn : z,
						children: [/* @__PURE__ */ (0, I.jsx)(ve, { className: "w-3 h-3" }), "Waypoints"]
					}),
					/* @__PURE__ */ (0, I.jsxs)("button", {
						type: "button",
						disabled: !g?.note || !Ft || Ft.locked,
						onClick: () => bt("note"),
						className: v === "note" ? Jn : z,
						children: [/* @__PURE__ */ (0, I.jsx)(xe, { className: "w-3 h-3" }), "Link note"]
					}),
					/* @__PURE__ */ (0, I.jsxs)("button", {
						type: "button",
						onClick: () => {
							ne((e) => !e), te(!1);
						},
						className: C ? Jn : z,
						children: [
							/* @__PURE__ */ (0, I.jsx)(be, { className: "w-3 h-3" }),
							"Layers",
							/* @__PURE__ */ (0, I.jsx)(se, { className: "w-3 h-3" })
						]
					}),
					/* @__PURE__ */ (0, I.jsxs)("button", {
						type: "button",
						onClick: () => Xe("Route comparison"),
						className: z,
						children: [/* @__PURE__ */ (0, I.jsx)(ce, { className: "w-3 h-3" }), "Compare"]
					}),
					/* @__PURE__ */ (0, I.jsxs)("button", {
						type: "button",
						onClick: () => void jt("export-markdown"),
						className: z,
						children: [/* @__PURE__ */ (0, I.jsx)(de, { className: "w-3 h-3" }), "Export routes MD"]
					})
				]
			}),
			Vt && C && /* @__PURE__ */ (0, I.jsx)("div", {
				className: "relative z-40",
				children: /* @__PURE__ */ (0, I.jsxs)("div", {
					className: "absolute left-3 top-1 w-64 bg-[#1d2128] border border-[#363e4b] rounded-[4px] p-3 space-y-2 text-[11.5px]",
					children: [
						/* @__PURE__ */ (0, I.jsxs)("div", {
							className: "flex items-center justify-between border-b border-[#2a303a] pb-1.5",
							children: [/* @__PURE__ */ (0, I.jsx)("span", {
								className: "cp-mono text-[10px] uppercase tracking-[0.06em] text-[#9aa4b2]",
								children: "Diagram layers"
							}), /* @__PURE__ */ (0, I.jsx)("button", {
								type: "button",
								onClick: () => ne(!1),
								className: "text-[#848e9d] hover:text-white cursor-pointer",
								children: /* @__PURE__ */ (0, I.jsx)(Le, { className: "w-3.5 h-3.5" })
							})]
						}),
						[
							["base", "Original connections"],
							["paths", "Route lines"],
							["notes", "Planning note panels"],
							["links", "Note connections"]
						].map(([e, t]) => /* @__PURE__ */ (0, I.jsxs)("label", {
							className: "flex items-center gap-2 cursor-pointer text-[#d5dce6]",
							children: [/* @__PURE__ */ (0, I.jsx)("input", {
								type: "checkbox",
								checked: n.routeLayers[e],
								onChange: (t) => r((n) => ({
									...n,
									routeLayers: {
										...n.routeLayers,
										[e]: t.target.checked
									}
								})),
								className: "accent-[#10b981]"
							}), t]
						}, e)),
						/* @__PURE__ */ (0, I.jsxs)("div", {
							className: "pt-2 border-t border-[#2a303a] space-y-1.5",
							children: [/* @__PURE__ */ (0, I.jsx)("div", {
								className: "cp-mono text-[9.5px] uppercase tracking-[0.06em] text-[#848e9d]",
								children: "Route overlays"
							}), n.routes.map((e) => /* @__PURE__ */ (0, I.jsxs)("label", {
								className: "flex items-center gap-2 cursor-pointer text-[#d5dce6]",
								children: [
									/* @__PURE__ */ (0, I.jsx)("input", {
										type: "checkbox",
										checked: e.visible,
										onChange: (t) => st(e.id, { visible: t.target.checked }),
										className: "accent-[#10b981]"
									}),
									/* @__PURE__ */ (0, I.jsx)("span", {
										className: "w-2 h-2 rounded-[2px] shrink-0",
										style: { backgroundColor: Qt(e.color) }
									}),
									/* @__PURE__ */ (0, I.jsx)("span", {
										className: "truncate",
										children: e.name
									})
								]
							}, e.id))]
						})
					]
				})
			}),
			Ve && /* @__PURE__ */ (0, I.jsxs)("div", {
				className: "px-4 py-2 shrink-0 bg-[#18212d] border-b border-[#2c3f59] text-[11.5px] text-[#cbd5e1]",
				children: [
					"Running Career Plan analysis (",
					Ve,
					")…"
				]
			}),
			A && !Ve && /* @__PURE__ */ (0, I.jsxs)("section", {
				className: "px-4 py-2.5 shrink-0 bg-[#171d24] border-b border-[#2f3b49] space-y-2",
				children: [/* @__PURE__ */ (0, I.jsxs)("div", {
					className: "flex flex-wrap items-center justify-between gap-2",
					children: [/* @__PURE__ */ (0, I.jsxs)("div", {
						className: "min-w-0",
						children: [/* @__PURE__ */ (0, I.jsxs)("div", {
							className: "flex items-center gap-2",
							children: [/* @__PURE__ */ (0, I.jsx)("strong", {
								className: "cp-display text-[12.5px] text-[#eceff4]",
								children: A.title
							}), /* @__PURE__ */ (0, I.jsx)("span", {
								className: "cp-mono text-[9.5px] uppercase text-[#34d399]",
								children: A.providerLabel
							})]
						}), /* @__PURE__ */ (0, I.jsx)("p", {
							className: "text-[11px] text-[#96a0ae]",
							children: A.summary
						})]
					}), /* @__PURE__ */ (0, I.jsxs)("div", {
						className: "flex items-center gap-1.5 shrink-0",
						children: [
							(A.applyTasks && A.applyTasks.length > 0 || A.applyNote && Ft && !Ft.locked) && /* @__PURE__ */ (0, I.jsxs)("button", {
								type: "button",
								onClick: Mt,
								className: "inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium bg-[#10b981] hover:bg-[#059669] rounded-[3px] text-[#0b1411] cursor-pointer",
								children: [/* @__PURE__ */ (0, I.jsx)(oe, { className: "w-3 h-3" }), A.applyTasks ? "Sync tasks" : "Save as note"]
							}),
							/* @__PURE__ */ (0, I.jsxs)("button", {
								type: "button",
								onClick: () => {
									navigator.clipboard.writeText(A.markdown), j("success", "Draft copied to clipboard.");
								},
								className: z,
								children: [/* @__PURE__ */ (0, I.jsx)(le, { className: "w-3 h-3" }), "Copy"]
							}),
							/* @__PURE__ */ (0, I.jsxs)("button", {
								type: "button",
								onClick: () => e.current.sendToAiChat(A.title, A.markdown),
								className: z,
								children: [/* @__PURE__ */ (0, I.jsx)(E, { className: "w-3 h-3" }), "AI Chat"]
							}),
							/* @__PURE__ */ (0, I.jsx)("button", {
								type: "button",
								onClick: () => Be(null),
								"aria-label": "Dismiss draft",
								className: z,
								children: /* @__PURE__ */ (0, I.jsx)(Le, { className: "w-3 h-3" })
							})
						]
					})]
				}), /* @__PURE__ */ (0, I.jsx)("pre", {
					className: "whitespace-pre-wrap font-sans text-[11.5px] leading-relaxed text-[#d3dae4] bg-[#13171c] border border-[#272e38] rounded-[3px] p-2.5 max-h-44 overflow-y-auto",
					children: A.markdown
				})]
			}),
			/* @__PURE__ */ (0, I.jsxs)("div", {
				className: "flex flex-1 min-h-0 min-w-0 overflow-hidden relative",
				children: [
					Bt ? /* @__PURE__ */ (0, I.jsx)(Wn, {
						state: n,
						scale: c,
						fitMode: u,
						tool: f,
						linkFrom: m,
						routeMode: v,
						routeInspect: g,
						isRoutePlanner: Vt,
						addModalOpen: b,
						scrollToNoteY: Te,
						onScaleComputed: l,
						onSelectNode: Qe,
						onLinkNode: nt,
						onRoutePickNode: Ct,
						onMoveNode: tt,
						onSelectRouteNote: (e, t) => at(e, t),
						onToggleNoteCollapse: (e, t) => {
							let r = n.routes.find((t) => t.id === e)?.notes.find((e) => e.id === t);
							r && dt(e, t, { collapsed: !r.collapsed });
						},
						onToggleNoteTask: (e, t, r, i) => {
							let a = n.routes.find((t) => t.id === e)?.notes.find((e) => e.id === t);
							a && dt(e, t, { tasks: a.tasks.map((e, t) => t === r ? {
								...e,
								done: i
							} : e) });
						},
						onStartLinkFromNote: (e, t) => {
							at(e, t), bt("note");
						},
						onMoveOrResizeNote: dt,
						onCloseAddModal: () => x(!1),
						onAddNode: it
					}) : /* @__PURE__ */ (0, I.jsx)(qn, {
						state: n,
						context: o,
						jobMap: i,
						knowledgeQuery: pe,
						selectedMdIndex: he,
						onKnowledgeQueryChange: me,
						onSelectMdIndex: ge,
						onImportMarkdown: (e) => {
							r((t) => ({
								...t,
								md: e
							})), ge(null), j("success", "Updated knowledge base Markdown.");
						},
						onExportMarkdown: () => xt("2026 Job Problem.md", n.md, "text/markdown"),
						onSetTab: Xe,
						onSelectNode: Qe,
						onToggleNodeTask: (e, t, r) => {
							let i = F(n.nodes, e);
							i && $e(e, { tasks: i.tasks.map((e, n) => n === t ? {
								...e,
								done: r
							} : e) });
						},
						onSyncTask: wt,
						onOpenRouteInPlanner: (e) => {
							Xe("Route planner"), at(e, null);
						},
						onInspectRouteNote: (e, t) => at(e, t),
						onAddNoteToRoute: ut,
						onUpdateNote: dt,
						onUpdateComparison: (e, t, n) => {
							r((r) => ({
								...r,
								routes: r.routes.map((r) => r.id === e && !r.locked ? {
									...r,
									comparison: {
										...r.comparison,
										[t]: n
									}
								} : r)
							}));
						},
						onUpdateFinance: kt,
						onAssignJobToRoute: Tt,
						onAddGapToRouteNote: Et,
						onOpenShellTab: (t) => e.current.openTab(t),
						onOpenInterviewForJob: (t) => {
							e.current.openInterviewForJob ? e.current.openInterviewForJob(t) : window.dispatchEvent(new CustomEvent("ce:open-interview-workspace", { detail: t }));
						}
					}),
					n.inspector && /* @__PURE__ */ (0, I.jsx)(Un, {
						state: n,
						routeInspect: g,
						routeMode: v,
						evidenceOptions: o.evidenceOptions,
						width: n.width,
						onClose: () => r((e) => ({
							...e,
							inspector: !1
						})),
						onResizeStart: At,
						onUpdateNode: $e,
						onDeleteNode: et,
						onSelectNode: Qe,
						onRemoveEdge: rt,
						onOpenKnowledgeForSource: Ot,
						onSyncTask: wt,
						onSelectRoute: at,
						onUpdateRoute: st,
						onDeleteRoute: lt,
						onDuplicateRoute: ct,
						onAddNote: ut,
						onUpdateNote: dt,
						onDeleteNote: ft,
						onAddWaypoint: pt,
						onMoveWaypoint: mt,
						onRemoveWaypoint: ht,
						onAddNoteLink: gt,
						onUpdateNoteLinkType: _t,
						onRemoveNoteLink: vt,
						onToggleNoteAutoLink: yt,
						onToggleRouteMode: bt
					}),
					Ne && /* @__PURE__ */ (0, I.jsx)("div", {
						className: "fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4",
						onClick: () => Fe(null),
						children: /* @__PURE__ */ (0, I.jsxs)("div", {
							onClick: (e) => e.stopPropagation(),
							className: "w-full max-w-md bg-[#1b1e23] border border-[#363e4b] rounded-[4px] p-4 space-y-3",
							children: [
								/* @__PURE__ */ (0, I.jsx)("h3", {
									className: "cp-display text-[14px] font-semibold text-[#eceff4]",
									children: "Import career plan backup?"
								}),
								/* @__PURE__ */ (0, I.jsxs)("p", {
									className: "text-[12px] text-[#a6afbc] leading-relaxed",
									children: [
										"Replace your local Career Plan with ",
										/* @__PURE__ */ (0, I.jsx)("strong", {
											className: "text-[#eceff4]",
											children: Ne.filename
										}),
										"? Validated",
										" ",
										/* @__PURE__ */ (0, I.jsxs)("span", {
											className: "cp-mono text-[#34d399]",
											children: [
												Ne.state.nodes.length,
												" blocks · ",
												Ne.state.edges.length,
												" ",
												"links · ",
												Ne.state.routes.length,
												" routes"
											]
										}),
										". Other Career Engine workspaces will not be modified."
									]
								}),
								/* @__PURE__ */ (0, I.jsxs)("div", {
									className: "flex items-center justify-end gap-2 pt-2 border-t border-[#2a303a]",
									children: [/* @__PURE__ */ (0, I.jsx)("button", {
										type: "button",
										onClick: () => Fe(null),
										className: z,
										children: "Cancel"
									}), /* @__PURE__ */ (0, I.jsx)("button", {
										type: "button",
										onClick: () => {
											r(Ne.state), _(null), y(""), Fe(null), d(!0), j("success", "Imported career plan backup.");
										},
										className: "px-3 py-1.5 text-[11.5px] font-medium bg-[#2563eb] hover:bg-[#1d4ed8] rounded-[3px] text-white cursor-pointer",
										children: "Replace local plan"
									})]
								})
							]
						})
					}),
					Ue && /* @__PURE__ */ (0, I.jsx)("div", {
						role: "status",
						className: `absolute bottom-3 left-3.5 z-50 px-3 py-1.5 rounded-[3px] border text-[11.5px] ${Ue.kind === "error" ? "bg-[#2f1b1e] border-[#8c3d44] text-rose-100" : Ue.kind === "success" ? "bg-[#162922] border-[#2c6650] text-[#dcfce7]" : "bg-[#1e242d] border-[#384354] text-[#e2e8f0]"}`,
						children: Ue.text
					})
				]
			}),
			/* @__PURE__ */ (0, I.jsxs)("footer", {
				className: "flex items-center justify-between gap-3 px-3.5 h-7 shrink-0 bg-[#15181c] border-t border-[#262b34] text-[10.5px] text-[#848e9d]",
				children: [/* @__PURE__ */ (0, I.jsx)("span", {
					className: "truncate",
					children: w
				}), /* @__PURE__ */ (0, I.jsxs)("div", {
					className: "flex items-center gap-3 cp-mono shrink-0",
					children: [/* @__PURE__ */ (0, I.jsxs)("span", { children: [
						Rt,
						" positions · ",
						zt.done,
						"/",
						zt.total,
						" milestones"
					] }), /* @__PURE__ */ (0, I.jsx)("span", {
						className: "text-[#34d399]",
						children: re
					})]
				})]
			})
		]
	});
}, Xn = "/*! tailwindcss v4.3.5 | MIT License | https://tailwindcss.com */\n@layer properties{@supports (((-webkit-hyphens:none)) and (not (margin-trim:block))) or ((-moz-orient:inline) and (not (color:rgb(from red r g b)))){*,:before,:after,::backdrop{--tw-translate-x:0;--tw-translate-y:0;--tw-translate-z:0;--tw-scale-x:1;--tw-scale-y:1;--tw-scale-z:1;--tw-rotate-x:initial;--tw-rotate-y:initial;--tw-rotate-z:initial;--tw-skew-x:initial;--tw-skew-y:initial;--tw-space-y-reverse:0;--tw-divide-y-reverse:0;--tw-border-style:solid;--tw-gradient-position:initial;--tw-gradient-from:#0000;--tw-gradient-via:#0000;--tw-gradient-to:#0000;--tw-gradient-stops:initial;--tw-gradient-via-stops:initial;--tw-gradient-from-position:0%;--tw-gradient-via-position:50%;--tw-gradient-to-position:100%;--tw-leading:initial;--tw-font-weight:initial;--tw-tracking:initial;--tw-ordinal:initial;--tw-slashed-zero:initial;--tw-numeric-figure:initial;--tw-numeric-spacing:initial;--tw-numeric-fraction:initial;--tw-shadow:0 0 #0000;--tw-shadow-color:initial;--tw-shadow-alpha:100%;--tw-inset-shadow:0 0 #0000;--tw-inset-shadow-color:initial;--tw-inset-shadow-alpha:100%;--tw-ring-color:initial;--tw-ring-shadow:0 0 #0000;--tw-inset-ring-color:initial;--tw-inset-ring-shadow:0 0 #0000;--tw-ring-inset:initial;--tw-ring-offset-width:0px;--tw-ring-offset-color:#fff;--tw-ring-offset-shadow:0 0 #0000;--tw-outline-style:solid;--tw-blur:initial;--tw-brightness:initial;--tw-contrast:initial;--tw-grayscale:initial;--tw-hue-rotate:initial;--tw-invert:initial;--tw-opacity:initial;--tw-saturate:initial;--tw-sepia:initial;--tw-drop-shadow:initial;--tw-drop-shadow-color:initial;--tw-drop-shadow-alpha:100%;--tw-drop-shadow-size:initial;--tw-backdrop-blur:initial;--tw-backdrop-brightness:initial;--tw-backdrop-contrast:initial;--tw-backdrop-grayscale:initial;--tw-backdrop-hue-rotate:initial;--tw-backdrop-invert:initial;--tw-backdrop-opacity:initial;--tw-backdrop-saturate:initial;--tw-backdrop-sepia:initial;--tw-duration:initial;--tw-content:\"\";--tw-divide-x-reverse:0}}}@layer theme{:root,:host{--font-sans:-apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, \"Helvetica Neue\", \"Noto Sans\", Arial, sans-serif, \"Apple Color Emoji\", \"Segoe UI Emoji\", \"Segoe UI Symbol\", \"Noto Color Emoji\";--font-serif:ui-serif, Georgia, Cambria, \"Times New Roman\", Times, serif;--font-mono:ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, \"Liberation Mono\", \"Courier New\", monospace;--color-red-300:oklch(80.8% .114 19.571);--color-red-500:oklch(63.7% .237 25.331);--color-orange-200:oklch(90.1% .076 70.697);--color-orange-300:oklch(83.7% .128 66.29);--color-orange-400:oklch(75% .183 55.934);--color-amber-50:oklch(98.7% .022 95.277);--color-amber-100:oklch(96.2% .059 95.617);--color-amber-200:oklch(92.4% .12 95.746);--color-amber-300:oklch(87.9% .169 91.605);--color-amber-400:oklch(82.8% .189 84.429);--color-amber-500:oklch(76.9% .188 70.08);--color-amber-600:oklch(66.6% .179 58.318);--color-amber-700:oklch(55.5% .163 48.998);--color-amber-800:oklch(47.3% .137 46.201);--color-amber-900:oklch(41.4% .112 45.904);--color-amber-950:oklch(27.9% .077 45.635);--color-emerald-50:oklch(97.9% .021 166.113);--color-emerald-100:oklch(95% .052 163.051);--color-emerald-200:oklch(90.5% .093 164.15);--color-emerald-300:oklch(84.5% .143 164.978);--color-emerald-400:oklch(76.5% .177 163.223);--color-emerald-500:oklch(69.6% .17 162.48);--color-emerald-600:oklch(59.6% .145 163.225);--color-emerald-700:oklch(50.8% .118 165.612);--color-emerald-800:oklch(43.2% .095 166.913);--color-emerald-900:oklch(37.8% .077 168.94);--color-emerald-950:oklch(26.2% .051 172.552);--color-cyan-300:oklch(86.5% .127 207.078);--color-cyan-400:oklch(78.9% .154 211.53);--color-cyan-500:oklch(71.5% .143 215.221);--color-sky-100:oklch(95.1% .026 236.824);--color-sky-200:oklch(90.1% .058 230.902);--color-sky-300:oklch(82.8% .111 230.318);--color-sky-400:oklch(74.6% .16 232.661);--color-blue-700:oklch(48.8% .243 264.376);--color-violet-300:oklch(81.1% .111 293.571);--color-violet-400:oklch(70.2% .183 293.541);--color-violet-500:oklch(60.6% .25 292.717);--color-purple-50:oklch(97.7% .014 308.299);--color-purple-100:oklch(94.6% .033 307.174);--color-purple-200:oklch(90.2% .063 306.703);--color-purple-300:oklch(82.7% .119 306.383);--color-purple-400:oklch(71.4% .203 305.504);--color-purple-600:oklch(55.8% .288 302.321);--color-purple-700:oklch(49.6% .265 301.924);--color-purple-900:oklch(38.1% .176 304.987);--color-rose-50:oklch(96.9% .015 12.422);--color-rose-100:oklch(94.1% .03 12.58);--color-rose-200:oklch(89.2% .058 10.001);--color-rose-300:oklch(81% .117 11.638);--color-rose-400:oklch(71.2% .194 13.428);--color-rose-500:oklch(64.5% .246 16.439);--color-rose-600:oklch(58.6% .253 17.585);--color-rose-700:oklch(51.4% .222 16.935);--color-rose-800:oklch(45.5% .188 13.697);--color-rose-900:oklch(41% .159 10.272);--color-rose-950:oklch(27.1% .105 12.094);--color-slate-50:oklch(98.4% .003 247.858);--color-slate-100:oklch(96.8% .007 247.896);--color-slate-200:oklch(92.9% .013 255.508);--color-slate-300:oklch(86.9% .022 252.894);--color-slate-400:oklch(70.4% .04 256.788);--color-slate-500:oklch(55.4% .046 257.417);--color-slate-600:oklch(44.6% .043 257.281);--color-slate-700:oklch(37.2% .044 257.287);--color-slate-800:oklch(27.9% .041 260.031);--color-slate-900:oklch(20.8% .042 265.755);--color-slate-950:oklch(12.9% .042 264.695);--color-gray-100:oklch(96.7% .003 264.542);--color-gray-200:oklch(92.8% .006 264.531);--color-gray-300:oklch(87.2% .01 258.338);--color-gray-400:oklch(70.7% .022 261.325);--color-gray-500:oklch(55.1% .027 264.364);--color-zinc-400:oklch(70.5% .015 286.067);--color-stone-400:oklch(70.9% .01 56.259);--color-black:#000;--color-white:#fff;--spacing:.25rem;--container-sm:24rem;--container-md:28rem;--container-lg:32rem;--container-xl:36rem;--container-2xl:42rem;--container-3xl:48rem;--container-4xl:56rem;--container-6xl:72rem;--container-7xl:80rem;--text-xs:.75rem;--text-xs--line-height:calc(1 / .75);--text-sm:.875rem;--text-sm--line-height:calc(1.25 / .875);--text-base:1rem;--text-base--line-height:calc(1.5 / 1);--text-lg:1.125rem;--text-lg--line-height:calc(1.75 / 1.125);--text-xl:1.25rem;--text-xl--line-height:calc(1.75 / 1.25);--text-2xl:1.5rem;--text-2xl--line-height:calc(2 / 1.5);--text-3xl:1.875rem;--text-3xl--line-height:calc(2.25 / 1.875);--text-4xl:2.25rem;--text-4xl--line-height:calc(2.5 / 2.25);--font-weight-normal:400;--font-weight-medium:500;--font-weight-semibold:600;--font-weight-bold:700;--tracking-tight:-.025em;--tracking-wide:.025em;--tracking-wider:.05em;--leading-tight:1.25;--leading-snug:1.375;--leading-relaxed:1.625;--radius-md:.375rem;--radius-lg:.5rem;--radius-xl:.75rem;--radius-2xl:1rem;--animate-spin:spin 1s linear infinite;--blur-xs:4px;--blur-sm:8px;--blur-md:12px;--default-transition-duration:.15s;--default-transition-timing-function:cubic-bezier(.4, 0, .2, 1);--default-font-family:var(--font-sans);--default-mono-font-family:var(--font-mono)}}@layer base{*,:after,:before,::backdrop{box-sizing:border-box;border:0 solid;margin:0;padding:0}::file-selector-button{box-sizing:border-box;border:0 solid;margin:0;padding:0}html,:host{-webkit-text-size-adjust:100%;tab-size:4;line-height:1.5;font-family:var(--default-font-family,-apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, \"Helvetica Neue\", \"Noto Sans\", Arial, sans-serif, \"Apple Color Emoji\", \"Segoe UI Emoji\", \"Segoe UI Symbol\", \"Noto Color Emoji\");font-feature-settings:var(--default-font-feature-settings,normal);font-variation-settings:var(--default-font-variation-settings,normal);-webkit-tap-highlight-color:transparent}hr{height:0;color:inherit;border-top-width:1px}abbr:where([title]){-webkit-text-decoration:underline dotted;text-decoration:underline dotted}h1,h2,h3,h4,h5,h6{font-size:inherit;font-weight:inherit}a{color:inherit;-webkit-text-decoration:inherit;-webkit-text-decoration:inherit;-webkit-text-decoration:inherit;-webkit-text-decoration:inherit;text-decoration:inherit}b,strong{font-weight:bolder}code,kbd,samp,pre{font-family:var(--default-mono-font-family,ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, \"Liberation Mono\", \"Courier New\", monospace);font-feature-settings:var(--default-mono-font-feature-settings,normal);font-variation-settings:var(--default-mono-font-variation-settings,normal);font-size:1em}small{font-size:80%}sub,sup{vertical-align:baseline;font-size:75%;line-height:0;position:relative}sub{bottom:-.25em}sup{top:-.5em}table{text-indent:0;border-color:inherit;border-collapse:collapse}:-moz-focusring:where(:not(iframe)){outline:auto}progress{vertical-align:baseline}summary{display:list-item}ol,ul,menu{list-style:none}img,svg,video,canvas,audio,iframe,embed,object{vertical-align:middle;display:block}img,video{max-width:100%;height:auto}button,input,select,optgroup,textarea{font:inherit;font-feature-settings:inherit;font-variation-settings:inherit;letter-spacing:inherit;color:inherit;opacity:1;background-color:#0000;border-radius:0}::file-selector-button{font:inherit;font-feature-settings:inherit;font-variation-settings:inherit;letter-spacing:inherit;color:inherit;opacity:1;background-color:#0000;border-radius:0}:where(select:is([multiple],[size])) optgroup{font-weight:bolder}:where(select:is([multiple],[size])) optgroup option{padding-inline-start:20px}::file-selector-button{margin-inline-end:4px}::placeholder{opacity:1}@supports (not ((-webkit-appearance:-apple-pay-button))) or (contain-intrinsic-size:1px){::placeholder{color:currentColor}@supports (color:color-mix(in lab, red, red)){::placeholder{color:color-mix(in oklab, currentcolor 50%, transparent)}}}textarea{resize:vertical}::-webkit-search-decoration{-webkit-appearance:none}::-webkit-date-and-time-value{min-height:1lh;text-align:inherit}::-webkit-datetime-edit{display:inline-flex}::-webkit-datetime-edit-fields-wrapper{padding:0}::-webkit-datetime-edit{padding-block:0}::-webkit-datetime-edit-year-field{padding-block:0}::-webkit-datetime-edit-month-field{padding-block:0}::-webkit-datetime-edit-day-field{padding-block:0}::-webkit-datetime-edit-hour-field{padding-block:0}::-webkit-datetime-edit-minute-field{padding-block:0}::-webkit-datetime-edit-second-field{padding-block:0}::-webkit-datetime-edit-millisecond-field{padding-block:0}::-webkit-datetime-edit-meridiem-field{padding-block:0}::-webkit-calendar-picker-indicator{line-height:1}:-moz-ui-invalid{box-shadow:none}button,input:where([type=button],[type=reset],[type=submit]){appearance:button}::file-selector-button{appearance:button}::-webkit-inner-spin-button{height:auto}::-webkit-outer-spin-button{height:auto}[hidden]:where(:not([hidden=until-found])){display:none!important}}@layer components;@layer utilities{.pointer-events-auto{pointer-events:auto}.pointer-events-none{pointer-events:none}.invisible{visibility:hidden}.visible{visibility:visible}.sr-only{clip-path:inset(50%);white-space:nowrap;border-width:0;width:1px;height:1px;margin:-1px;padding:0;position:absolute;overflow:hidden}.absolute{position:absolute}.fixed{position:fixed}.relative{position:relative}.static{position:static}.sticky{position:sticky}.inset-0{inset:0}.top-0{top:0}.top-1{top:var(--spacing)}.top-1\\/2{top:50%}.top-2\\.5{top:calc(var(--spacing) * 2.5)}.top-3\\.5{top:calc(var(--spacing) * 3.5)}.top-7{top:calc(var(--spacing) * 7)}.top-8{top:calc(var(--spacing) * 8)}.top-9{top:calc(var(--spacing) * 9)}.top-12{top:calc(var(--spacing) * 12)}.-right-1\\.5{right:calc(var(--spacing) * -1.5)}.right-0{right:0}.right-2{right:calc(var(--spacing) * 2)}.right-2\\.5{right:calc(var(--spacing) * 2.5)}.right-3{right:calc(var(--spacing) * 3)}.right-3\\.5{right:calc(var(--spacing) * 3.5)}.right-4{right:calc(var(--spacing) * 4)}.-bottom-1{bottom:calc(var(--spacing) * -1)}.-bottom-1\\.5{bottom:calc(var(--spacing) * -1.5)}.bottom-0{bottom:0}.bottom-2{bottom:calc(var(--spacing) * 2)}.bottom-3{bottom:calc(var(--spacing) * 3)}.bottom-4{bottom:calc(var(--spacing) * 4)}.-left-1{left:calc(var(--spacing) * -1)}.-left-\\[9999px\\]{left:-9999px}.left-0{left:0}.left-1{left:var(--spacing)}.left-1\\/2{left:50%}.left-2\\.5{left:calc(var(--spacing) * 2.5)}.left-3{left:calc(var(--spacing) * 3)}.left-3\\.5{left:calc(var(--spacing) * 3.5)}.z-0{z-index:0}.z-10{z-index:10}.z-20{z-index:20}.z-30{z-index:30}.z-40{z-index:40}.z-50{z-index:50}.z-\\[60\\]{z-index:60}.z-\\[9990\\]{z-index:9990}.z-\\[9997\\]{z-index:9997}.z-\\[9998\\]{z-index:9998}.z-\\[9999\\]{z-index:9999}.z-\\[10000\\]{z-index:10000}.col-span-2{grid-column:span 2/span 2}.col-span-3{grid-column:span 3/span 3}.col-span-6{grid-column:span 6/span 6}.container{width:100%}@media (width>=40rem){.container{max-width:40rem}}@media (width>=48rem){.container{max-width:48rem}}@media (width>=64rem){.container{max-width:64rem}}@media (width>=80rem){.container{max-width:80rem}}@media (width>=96rem){.container{max-width:96rem}}.-mx-1\\.5{margin-inline:calc(var(--spacing) * -1.5)}.-mx-2{margin-inline:calc(var(--spacing) * -2)}.-mx-2\\.5{margin-inline:calc(var(--spacing) * -2.5)}.mx-0\\.5{margin-inline:calc(var(--spacing) * .5)}.mx-1\\.5{margin-inline:calc(var(--spacing) * 1.5)}.mx-2{margin-inline:calc(var(--spacing) * 2)}.mx-auto{margin-inline:auto}.my-0\\.5{margin-block:calc(var(--spacing) * .5)}.my-1{margin-block:var(--spacing)}.my-12{margin-block:calc(var(--spacing) * 12)}.my-auto{margin-block:auto}.-mt-0\\.5{margin-top:calc(var(--spacing) * -.5)}.-mt-10{margin-top:calc(var(--spacing) * -10)}.mt-0\\.5{margin-top:calc(var(--spacing) * .5)}.mt-1{margin-top:var(--spacing)}.mt-1\\.5{margin-top:calc(var(--spacing) * 1.5)}.mt-2{margin-top:calc(var(--spacing) * 2)}.mt-2\\.5{margin-top:calc(var(--spacing) * 2.5)}.mt-3{margin-top:calc(var(--spacing) * 3)}.mt-4{margin-top:calc(var(--spacing) * 4)}.mt-5{margin-top:calc(var(--spacing) * 5)}.mt-8{margin-top:calc(var(--spacing) * 8)}.mt-auto{margin-top:auto}.mr-1{margin-right:var(--spacing)}.mr-1\\.5{margin-right:calc(var(--spacing) * 1.5)}.mr-2{margin-right:calc(var(--spacing) * 2)}.-mb-px{margin-bottom:-1px}.mb-0\\.5{margin-bottom:calc(var(--spacing) * .5)}.mb-1{margin-bottom:var(--spacing)}.mb-1\\.5{margin-bottom:calc(var(--spacing) * 1.5)}.mb-2{margin-bottom:calc(var(--spacing) * 2)}.mb-2\\.5{margin-bottom:calc(var(--spacing) * 2.5)}.mb-3{margin-bottom:calc(var(--spacing) * 3)}.mb-3\\.5{margin-bottom:calc(var(--spacing) * 3.5)}.mb-4{margin-bottom:calc(var(--spacing) * 4)}.mb-6{margin-bottom:calc(var(--spacing) * 6)}.ml-0\\.5{margin-left:calc(var(--spacing) * .5)}.ml-1{margin-left:var(--spacing)}.ml-1\\.5{margin-left:calc(var(--spacing) * 1.5)}.ml-2{margin-left:calc(var(--spacing) * 2)}.ml-3{margin-left:calc(var(--spacing) * 3)}.ml-auto{margin-left:auto}.box-border{box-sizing:border-box}.line-clamp-2{-webkit-line-clamp:2;-webkit-box-orient:vertical;display:-webkit-box;overflow:hidden}.line-clamp-3{-webkit-line-clamp:3;-webkit-box-orient:vertical;display:-webkit-box;overflow:hidden}.block{display:block}.contents{display:contents}.flex{display:flex}.grid{display:grid}.hidden{display:none}.inline{display:inline}.inline-block{display:inline-block}.inline-flex{display:inline-flex}.table{display:table}.h-0\\.5{height:calc(var(--spacing) * .5)}.h-1{height:var(--spacing)}.h-1\\.5{height:calc(var(--spacing) * 1.5)}.h-2{height:calc(var(--spacing) * 2)}.h-2\\.5{height:calc(var(--spacing) * 2.5)}.h-3{height:calc(var(--spacing) * 3)}.h-3\\.5{height:calc(var(--spacing) * 3.5)}.h-4{height:calc(var(--spacing) * 4)}.h-5{height:calc(var(--spacing) * 5)}.h-6{height:calc(var(--spacing) * 6)}.h-7{height:calc(var(--spacing) * 7)}.h-8{height:calc(var(--spacing) * 8)}.h-9{height:calc(var(--spacing) * 9)}.h-10{height:calc(var(--spacing) * 10)}.h-11{height:calc(var(--spacing) * 11)}.h-13{height:calc(var(--spacing) * 13)}.h-14{height:calc(var(--spacing) * 14)}.h-72{height:calc(var(--spacing) * 72)}.h-\\[3px\\]{height:3px}.h-\\[4px\\]{height:4px}.h-\\[28px\\]{height:28px}.h-\\[33px\\]{height:33px}.h-\\[42px\\]{height:42px}.h-\\[82vh\\]{height:82vh}.h-\\[88px\\]{height:88px}.h-\\[116px\\]{height:116px}.h-\\[126px\\]{height:126px}.h-\\[156px\\]{height:156px}.h-full{height:100%}.h-px{height:1px}.h-screen{height:100vh}.max-h-7{max-height:calc(var(--spacing) * 7)}.max-h-28{max-height:calc(var(--spacing) * 28)}.max-h-32{max-height:calc(var(--spacing) * 32)}.max-h-36{max-height:calc(var(--spacing) * 36)}.max-h-40{max-height:calc(var(--spacing) * 40)}.max-h-44{max-height:calc(var(--spacing) * 44)}.max-h-48{max-height:calc(var(--spacing) * 48)}.max-h-52{max-height:calc(var(--spacing) * 52)}.max-h-56{max-height:calc(var(--spacing) * 56)}.max-h-60{max-height:calc(var(--spacing) * 60)}.max-h-64{max-height:calc(var(--spacing) * 64)}.max-h-72{max-height:calc(var(--spacing) * 72)}.max-h-\\[75vh\\]{max-height:75vh}.max-h-\\[82\\%\\]{max-height:82%}.max-h-\\[85vh\\]{max-height:85vh}.max-h-\\[86vh\\]{max-height:86vh}.max-h-\\[88vh\\]{max-height:88vh}.max-h-\\[90vh\\]{max-height:90vh}.max-h-\\[220px\\]{max-height:220px}.max-h-\\[260px\\]{max-height:260px}.max-h-\\[300px\\]{max-height:300px}.max-h-\\[360px\\]{max-height:360px}.max-h-\\[420px\\]{max-height:420px}.max-h-\\[480px\\]{max-height:480px}.max-h-\\[520px\\]{max-height:520px}.max-h-\\[540px\\]{max-height:540px}.max-h-\\[600px\\]{max-height:600px}.max-h-\\[620px\\]{max-height:620px}.max-h-\\[820px\\]{max-height:820px}.max-h-full{max-height:100%}.min-h-0{min-height:0}.min-h-\\[76px\\]{min-height:76px}.min-h-\\[78px\\]{min-height:78px}.min-h-\\[88px\\]{min-height:88px}.min-h-\\[100px\\]{min-height:100px}.min-h-\\[110px\\]{min-height:110px}.min-h-\\[120px\\]{min-height:120px}.min-h-\\[130px\\]{min-height:130px}.min-h-\\[140px\\]{min-height:140px}.min-h-\\[150px\\]{min-height:150px}.min-h-\\[156px\\]{min-height:156px}.min-h-\\[160px\\]{min-height:160px}.min-h-\\[190px\\]{min-height:190px}.min-h-\\[200px\\]{min-height:200px}.min-h-\\[260px\\]{min-height:260px}.min-h-\\[420px\\]{min-height:420px}.min-h-\\[440px\\]{min-height:440px}.min-h-\\[520px\\]{min-height:520px}.min-h-\\[calc\\(100vh-56px\\)\\]{min-height:calc(100vh - 56px)}.min-h-full{min-height:100%}.min-h-screen{min-height:100vh}.w-1{width:var(--spacing)}.w-1\\.5{width:calc(var(--spacing) * 1.5)}.w-2{width:calc(var(--spacing) * 2)}.w-2\\.5{width:calc(var(--spacing) * 2.5)}.w-3{width:calc(var(--spacing) * 3)}.w-3\\.5{width:calc(var(--spacing) * 3.5)}.w-4{width:calc(var(--spacing) * 4)}.w-5{width:calc(var(--spacing) * 5)}.w-6{width:calc(var(--spacing) * 6)}.w-7{width:calc(var(--spacing) * 7)}.w-8{width:calc(var(--spacing) * 8)}.w-9{width:calc(var(--spacing) * 9)}.w-10{width:calc(var(--spacing) * 10)}.w-12{width:calc(var(--spacing) * 12)}.w-14{width:calc(var(--spacing) * 14)}.w-16{width:calc(var(--spacing) * 16)}.w-20{width:calc(var(--spacing) * 20)}.w-24{width:calc(var(--spacing) * 24)}.w-28{width:calc(var(--spacing) * 28)}.w-32{width:calc(var(--spacing) * 32)}.w-44{width:calc(var(--spacing) * 44)}.w-48{width:calc(var(--spacing) * 48)}.w-52{width:calc(var(--spacing) * 52)}.w-56{width:calc(var(--spacing) * 56)}.w-64{width:calc(var(--spacing) * 64)}.w-72{width:calc(var(--spacing) * 72)}.w-\\[1px\\]{width:1px}.w-\\[28px\\]{width:28px}.w-\\[88px\\]{width:88px}.w-\\[132px\\]{width:132px}.w-\\[144px\\]{width:144px}.w-\\[200px\\]{width:200px}.w-\\[260px\\]{width:260px}.w-\\[310px\\]{width:310px}.w-\\[396px\\]{width:396px}.w-full{width:100%}.w-px{width:1px}.max-w-2xl{max-width:var(--container-2xl)}.max-w-3xl{max-width:var(--container-3xl)}.max-w-4xl{max-width:var(--container-4xl)}.max-w-6xl{max-width:var(--container-6xl)}.max-w-7xl{max-width:var(--container-7xl)}.max-w-\\[70ch\\]{max-width:70ch}.max-w-\\[90\\%\\]{max-width:90%}.max-w-\\[90px\\]{max-width:90px}.max-w-\\[100px\\]{max-width:100px}.max-w-\\[150px\\]{max-width:150px}.max-w-\\[160px\\]{max-width:160px}.max-w-\\[200px\\]{max-width:200px}.max-w-\\[220px\\]{max-width:220px}.max-w-\\[230px\\]{max-width:230px}.max-w-\\[260px\\]{max-width:260px}.max-w-\\[280px\\]{max-width:280px}.max-w-\\[300px\\]{max-width:300px}.max-w-\\[340px\\]{max-width:340px}.max-w-\\[360px\\]{max-width:360px}.max-w-\\[380px\\]{max-width:380px}.max-w-\\[420px\\]{max-width:420px}.max-w-\\[1160px\\]{max-width:1160px}.max-w-\\[1180px\\]{max-width:1180px}.max-w-\\[calc\\(100vw-24px\\)\\]{max-width:calc(100vw - 24px)}.max-w-full{max-width:100%}.max-w-lg{max-width:var(--container-lg)}.max-w-md{max-width:var(--container-md)}.max-w-sm{max-width:var(--container-sm)}.max-w-xl{max-width:var(--container-xl)}.min-w-0{min-width:0}.min-w-\\[110px\\]{min-width:110px}.min-w-\\[120px\\]{min-width:120px}.min-w-\\[140px\\]{min-width:140px}.min-w-\\[180px\\]{min-width:180px}.min-w-\\[200px\\]{min-width:200px}.min-w-\\[210px\\]{min-width:210px}.min-w-\\[220px\\]{min-width:220px}.min-w-\\[260px\\]{min-width:260px}.min-w-\\[680px\\]{min-width:680px}.flex-1{flex:1}.shrink-0{flex-shrink:0}.border-collapse{border-collapse:collapse}.origin-top-left{transform-origin:0 0}.-translate-x-1\\/2{--tw-translate-x:calc(calc(1 / 2 * 100%) * -1);translate:var(--tw-translate-x) var(--tw-translate-y)}.-translate-y-1\\/2{--tw-translate-y:calc(calc(1 / 2 * 100%) * -1);translate:var(--tw-translate-x) var(--tw-translate-y)}.scale-105{--tw-scale-x:105%;--tw-scale-y:105%;--tw-scale-z:105%;scale:var(--tw-scale-x) var(--tw-scale-y)}.scale-110{--tw-scale-x:110%;--tw-scale-y:110%;--tw-scale-z:110%;scale:var(--tw-scale-x) var(--tw-scale-y)}.scale-\\[0\\.98\\]{scale:.98}.transform{transform:var(--tw-rotate-x, ) var(--tw-rotate-y, ) var(--tw-rotate-z, ) var(--tw-skew-x, ) var(--tw-skew-y, )}.animate-spin{animation:var(--animate-spin)}.cursor-col-resize{cursor:col-resize}.cursor-default{cursor:default}.cursor-grab{cursor:grab}.cursor-move{cursor:move}.cursor-not-allowed{cursor:not-allowed}.cursor-nwse-resize{cursor:nwse-resize}.cursor-pointer{cursor:pointer}.cursor-row-resize{cursor:row-resize}.resize{resize:both}.resize-none{resize:none}.resize-y{resize:vertical}.\\[scrollbar-width\\:none\\]{scrollbar-width:none}.list-disc{list-style-type:disc}.appearance-none{appearance:none}.grid-cols-1{grid-template-columns:repeat(1,minmax(0,1fr))}.grid-cols-2{grid-template-columns:repeat(2,minmax(0,1fr))}.grid-cols-3{grid-template-columns:repeat(3,minmax(0,1fr))}.grid-cols-4{grid-template-columns:repeat(4,minmax(0,1fr))}.grid-cols-12{grid-template-columns:repeat(12,minmax(0,1fr))}.flex-col{flex-direction:column}.flex-wrap{flex-wrap:wrap}.items-baseline{align-items:baseline}.items-center{align-items:center}.items-end{align-items:flex-end}.items-start{align-items:flex-start}.items-stretch{align-items:stretch}.justify-between{justify-content:space-between}.justify-center{justify-content:center}.justify-end{justify-content:flex-end}.gap-0\\.5{gap:calc(var(--spacing) * .5)}.gap-1{gap:var(--spacing)}.gap-1\\.5{gap:calc(var(--spacing) * 1.5)}.gap-2{gap:calc(var(--spacing) * 2)}.gap-2\\.5{gap:calc(var(--spacing) * 2.5)}.gap-3{gap:calc(var(--spacing) * 3)}.gap-3\\.5{gap:calc(var(--spacing) * 3.5)}.gap-4{gap:calc(var(--spacing) * 4)}.gap-5{gap:calc(var(--spacing) * 5)}.gap-6{gap:calc(var(--spacing) * 6)}:where(.space-y-0\\.5>:not(:last-child)){--tw-space-y-reverse:0;margin-block-start:calc(calc(var(--spacing) * .5) * var(--tw-space-y-reverse));margin-block-end:calc(calc(var(--spacing) * .5) * calc(1 - var(--tw-space-y-reverse)))}:where(.space-y-1>:not(:last-child)){--tw-space-y-reverse:0;margin-block-start:calc(var(--spacing) * var(--tw-space-y-reverse));margin-block-end:calc(var(--spacing) * calc(1 - var(--tw-space-y-reverse)))}:where(.space-y-1\\.5>:not(:last-child)){--tw-space-y-reverse:0;margin-block-start:calc(calc(var(--spacing) * 1.5) * var(--tw-space-y-reverse));margin-block-end:calc(calc(var(--spacing) * 1.5) * calc(1 - var(--tw-space-y-reverse)))}:where(.space-y-2>:not(:last-child)){--tw-space-y-reverse:0;margin-block-start:calc(calc(var(--spacing) * 2) * var(--tw-space-y-reverse));margin-block-end:calc(calc(var(--spacing) * 2) * calc(1 - var(--tw-space-y-reverse)))}:where(.space-y-2\\.5>:not(:last-child)){--tw-space-y-reverse:0;margin-block-start:calc(calc(var(--spacing) * 2.5) * var(--tw-space-y-reverse));margin-block-end:calc(calc(var(--spacing) * 2.5) * calc(1 - var(--tw-space-y-reverse)))}:where(.space-y-3>:not(:last-child)){--tw-space-y-reverse:0;margin-block-start:calc(calc(var(--spacing) * 3) * var(--tw-space-y-reverse));margin-block-end:calc(calc(var(--spacing) * 3) * calc(1 - var(--tw-space-y-reverse)))}:where(.space-y-3\\.5>:not(:last-child)){--tw-space-y-reverse:0;margin-block-start:calc(calc(var(--spacing) * 3.5) * var(--tw-space-y-reverse));margin-block-end:calc(calc(var(--spacing) * 3.5) * calc(1 - var(--tw-space-y-reverse)))}:where(.space-y-4>:not(:last-child)){--tw-space-y-reverse:0;margin-block-start:calc(calc(var(--spacing) * 4) * var(--tw-space-y-reverse));margin-block-end:calc(calc(var(--spacing) * 4) * calc(1 - var(--tw-space-y-reverse)))}:where(.space-y-5>:not(:last-child)){--tw-space-y-reverse:0;margin-block-start:calc(calc(var(--spacing) * 5) * var(--tw-space-y-reverse));margin-block-end:calc(calc(var(--spacing) * 5) * calc(1 - var(--tw-space-y-reverse)))}:where(.space-y-6>:not(:last-child)){--tw-space-y-reverse:0;margin-block-start:calc(calc(var(--spacing) * 6) * var(--tw-space-y-reverse));margin-block-end:calc(calc(var(--spacing) * 6) * calc(1 - var(--tw-space-y-reverse)))}.gap-x-2{column-gap:calc(var(--spacing) * 2)}.gap-x-2\\.5{column-gap:calc(var(--spacing) * 2.5)}.gap-x-3{column-gap:calc(var(--spacing) * 3)}.gap-x-4{column-gap:calc(var(--spacing) * 4)}.gap-x-6{column-gap:calc(var(--spacing) * 6)}.gap-y-0\\.5{row-gap:calc(var(--spacing) * .5)}.gap-y-1{row-gap:var(--spacing)}.gap-y-1\\.5{row-gap:calc(var(--spacing) * 1.5)}.gap-y-2{row-gap:calc(var(--spacing) * 2)}:where(.divide-y>:not(:last-child)){--tw-divide-y-reverse:0;border-bottom-style:var(--tw-border-style);border-top-style:var(--tw-border-style);border-top-width:calc(1px * var(--tw-divide-y-reverse));border-bottom-width:calc(1px * calc(1 - var(--tw-divide-y-reverse)))}:where(.divide-\\[\\#2B3038\\]>:not(:last-child)){border-color:#2b3038}:where(.divide-\\[\\#252A32\\]>:not(:last-child)){border-color:#252a32}:where(.divide-\\[\\#282b34\\]>:not(:last-child)){border-color:#282b34}:where(.divide-slate-100>:not(:last-child)){border-color:var(--color-slate-100)}:where(.divide-slate-200>:not(:last-child)){border-color:var(--color-slate-200)}.self-center{align-self:center}.self-end{align-self:flex-end}.self-start{align-self:flex-start}.truncate{text-overflow:ellipsis;white-space:nowrap;overflow:hidden}.overflow-auto{overflow:auto}.overflow-hidden{overflow:hidden}.overflow-visible{overflow:visible}.overflow-x-auto{overflow-x:auto}.overflow-y-auto{overflow-y:auto}.rounded{border-radius:.25rem}.rounded-2xl{border-radius:var(--radius-2xl)}.rounded-\\[1px\\]{border-radius:1px}.rounded-\\[2px\\]{border-radius:2px}.rounded-\\[3px\\]{border-radius:3px}.rounded-\\[4px\\]{border-radius:4px}.rounded-\\[5px\\]{border-radius:5px}.rounded-\\[6px\\]{border-radius:6px}.rounded-\\[7px\\]{border-radius:7px}.rounded-\\[8px\\]{border-radius:8px}.rounded-\\[10px\\]{border-radius:10px}.rounded-\\[12px\\]{border-radius:12px}.rounded-full{border-radius:2147483647px}.rounded-lg{border-radius:var(--radius-lg)}.rounded-md{border-radius:var(--radius-md)}.rounded-xl{border-radius:var(--radius-xl)}.border{border-style:var(--tw-border-style);border-width:1px}.border-2{border-style:var(--tw-border-style);border-width:2px}.border-4{border-style:var(--tw-border-style);border-width:4px}.border-y{border-block-style:var(--tw-border-style);border-block-width:1px}.border-t{border-top-style:var(--tw-border-style);border-top-width:1px}.border-r{border-right-style:var(--tw-border-style);border-right-width:1px}.border-r-0{border-right-style:var(--tw-border-style);border-right-width:0}.border-b{border-bottom-style:var(--tw-border-style);border-bottom-width:1px}.border-b-2{border-bottom-style:var(--tw-border-style);border-bottom-width:2px}.border-l{border-left-style:var(--tw-border-style);border-left-width:1px}.border-dashed{--tw-border-style:dashed;border-style:dashed}.\\!border-\\[\\#10b981\\]{border-color:#10b981!important}.border-\\[\\#2B3038\\]{border-color:#2b3038}.border-\\[\\#2F3540\\]{border-color:#2f3540}.border-\\[\\#2a2f38\\]{border-color:#2a2f38}.border-\\[\\#2a303a\\]{border-color:#2a303a}.border-\\[\\#2a453b\\]{border-color:#2a453b}.border-\\[\\#2b3038\\]{border-color:#2b3038}.border-\\[\\#2b5848\\]{border-color:#2b5848}.border-\\[\\#2c3f59\\]{border-color:#2c3f59}.border-\\[\\#2c5b4a\\]{border-color:#2c5b4a}.border-\\[\\#2c323c\\]{border-color:#2c323c}.border-\\[\\#2c323d\\]{border-color:#2c323d}.border-\\[\\#2c6650\\]{border-color:#2c6650}.border-\\[\\#2d333d\\]{border-color:#2d333d}.border-\\[\\#2d3440\\]{border-color:#2d3440}.border-\\[\\#2e6ff2\\]{border-color:#2e6ff2}.border-\\[\\#2e6ff2\\]\\/35{border-color:oklab(57.7636% -.0282059 -.206226/.35)}.border-\\[\\#2e6ff2\\]\\/40{border-color:oklab(57.7636% -.0282059 -.206226/.4)}.border-\\[\\#2f3b49\\]{border-color:#2f3b49}.border-\\[\\#2f3641\\]{border-color:#2f3641}.border-\\[\\#2f3642\\]{border-color:#2f3642}.border-\\[\\#3A414D\\]{border-color:#3a414d}.border-\\[\\#3E4652\\]{border-color:#3e4652}.border-\\[\\#3a3a3a\\]{border-color:#3a3a3a}.border-\\[\\#3b3b3b\\]{border-color:#3b3b3b}.border-\\[\\#3d3d3d\\]{border-color:#3d3d3d}.border-\\[\\#3d4251\\]{border-color:#3d4251}.border-\\[\\#3e3e3e\\]{border-color:#3e3e3e}.border-\\[\\#4a4a4a\\]{border-color:#4a4a4a}.border-\\[\\#5A6577\\]{border-color:#5a6577}.border-\\[\\#5B262B\\]{border-color:#5b262b}.border-\\[\\#6a3339\\]{border-color:#6a3339}.border-\\[\\#7A3139\\]{border-color:#7a3139}.border-\\[\\#7c3940\\]{border-color:#7c3940}.border-\\[\\#8c3d44\\]{border-color:#8c3d44}.border-\\[\\#8f3c42\\]{border-color:#8f3c42}.border-\\[\\#10B981\\]{border-color:#10b981}.border-\\[\\#10B981\\]\\/40{border-color:oklab(69.5873% -.142158 .0448781/.4)}.border-\\[\\#10B981\\]\\/50{border-color:oklab(69.5873% -.142158 .0448781/.5)}.border-\\[\\#10b981\\]{border-color:#10b981}.border-\\[\\#60A5FA\\]{border-color:#60a5fa}.border-\\[\\#60A5FA\\]\\/40{border-color:oklab(71.374% -.0380178 -.138248/.4)}.border-\\[\\#252A32\\]{border-color:#252a32}.border-\\[\\#262B33\\]{border-color:#262b33}.border-\\[\\#262b34\\]{border-color:#262b34}.border-\\[\\#272c35\\]{border-color:#272c35}.border-\\[\\#272e38\\]{border-color:#272e38}.border-\\[\\#282b34\\]{border-color:#282b34}.border-\\[\\#282d36\\]{border-color:#282d36}.border-\\[\\#282e37\\]{border-color:#282e37}.border-\\[\\#323a46\\]{border-color:#323a46}.border-\\[\\#333a47\\]{border-color:#333a47}.border-\\[\\#343B46\\]{border-color:#343b46}.border-\\[\\#343C4A\\]{border-color:#343c4a}.border-\\[\\#353c47\\]{border-color:#353c47}.border-\\[\\#363e4b\\]{border-color:#363e4b}.border-\\[\\#2563EB\\]{border-color:#2563eb}.border-\\[\\#2563EB\\]\\/50{border-color:oklab(54.615% -.026671 -.213549/.5)}.border-\\[\\#18191e\\]{border-color:#18191e}.border-\\[\\#25674D\\]{border-color:#25674d}.border-\\[\\#36507a\\]{border-color:#36507a}.border-\\[\\#38404E\\]{border-color:#38404e}.border-\\[\\#303642\\]{border-color:#303642}.border-\\[\\#313844\\]{border-color:#313844}.border-\\[\\#323842\\]{border-color:#323842}.border-\\[\\#323844\\]{border-color:#323844}.border-\\[\\#323945\\]{border-color:#323945}.border-\\[\\#363636\\]{border-color:#363636}.border-\\[\\#384354\\]{border-color:#384354}.border-\\[\\#424242\\]{border-color:#424242}.border-\\[\\#444444\\]{border-color:#444}.border-\\[\\#454545\\]{border-color:#454545}.border-\\[\\#D97706\\]\\/40{border-color:oklab(66.584% .082678 .133963/.4)}.border-\\[\\#EF4444\\]\\/40{border-color:oklab(63.6834% .187864 .0889285/.4)}.border-\\[\\#EF4444\\]\\/50{border-color:oklab(63.6834% .187864 .0889285/.5)}.border-\\[\\#c58af9\\]{border-color:#c58af9}.border-\\[\\#c58af9\\]\\/85{border-color:oklab(73.4696% .100082 -.131305/.85)}.border-\\[\\#eceff4\\]{border-color:#eceff4}.border-amber-200{border-color:var(--color-amber-200)}.border-amber-200\\/80{border-color:#fee685cc}@supports (color:color-mix(in lab, red, red)){.border-amber-200\\/80{border-color:color-mix(in oklab, var(--color-amber-200) 80%, transparent)}}.border-amber-300\\/35{border-color:#ffd23659}@supports (color:color-mix(in lab, red, red)){.border-amber-300\\/35{border-color:color-mix(in oklab, var(--color-amber-300) 35%, transparent)}}.border-amber-300\\/40{border-color:#ffd23666}@supports (color:color-mix(in lab, red, red)){.border-amber-300\\/40{border-color:color-mix(in oklab, var(--color-amber-300) 40%, transparent)}}.border-amber-400{border-color:var(--color-amber-400)}.border-amber-500\\/30{border-color:#f99c004d}@supports (color:color-mix(in lab, red, red)){.border-amber-500\\/30{border-color:color-mix(in oklab, var(--color-amber-500) 30%, transparent)}}.border-amber-500\\/35{border-color:#f99c0059}@supports (color:color-mix(in lab, red, red)){.border-amber-500\\/35{border-color:color-mix(in oklab, var(--color-amber-500) 35%, transparent)}}.border-amber-800{border-color:var(--color-amber-800)}.border-black\\/30{border-color:#0000004d}@supports (color:color-mix(in lab, red, red)){.border-black\\/30{border-color:color-mix(in oklab, var(--color-black) 30%, transparent)}}.border-black\\/40{border-color:#0006}@supports (color:color-mix(in lab, red, red)){.border-black\\/40{border-color:color-mix(in oklab, var(--color-black) 40%, transparent)}}.border-cyan-500\\/30{border-color:#00b7d74d}@supports (color:color-mix(in lab, red, red)){.border-cyan-500\\/30{border-color:color-mix(in oklab, var(--color-cyan-500) 30%, transparent)}}.border-emerald-200{border-color:var(--color-emerald-200)}.border-emerald-300\\/35{border-color:#5ee9b559}@supports (color:color-mix(in lab, red, red)){.border-emerald-300\\/35{border-color:color-mix(in oklab, var(--color-emerald-300) 35%, transparent)}}.border-emerald-300\\/40{border-color:#5ee9b566}@supports (color:color-mix(in lab, red, red)){.border-emerald-300\\/40{border-color:color-mix(in oklab, var(--color-emerald-300) 40%, transparent)}}.border-emerald-500\\/30{border-color:#00bb7f4d}@supports (color:color-mix(in lab, red, red)){.border-emerald-500\\/30{border-color:color-mix(in oklab, var(--color-emerald-500) 30%, transparent)}}.border-emerald-500\\/35{border-color:#00bb7f59}@supports (color:color-mix(in lab, red, red)){.border-emerald-500\\/35{border-color:color-mix(in oklab, var(--color-emerald-500) 35%, transparent)}}.border-emerald-500\\/40{border-color:#00bb7f66}@supports (color:color-mix(in lab, red, red)){.border-emerald-500\\/40{border-color:color-mix(in oklab, var(--color-emerald-500) 40%, transparent)}}.border-emerald-900{border-color:var(--color-emerald-900)}.border-orange-300\\/35{border-color:#ffb96d59}@supports (color:color-mix(in lab, red, red)){.border-orange-300\\/35{border-color:color-mix(in oklab, var(--color-orange-300) 35%, transparent)}}.border-purple-100{border-color:var(--color-purple-100)}.border-purple-200{border-color:var(--color-purple-200)}.border-purple-200\\/40{border-color:#e9d5ff66}@supports (color:color-mix(in lab, red, red)){.border-purple-200\\/40{border-color:color-mix(in oklab, var(--color-purple-200) 40%, transparent)}}.border-rose-200{border-color:var(--color-rose-200)}.border-rose-300\\/35{border-color:#ffa2ae59}@supports (color:color-mix(in lab, red, red)){.border-rose-300\\/35{border-color:color-mix(in oklab, var(--color-rose-300) 35%, transparent)}}.border-rose-300\\/45{border-color:#ffa2ae73}@supports (color:color-mix(in lab, red, red)){.border-rose-300\\/45{border-color:color-mix(in oklab, var(--color-rose-300) 45%, transparent)}}.border-rose-400{border-color:var(--color-rose-400)}.border-rose-400\\/35{border-color:#ff667f59}@supports (color:color-mix(in lab, red, red)){.border-rose-400\\/35{border-color:color-mix(in oklab, var(--color-rose-400) 35%, transparent)}}.border-rose-400\\/40{border-color:#ff667f66}@supports (color:color-mix(in lab, red, red)){.border-rose-400\\/40{border-color:color-mix(in oklab, var(--color-rose-400) 40%, transparent)}}.border-sky-300\\/35{border-color:#77d4ff59}@supports (color:color-mix(in lab, red, red)){.border-sky-300\\/35{border-color:color-mix(in oklab, var(--color-sky-300) 35%, transparent)}}.border-sky-300\\/45{border-color:#77d4ff73}@supports (color:color-mix(in lab, red, red)){.border-sky-300\\/45{border-color:color-mix(in oklab, var(--color-sky-300) 45%, transparent)}}.border-slate-100{border-color:var(--color-slate-100)}.border-slate-200{border-color:var(--color-slate-200)}.border-slate-200\\/80{border-color:#e2e8f0cc}@supports (color:color-mix(in lab, red, red)){.border-slate-200\\/80{border-color:color-mix(in oklab, var(--color-slate-200) 80%, transparent)}}.border-slate-200\\/90{border-color:#e2e8f0e6}@supports (color:color-mix(in lab, red, red)){.border-slate-200\\/90{border-color:color-mix(in oklab, var(--color-slate-200) 90%, transparent)}}.border-slate-300{border-color:var(--color-slate-300)}.border-slate-700{border-color:var(--color-slate-700)}.border-slate-800{border-color:var(--color-slate-800)}.border-slate-900{border-color:var(--color-slate-900)}.border-transparent{border-color:#0000}.border-violet-500\\/30{border-color:#8d54ff4d}@supports (color:color-mix(in lab, red, red)){.border-violet-500\\/30{border-color:color-mix(in oklab, var(--color-violet-500) 30%, transparent)}}.border-violet-500\\/35{border-color:#8d54ff59}@supports (color:color-mix(in lab, red, red)){.border-violet-500\\/35{border-color:color-mix(in oklab, var(--color-violet-500) 35%, transparent)}}.border-white{border-color:var(--color-white)}.border-white\\/10{border-color:#ffffff1a}@supports (color:color-mix(in lab, red, red)){.border-white\\/10{border-color:color-mix(in oklab, var(--color-white) 10%, transparent)}}.border-white\\/15{border-color:#ffffff26}@supports (color:color-mix(in lab, red, red)){.border-white\\/15{border-color:color-mix(in oklab, var(--color-white) 15%, transparent)}}.border-white\\/20{border-color:#fff3}@supports (color:color-mix(in lab, red, red)){.border-white\\/20{border-color:color-mix(in oklab, var(--color-white) 20%, transparent)}}.border-white\\/25{border-color:#ffffff40}@supports (color:color-mix(in lab, red, red)){.border-white\\/25{border-color:color-mix(in oklab, var(--color-white) 25%, transparent)}}.border-white\\/40{border-color:#fff6}@supports (color:color-mix(in lab, red, red)){.border-white\\/40{border-color:color-mix(in oklab, var(--color-white) 40%, transparent)}}.border-white\\/\\[0\\.04\\]{border-color:#ffffff0a}@supports (color:color-mix(in lab, red, red)){.border-white\\/\\[0\\.04\\]{border-color:color-mix(in oklab, var(--color-white) 4%, transparent)}}.border-white\\/\\[0\\.07\\]{border-color:#ffffff12}@supports (color:color-mix(in lab, red, red)){.border-white\\/\\[0\\.07\\]{border-color:color-mix(in oklab, var(--color-white) 7.0%, transparent)}}.\\!bg-\\[\\#173026\\]{background-color:#173026!important}.bg-\\[\\#1B1E23\\]{background-color:#1b1e23}.bg-\\[\\#1B1E23\\]\\/95{background-color:oklab(23.407% -.00172221 -.0105011/.95)}.bg-\\[\\#1E232B\\]{background-color:#1e232b}.bg-\\[\\#1a1d22\\]{background-color:#1a1d22}.bg-\\[\\#1b1e23\\]{background-color:#1b1e23}.bg-\\[\\#1b1f25\\]{background-color:#1b1f25}.bg-\\[\\#1d2128\\]{background-color:#1d2128}.bg-\\[\\#1e1e1e\\]{background-color:#1e1e1e}.bg-\\[\\#1e242d\\]{background-color:#1e242d}.bg-\\[\\#1f2329\\]{background-color:#1f2329}.bg-\\[\\#2A2F37\\]{background-color:#2a2f37}.bg-\\[\\#2B1B1D\\]{background-color:#2b1b1d}.bg-\\[\\#2B3038\\]{background-color:#2b3038}.bg-\\[\\#2a1b1d\\]{background-color:#2a1b1d}.bg-\\[\\#2a313c\\]{background-color:#2a313c}.bg-\\[\\#2b2b2b\\]{background-color:#2b2b2b}.bg-\\[\\#2b3038\\]{background-color:#2b3038}.bg-\\[\\#2c1a1c\\]{background-color:#2c1a1c}.bg-\\[\\#2c2c2c\\]{background-color:#2c2c2c}.bg-\\[\\#2e6ff2\\]{background-color:#2e6ff2}.bg-\\[\\#2e6ff2\\]\\/10{background-color:oklab(57.7636% -.0282059 -.206226/.1)}.bg-\\[\\#2e6ff2\\]\\/12{background-color:oklab(57.7636% -.0282059 -.206226/.12)}.bg-\\[\\#2e6ff2\\]\\/14{background-color:oklab(57.7636% -.0282059 -.206226/.14)}.bg-\\[\\#2e6ff2\\]\\/15{background-color:oklab(57.7636% -.0282059 -.206226/.15)}.bg-\\[\\#2f1b1e\\]{background-color:#2f1b1e}.bg-\\[\\#7A3139\\]{background-color:#7a3139}.bg-\\[\\#10B981\\]{background-color:#10b981}.bg-\\[\\#10B981\\]\\/10{background-color:oklab(69.5873% -.142158 .0448781/.1)}.bg-\\[\\#10B981\\]\\/14{background-color:oklab(69.5873% -.142158 .0448781/.14)}.bg-\\[\\#10B981\\]\\/15{background-color:oklab(69.5873% -.142158 .0448781/.15)}.bg-\\[\\#10B981\\]\\/20{background-color:oklab(69.5873% -.142158 .0448781/.2)}.bg-\\[\\#10b981\\]{background-color:#10b981}.bg-\\[\\#60A5FA\\]{background-color:#60a5fa}.bg-\\[\\#60A5FA\\]\\/10{background-color:oklab(71.374% -.0380178 -.138248/.1)}.bg-\\[\\#152b24\\]{background-color:#152b24}.bg-\\[\\#162b23\\]{background-color:#162b23}.bg-\\[\\#171A1F\\],.bg-\\[\\#171a1f\\]{background-color:#171a1f}.bg-\\[\\#171d24\\]{background-color:#171d24}.bg-\\[\\#181B20\\],.bg-\\[\\#181b20\\]{background-color:#181b20}.bg-\\[\\#181c21\\]{background-color:#181c21}.bg-\\[\\#191C21\\]{background-color:#191c21}.bg-\\[\\#252A32\\],.bg-\\[\\#252a32\\]{background-color:#252a32}.bg-\\[\\#252a33\\]{background-color:#252a33}.bg-\\[\\#272a32\\]{background-color:#272a32}.bg-\\[\\#272c35\\]{background-color:#272c35}.bg-\\[\\#2563EB\\]{background-color:#2563eb}.bg-\\[\\#2563EB\\]\\/15{background-color:oklab(54.615% -.026671 -.213549/.15)}.bg-\\[\\#2563eb\\]{background-color:#2563eb}.bg-\\[\\#13171c\\]{background-color:#13171c}.bg-\\[\\#14161a\\]{background-color:#14161a}.bg-\\[\\#14171c\\]{background-color:#14171c}.bg-\\[\\#15181C\\],.bg-\\[\\#15181c\\]{background-color:#15181c}.bg-\\[\\#15181d\\]{background-color:#15181d}.bg-\\[\\#16191D\\]{background-color:#16191d}.bg-\\[\\#16191e\\]{background-color:#16191e}.bg-\\[\\#16191e\\]\\/95{background-color:oklab(21.2479% -.00176824 -.0107652/.95)}.bg-\\[\\#18191e\\]{background-color:#18191e}.bg-\\[\\#18211f\\]{background-color:#18211f}.bg-\\[\\#18212d\\]{background-color:#18212d}.bg-\\[\\#20242a\\]{background-color:#20242a}.bg-\\[\\#20242b\\]{background-color:#20242b}.bg-\\[\\#21262e\\]{background-color:#21262e}.bg-\\[\\#22262C\\],.bg-\\[\\#22262c\\]{background-color:#22262c}.bg-\\[\\#64748B\\]{background-color:#64748b}.bg-\\[\\#111215\\]{background-color:#111215}.bg-\\[\\#111215\\]\\/95{background-color:oklab(18.243% .00011649 -.00632748/.95)}.bg-\\[\\#111316\\]{background-color:#111316}.bg-\\[\\#121316\\]{background-color:#121316}.bg-\\[\\#121417\\]{background-color:#121417}.bg-\\[\\#141619\\]{background-color:#141619}.bg-\\[\\#162620\\]{background-color:#162620}.bg-\\[\\#162721\\]{background-color:#162721}.bg-\\[\\#162922\\]{background-color:#162922}.bg-\\[\\#172822\\]{background-color:#172822}.bg-\\[\\#173026\\]{background-color:#173026}.bg-\\[\\#182521\\]{background-color:#182521}.bg-\\[\\#192231\\]{background-color:#192231}.bg-\\[\\#202020\\]{background-color:#202020}.bg-\\[\\#202228\\]{background-color:#202228}.bg-\\[\\#222730\\]{background-color:#222730}.bg-\\[\\#241618\\]{background-color:#241618}.bg-\\[\\#242424\\]{background-color:#242424}.bg-\\[\\#242931\\]{background-color:#242931}.bg-\\[\\#242932\\]{background-color:#242932}.bg-\\[\\#262626\\]{background-color:#262626}.bg-\\[\\#323232\\]{background-color:#323232}.bg-\\[\\#333333\\]{background-color:#333}.bg-\\[\\#383838\\]{background-color:#383838}.bg-\\[\\#D97706\\]{background-color:#d97706}.bg-\\[\\#D97706\\]\\/10{background-color:oklab(66.584% .082678 .133963/.1)}.bg-\\[\\#DC2626\\]{background-color:#dc2626}.bg-\\[\\#EF4444\\]{background-color:#ef4444}.bg-\\[\\#EF4444\\]\\/10{background-color:oklab(63.6834% .187864 .0889285/.1)}.bg-\\[\\#EF4444\\]\\/15{background-color:oklab(63.6834% .187864 .0889285/.15)}.bg-\\[\\#c58af9\\]{background-color:#c58af9}.bg-\\[\\#c58af9\\]\\/20{background-color:oklab(73.4696% .100082 -.131305/.2)}.bg-\\[\\#c58af9\\]\\/25{background-color:oklab(73.4696% .100082 -.131305/.25)}.bg-amber-50{background-color:var(--color-amber-50)}.bg-amber-50\\/40{background-color:#fffbeb66}@supports (color:color-mix(in lab, red, red)){.bg-amber-50\\/40{background-color:color-mix(in oklab, var(--color-amber-50) 40%, transparent)}}.bg-amber-50\\/50{background-color:#fffbeb80}@supports (color:color-mix(in lab, red, red)){.bg-amber-50\\/50{background-color:color-mix(in oklab, var(--color-amber-50) 50%, transparent)}}.bg-amber-50\\/60{background-color:#fffbeb99}@supports (color:color-mix(in lab, red, red)){.bg-amber-50\\/60{background-color:color-mix(in oklab, var(--color-amber-50) 60%, transparent)}}.bg-amber-50\\/70{background-color:#fffbebb3}@supports (color:color-mix(in lab, red, red)){.bg-amber-50\\/70{background-color:color-mix(in oklab, var(--color-amber-50) 70%, transparent)}}.bg-amber-50\\/90{background-color:#fffbebe6}@supports (color:color-mix(in lab, red, red)){.bg-amber-50\\/90{background-color:color-mix(in oklab, var(--color-amber-50) 90%, transparent)}}.bg-amber-400{background-color:var(--color-amber-400)}.bg-amber-400\\/20{background-color:#fcbb0033}@supports (color:color-mix(in lab, red, red)){.bg-amber-400\\/20{background-color:color-mix(in oklab, var(--color-amber-400) 20%, transparent)}}.bg-amber-500{background-color:var(--color-amber-500)}.bg-amber-500\\/10{background-color:#f99c001a}@supports (color:color-mix(in lab, red, red)){.bg-amber-500\\/10{background-color:color-mix(in oklab, var(--color-amber-500) 10%, transparent)}}.bg-amber-500\\/12{background-color:#f99c001f}@supports (color:color-mix(in lab, red, red)){.bg-amber-500\\/12{background-color:color-mix(in oklab, var(--color-amber-500) 12%, transparent)}}.bg-amber-500\\/15{background-color:#f99c0026}@supports (color:color-mix(in lab, red, red)){.bg-amber-500\\/15{background-color:color-mix(in oklab, var(--color-amber-500) 15%, transparent)}}.bg-amber-500\\/20{background-color:#f99c0033}@supports (color:color-mix(in lab, red, red)){.bg-amber-500\\/20{background-color:color-mix(in oklab, var(--color-amber-500) 20%, transparent)}}.bg-amber-800{background-color:var(--color-amber-800)}.bg-amber-900{background-color:var(--color-amber-900)}.bg-black\\/15{background-color:#00000026}@supports (color:color-mix(in lab, red, red)){.bg-black\\/15{background-color:color-mix(in oklab, var(--color-black) 15%, transparent)}}.bg-black\\/20{background-color:#0003}@supports (color:color-mix(in lab, red, red)){.bg-black\\/20{background-color:color-mix(in oklab, var(--color-black) 20%, transparent)}}.bg-black\\/25{background-color:#00000040}@supports (color:color-mix(in lab, red, red)){.bg-black\\/25{background-color:color-mix(in oklab, var(--color-black) 25%, transparent)}}.bg-black\\/30{background-color:#0000004d}@supports (color:color-mix(in lab, red, red)){.bg-black\\/30{background-color:color-mix(in oklab, var(--color-black) 30%, transparent)}}.bg-black\\/40{background-color:#0006}@supports (color:color-mix(in lab, red, red)){.bg-black\\/40{background-color:color-mix(in oklab, var(--color-black) 40%, transparent)}}.bg-black\\/45{background-color:#00000073}@supports (color:color-mix(in lab, red, red)){.bg-black\\/45{background-color:color-mix(in oklab, var(--color-black) 45%, transparent)}}.bg-black\\/60{background-color:#0009}@supports (color:color-mix(in lab, red, red)){.bg-black\\/60{background-color:color-mix(in oklab, var(--color-black) 60%, transparent)}}.bg-black\\/65{background-color:#000000a6}@supports (color:color-mix(in lab, red, red)){.bg-black\\/65{background-color:color-mix(in oklab, var(--color-black) 65%, transparent)}}.bg-black\\/75{background-color:#000000bf}@supports (color:color-mix(in lab, red, red)){.bg-black\\/75{background-color:color-mix(in oklab, var(--color-black) 75%, transparent)}}.bg-cyan-400{background-color:var(--color-cyan-400)}.bg-cyan-500\\/12{background-color:#00b7d71f}@supports (color:color-mix(in lab, red, red)){.bg-cyan-500\\/12{background-color:color-mix(in oklab, var(--color-cyan-500) 12%, transparent)}}.bg-emerald-50{background-color:var(--color-emerald-50)}.bg-emerald-50\\/30{background-color:#ecfdf54d}@supports (color:color-mix(in lab, red, red)){.bg-emerald-50\\/30{background-color:color-mix(in oklab, var(--color-emerald-50) 30%, transparent)}}.bg-emerald-50\\/40{background-color:#ecfdf566}@supports (color:color-mix(in lab, red, red)){.bg-emerald-50\\/40{background-color:color-mix(in oklab, var(--color-emerald-50) 40%, transparent)}}.bg-emerald-50\\/50{background-color:#ecfdf580}@supports (color:color-mix(in lab, red, red)){.bg-emerald-50\\/50{background-color:color-mix(in oklab, var(--color-emerald-50) 50%, transparent)}}.bg-emerald-50\\/60{background-color:#ecfdf599}@supports (color:color-mix(in lab, red, red)){.bg-emerald-50\\/60{background-color:color-mix(in oklab, var(--color-emerald-50) 60%, transparent)}}.bg-emerald-400{background-color:var(--color-emerald-400)}.bg-emerald-400\\/20{background-color:#00d29433}@supports (color:color-mix(in lab, red, red)){.bg-emerald-400\\/20{background-color:color-mix(in oklab, var(--color-emerald-400) 20%, transparent)}}.bg-emerald-500\\/10{background-color:#00bb7f1a}@supports (color:color-mix(in lab, red, red)){.bg-emerald-500\\/10{background-color:color-mix(in oklab, var(--color-emerald-500) 10%, transparent)}}.bg-emerald-500\\/12{background-color:#00bb7f1f}@supports (color:color-mix(in lab, red, red)){.bg-emerald-500\\/12{background-color:color-mix(in oklab, var(--color-emerald-500) 12%, transparent)}}.bg-emerald-500\\/15{background-color:#00bb7f26}@supports (color:color-mix(in lab, red, red)){.bg-emerald-500\\/15{background-color:color-mix(in oklab, var(--color-emerald-500) 15%, transparent)}}.bg-emerald-600{background-color:var(--color-emerald-600)}.bg-emerald-800{background-color:var(--color-emerald-800)}.bg-emerald-900{background-color:var(--color-emerald-900)}.bg-orange-400\\/20{background-color:#ff8b1a33}@supports (color:color-mix(in lab, red, red)){.bg-orange-400\\/20{background-color:color-mix(in oklab, var(--color-orange-400) 20%, transparent)}}.bg-purple-50{background-color:var(--color-purple-50)}.bg-purple-300\\/25{background-color:#d9b3ff40}@supports (color:color-mix(in lab, red, red)){.bg-purple-300\\/25{background-color:color-mix(in oklab, var(--color-purple-300) 25%, transparent)}}.bg-purple-600{background-color:var(--color-purple-600)}.bg-rose-50{background-color:var(--color-rose-50)}.bg-rose-50\\/40{background-color:#fff1f266}@supports (color:color-mix(in lab, red, red)){.bg-rose-50\\/40{background-color:color-mix(in oklab, var(--color-rose-50) 40%, transparent)}}.bg-rose-400\\/20{background-color:#ff667f33}@supports (color:color-mix(in lab, red, red)){.bg-rose-400\\/20{background-color:color-mix(in oklab, var(--color-rose-400) 20%, transparent)}}.bg-rose-400\\/25{background-color:#ff667f40}@supports (color:color-mix(in lab, red, red)){.bg-rose-400\\/25{background-color:color-mix(in oklab, var(--color-rose-400) 25%, transparent)}}.bg-rose-500{background-color:var(--color-rose-500)}.bg-rose-500\\/15{background-color:#ff235726}@supports (color:color-mix(in lab, red, red)){.bg-rose-500\\/15{background-color:color-mix(in oklab, var(--color-rose-500) 15%, transparent)}}.bg-rose-700{background-color:var(--color-rose-700)}.bg-rose-900{background-color:var(--color-rose-900)}.bg-sky-400\\/20{background-color:#00bcfe33}@supports (color:color-mix(in lab, red, red)){.bg-sky-400\\/20{background-color:color-mix(in oklab, var(--color-sky-400) 20%, transparent)}}.bg-sky-400\\/25{background-color:#00bcfe40}@supports (color:color-mix(in lab, red, red)){.bg-sky-400\\/25{background-color:color-mix(in oklab, var(--color-sky-400) 25%, transparent)}}.bg-slate-50{background-color:var(--color-slate-50)}.bg-slate-50\\/50{background-color:#f8fafc80}@supports (color:color-mix(in lab, red, red)){.bg-slate-50\\/50{background-color:color-mix(in oklab, var(--color-slate-50) 50%, transparent)}}.bg-slate-50\\/60{background-color:#f8fafc99}@supports (color:color-mix(in lab, red, red)){.bg-slate-50\\/60{background-color:color-mix(in oklab, var(--color-slate-50) 60%, transparent)}}.bg-slate-50\\/70{background-color:#f8fafcb3}@supports (color:color-mix(in lab, red, red)){.bg-slate-50\\/70{background-color:color-mix(in oklab, var(--color-slate-50) 70%, transparent)}}.bg-slate-100{background-color:var(--color-slate-100)}.bg-slate-200{background-color:var(--color-slate-200)}.bg-slate-700{background-color:var(--color-slate-700)}.bg-slate-800{background-color:var(--color-slate-800)}.bg-slate-900{background-color:var(--color-slate-900)}.bg-slate-900\\/40{background-color:#0f172b66}@supports (color:color-mix(in lab, red, red)){.bg-slate-900\\/40{background-color:color-mix(in oklab, var(--color-slate-900) 40%, transparent)}}.bg-slate-900\\/45{background-color:#0f172b73}@supports (color:color-mix(in lab, red, red)){.bg-slate-900\\/45{background-color:color-mix(in oklab, var(--color-slate-900) 45%, transparent)}}.bg-slate-900\\/50{background-color:#0f172b80}@supports (color:color-mix(in lab, red, red)){.bg-slate-900\\/50{background-color:color-mix(in oklab, var(--color-slate-900) 50%, transparent)}}.bg-transparent{background-color:#0000}.bg-violet-400{background-color:var(--color-violet-400)}.bg-violet-500\\/12{background-color:#8d54ff1f}@supports (color:color-mix(in lab, red, red)){.bg-violet-500\\/12{background-color:color-mix(in oklab, var(--color-violet-500) 12%, transparent)}}.bg-violet-500\\/15{background-color:#8d54ff26}@supports (color:color-mix(in lab, red, red)){.bg-violet-500\\/15{background-color:color-mix(in oklab, var(--color-violet-500) 15%, transparent)}}.bg-white{background-color:var(--color-white)}.bg-white\\/10{background-color:#ffffff1a}@supports (color:color-mix(in lab, red, red)){.bg-white\\/10{background-color:color-mix(in oklab, var(--color-white) 10%, transparent)}}.bg-white\\/15{background-color:#ffffff26}@supports (color:color-mix(in lab, red, red)){.bg-white\\/15{background-color:color-mix(in oklab, var(--color-white) 15%, transparent)}}.bg-white\\/20{background-color:#fff3}@supports (color:color-mix(in lab, red, red)){.bg-white\\/20{background-color:color-mix(in oklab, var(--color-white) 20%, transparent)}}.bg-white\\/80{background-color:#fffc}@supports (color:color-mix(in lab, red, red)){.bg-white\\/80{background-color:color-mix(in oklab, var(--color-white) 80%, transparent)}}.bg-white\\/90{background-color:#ffffffe6}@supports (color:color-mix(in lab, red, red)){.bg-white\\/90{background-color:color-mix(in oklab, var(--color-white) 90%, transparent)}}.bg-white\\/\\[0\\.07\\]{background-color:#ffffff12}@supports (color:color-mix(in lab, red, red)){.bg-white\\/\\[0\\.07\\]{background-color:color-mix(in oklab, var(--color-white) 7.0%, transparent)}}.bg-gradient-to-br{--tw-gradient-position:to bottom right in oklab;background-image:linear-gradient(var(--tw-gradient-stops))}.bg-radial{--tw-gradient-position:in oklab;background-image:radial-gradient(var(--tw-gradient-stops))}.from-\\[\\#0e1628\\]{--tw-gradient-from:#0e1628;--tw-gradient-stops:var(--tw-gradient-via-stops,var(--tw-gradient-position), var(--tw-gradient-from) var(--tw-gradient-from-position), var(--tw-gradient-to) var(--tw-gradient-to-position))}.from-transparent{--tw-gradient-from:transparent;--tw-gradient-stops:var(--tw-gradient-via-stops,var(--tw-gradient-position), var(--tw-gradient-from) var(--tw-gradient-from-position), var(--tw-gradient-to) var(--tw-gradient-to-position))}.via-\\[\\#121316\\]{--tw-gradient-via:#121316;--tw-gradient-via-stops:var(--tw-gradient-position), var(--tw-gradient-from) var(--tw-gradient-from-position), var(--tw-gradient-via) var(--tw-gradient-via-position), var(--tw-gradient-to) var(--tw-gradient-to-position);--tw-gradient-stops:var(--tw-gradient-via-stops)}.to-\\[\\#121316\\]{--tw-gradient-to:#121316;--tw-gradient-stops:var(--tw-gradient-via-stops,var(--tw-gradient-position), var(--tw-gradient-from) var(--tw-gradient-from-position), var(--tw-gradient-to) var(--tw-gradient-to-position))}.to-\\[\\#c58af9\\]\\/15{--tw-gradient-to:oklab(73.4696% .100082 -.131305/.15);--tw-gradient-stops:var(--tw-gradient-via-stops,var(--tw-gradient-position), var(--tw-gradient-from) var(--tw-gradient-from-position), var(--tw-gradient-to) var(--tw-gradient-to-position))}.stroke-\\[2\\.5\\]{stroke-width:2.5px}.object-contain{object-fit:contain}.object-cover{object-fit:cover}.p-0\\.5{padding:calc(var(--spacing) * .5)}.p-1{padding:var(--spacing)}.p-1\\.5{padding:calc(var(--spacing) * 1.5)}.p-2{padding:calc(var(--spacing) * 2)}.p-2\\.5{padding:calc(var(--spacing) * 2.5)}.p-3{padding:calc(var(--spacing) * 3)}.p-3\\.5{padding:calc(var(--spacing) * 3.5)}.p-4{padding:calc(var(--spacing) * 4)}.p-5{padding:calc(var(--spacing) * 5)}.p-6{padding:calc(var(--spacing) * 6)}.p-8{padding:calc(var(--spacing) * 8)}.p-10{padding:calc(var(--spacing) * 10)}.p-12{padding:calc(var(--spacing) * 12)}.px-0\\.5{padding-inline:calc(var(--spacing) * .5)}.px-1{padding-inline:var(--spacing)}.px-1\\.5{padding-inline:calc(var(--spacing) * 1.5)}.px-2{padding-inline:calc(var(--spacing) * 2)}.px-2\\.5{padding-inline:calc(var(--spacing) * 2.5)}.px-3{padding-inline:calc(var(--spacing) * 3)}.px-3\\.5{padding-inline:calc(var(--spacing) * 3.5)}.px-4{padding-inline:calc(var(--spacing) * 4)}.px-5{padding-inline:calc(var(--spacing) * 5)}.px-6{padding-inline:calc(var(--spacing) * 6)}.py-0\\.5{padding-block:calc(var(--spacing) * .5)}.py-1{padding-block:var(--spacing)}.py-1\\.5{padding-block:calc(var(--spacing) * 1.5)}.py-2{padding-block:calc(var(--spacing) * 2)}.py-2\\.5{padding-block:calc(var(--spacing) * 2.5)}.py-3{padding-block:calc(var(--spacing) * 3)}.py-3\\.5{padding-block:calc(var(--spacing) * 3.5)}.py-4{padding-block:calc(var(--spacing) * 4)}.py-5{padding-block:calc(var(--spacing) * 5)}.py-6{padding-block:calc(var(--spacing) * 6)}.py-7{padding-block:calc(var(--spacing) * 7)}.py-8{padding-block:calc(var(--spacing) * 8)}.py-10{padding-block:calc(var(--spacing) * 10)}.py-12{padding-block:calc(var(--spacing) * 12)}.py-\\[1px\\]{padding-block:1px}.pt-0\\.5{padding-top:calc(var(--spacing) * .5)}.pt-1{padding-top:var(--spacing)}.pt-1\\.5{padding-top:calc(var(--spacing) * 1.5)}.pt-2{padding-top:calc(var(--spacing) * 2)}.pt-2\\.5{padding-top:calc(var(--spacing) * 2.5)}.pt-3{padding-top:calc(var(--spacing) * 3)}.pt-3\\.5{padding-top:calc(var(--spacing) * 3.5)}.pt-4{padding-top:calc(var(--spacing) * 4)}.pt-5{padding-top:calc(var(--spacing) * 5)}.pt-11{padding-top:calc(var(--spacing) * 11)}.pr-0\\.5{padding-right:calc(var(--spacing) * .5)}.pr-1{padding-right:var(--spacing)}.pr-2{padding-right:calc(var(--spacing) * 2)}.pr-2\\.5{padding-right:calc(var(--spacing) * 2.5)}.pr-3{padding-right:calc(var(--spacing) * 3)}.pr-6{padding-right:calc(var(--spacing) * 6)}.pr-8{padding-right:calc(var(--spacing) * 8)}.pr-10{padding-right:calc(var(--spacing) * 10)}.pb-1{padding-bottom:var(--spacing)}.pb-1\\.5{padding-bottom:calc(var(--spacing) * 1.5)}.pb-2{padding-bottom:calc(var(--spacing) * 2)}.pb-2\\.5{padding-bottom:calc(var(--spacing) * 2.5)}.pb-3{padding-bottom:calc(var(--spacing) * 3)}.pb-3\\.5{padding-bottom:calc(var(--spacing) * 3.5)}.pb-4{padding-bottom:calc(var(--spacing) * 4)}.pb-5{padding-bottom:calc(var(--spacing) * 5)}.pb-12{padding-bottom:calc(var(--spacing) * 12)}.pl-1{padding-left:var(--spacing)}.pl-2{padding-left:calc(var(--spacing) * 2)}.pl-2\\.5{padding-left:calc(var(--spacing) * 2.5)}.pl-3{padding-left:calc(var(--spacing) * 3)}.pl-4{padding-left:calc(var(--spacing) * 4)}.pl-5{padding-left:calc(var(--spacing) * 5)}.pl-6{padding-left:calc(var(--spacing) * 6)}.pl-8{padding-left:calc(var(--spacing) * 8)}.text-center{text-align:center}.text-left{text-align:left}.text-right{text-align:right}.align-bottom{vertical-align:bottom}.align-top{vertical-align:top}.font-mono{font-family:var(--font-mono)}.font-sans{font-family:var(--font-sans)}.font-serif{font-family:var(--font-serif)}.text-2xl{font-size:var(--text-2xl);line-height:var(--tw-leading,var(--text-2xl--line-height))}.text-3xl{font-size:var(--text-3xl);line-height:var(--tw-leading,var(--text-3xl--line-height))}.text-base{font-size:var(--text-base);line-height:var(--tw-leading,var(--text-base--line-height))}.text-lg{font-size:var(--text-lg);line-height:var(--tw-leading,var(--text-lg--line-height))}.text-sm{font-size:var(--text-sm);line-height:var(--tw-leading,var(--text-sm--line-height))}.text-xl{font-size:var(--text-xl);line-height:var(--tw-leading,var(--text-xl--line-height))}.text-xs{font-size:var(--text-xs);line-height:var(--tw-leading,var(--text-xs--line-height))}.text-\\[8\\.5px\\]{font-size:8.5px}.text-\\[8\\.7px\\]{font-size:8.7px}.text-\\[9\\.5px\\]{font-size:9.5px}.text-\\[9px\\]{font-size:9px}.text-\\[10\\.5px\\]{font-size:10.5px}.text-\\[10px\\]{font-size:10px}.text-\\[11\\.5px\\]{font-size:11.5px}.text-\\[11px\\]{font-size:11px}.text-\\[12\\.5px\\]{font-size:12.5px}.text-\\[12px\\]{font-size:12px}.text-\\[13\\.5px\\]{font-size:13.5px}.text-\\[13px\\]{font-size:13px}.text-\\[14\\.5px\\]{font-size:14.5px}.text-\\[14px\\]{font-size:14px}.text-\\[15\\.5px\\]{font-size:15.5px}.text-\\[15px\\]{font-size:15px}.text-\\[16px\\]{font-size:16px}.text-\\[17px\\]{font-size:17px}.text-\\[18px\\]{font-size:18px}.text-\\[19px\\]{font-size:19px}.text-\\[20px\\]{font-size:20px}.text-\\[22px\\]{font-size:22px}.text-\\[24px\\]{font-size:24px}.leading-\\[1\\.3\\]{--tw-leading:1.3;line-height:1.3}.leading-\\[1\\.5\\]{--tw-leading:1.5;line-height:1.5}.leading-\\[1\\.6\\]{--tw-leading:1.6;line-height:1.6}.leading-\\[1\\.42\\]{--tw-leading:1.42;line-height:1.42}.leading-\\[1\\.45\\]{--tw-leading:1.45;line-height:1.45}.leading-\\[1\\.55\\]{--tw-leading:1.55;line-height:1.55}.leading-\\[1\\.65\\]{--tw-leading:1.65;line-height:1.65}.leading-none{--tw-leading:1;line-height:1}.leading-relaxed{--tw-leading:var(--leading-relaxed);line-height:var(--leading-relaxed)}.leading-snug{--tw-leading:var(--leading-snug);line-height:var(--leading-snug)}.leading-tight{--tw-leading:var(--leading-tight);line-height:var(--leading-tight)}.font-bold{--tw-font-weight:var(--font-weight-bold);font-weight:var(--font-weight-bold)}.font-medium{--tw-font-weight:var(--font-weight-medium);font-weight:var(--font-weight-medium)}.font-normal{--tw-font-weight:var(--font-weight-normal);font-weight:var(--font-weight-normal)}.font-semibold{--tw-font-weight:var(--font-weight-semibold);font-weight:var(--font-weight-semibold)}.tracking-\\[-0\\.01em\\]{--tw-tracking:-.01em;letter-spacing:-.01em}.tracking-\\[0\\.01em\\]{--tw-tracking:.01em;letter-spacing:.01em}.tracking-\\[0\\.1em\\]{--tw-tracking:.1em;letter-spacing:.1em}.tracking-\\[0\\.04em\\]{--tw-tracking:.04em;letter-spacing:.04em}.tracking-\\[0\\.05em\\]{--tw-tracking:.05em;letter-spacing:.05em}.tracking-\\[0\\.06em\\]{--tw-tracking:.06em;letter-spacing:.06em}.tracking-\\[0\\.07em\\]{--tw-tracking:.07em;letter-spacing:.07em}.tracking-\\[0\\.08em\\]{--tw-tracking:.08em;letter-spacing:.08em}.tracking-\\[0\\.16em\\]{--tw-tracking:.16em;letter-spacing:.16em}.tracking-tight{--tw-tracking:var(--tracking-tight);letter-spacing:var(--tracking-tight)}.tracking-wide{--tw-tracking:var(--tracking-wide);letter-spacing:var(--tracking-wide)}.tracking-wider{--tw-tracking:var(--tracking-wider);letter-spacing:var(--tracking-wider)}.\\[text-wrap\\:balance\\]{text-wrap:balance}.break-words{overflow-wrap:break-word}.break-all{word-break:break-all}.whitespace-nowrap{white-space:nowrap}.whitespace-pre-line{white-space:pre-line}.whitespace-pre-wrap{white-space:pre-wrap}.\\!text-\\[\\#ecfdf5\\]{color:#ecfdf5!important}.text-\\[\\#0b1411\\]{color:#0b1411}.text-\\[\\#1c1326\\]{color:#1c1326}.text-\\[\\#2F3540\\]{color:#2f3540}.text-\\[\\#2d2638\\]{color:#2d2638}.text-\\[\\#3b424f\\]{color:#3b424f}.text-\\[\\#6b7280\\]{color:#6b7280}.text-\\[\\#6c7685\\]{color:#6c7685}.text-\\[\\#7C8696\\]{color:#7c8696}.text-\\[\\#7F8998\\]{color:#7f8998}.text-\\[\\#7c8696\\]{color:#7c8696}.text-\\[\\#7f8a9a\\]{color:#7f8a9a}.text-\\[\\#8E98A8\\]{color:#8e98a8}.text-\\[\\#8a8a8a\\]{color:#8a8a8a}.text-\\[\\#8a94a3\\]{color:#8a94a3}.text-\\[\\#8c96a6\\]{color:#8c96a6}.text-\\[\\#8d98a8\\]{color:#8d98a8}.text-\\[\\#8e98a7\\]{color:#8e98a7}.text-\\[\\#8f99a8\\]{color:#8f99a8}.text-\\[\\#9AA4B2\\],.text-\\[\\#9aa4b2\\]{color:#9aa4b2}.text-\\[\\#9e9e9e\\]{color:#9e9e9e}.text-\\[\\#10B981\\],.text-\\[\\#10b981\\]{color:#10b981}.text-\\[\\#34D399\\],.text-\\[\\#34d399\\]{color:#34d399}.text-\\[\\#60A5FA\\],.text-\\[\\#60a5fa\\]{color:#60a5fa}.text-\\[\\#93c5fd\\]{color:#93c5fd}.text-\\[\\#95a3b3\\]{color:#95a3b3}.text-\\[\\#96a0ae\\]{color:#96a0ae}.text-\\[\\#98a3b3\\]{color:#98a3b3}.text-\\[\\#454D5A\\]{color:#454d5a}.text-\\[\\#626C7C\\]{color:#626c7c}.text-\\[\\#707A89\\]{color:#707a89}.text-\\[\\#838d9c\\]{color:#838d9c}.text-\\[\\#848e9d\\]{color:#848e9d}.text-\\[\\#949ba6\\]{color:#949ba6}.text-\\[\\#8892A2\\]{color:#8892a2}.text-\\[\\#121316\\]{color:#121316}.text-\\[\\#697485\\]{color:#697485}.text-\\[\\#A6AFBC\\]{color:#a6afbc}.text-\\[\\#A7F3D0\\]{color:#a7f3d0}.text-\\[\\#B4BCC8\\]{color:#b4bcc8}.text-\\[\\#C5CCD6\\]{color:#c5ccd6}.text-\\[\\#CBD2DC\\]{color:#cbd2dc}.text-\\[\\#D2D8E0\\]{color:#d2d8e0}.text-\\[\\#D97706\\]{color:#d97706}.text-\\[\\#DCE1E9\\]{color:#dce1e9}.text-\\[\\#ECEFF4\\]{color:#eceff4}.text-\\[\\#ECEFF4\\]\\/90{color:oklab(95.1276% -.00119919 -.00734818/.9)}.text-\\[\\#EF4444\\]{color:#ef4444}.text-\\[\\#F59E0B\\]{color:#f59e0b}.text-\\[\\#F598A1\\]{color:#f598a1}.text-\\[\\#F598A1\\]\\/80{color:oklab(77.6929% .108816 .0265818/.8)}.text-\\[\\#FCA5A5\\]{color:#fca5a5}.text-\\[\\#FECDD3\\]{color:#fecdd3}.text-\\[\\#a6afbc\\]{color:#a6afbc}.text-\\[\\#b5becb\\]{color:#b5becb}.text-\\[\\#b6bfcc\\]{color:#b6bfcc}.text-\\[\\#c5cedb\\]{color:#c5cedb}.text-\\[\\#c7c7c7\\]{color:#c7c7c7}.text-\\[\\#c7d0dc\\]{color:#c7d0dc}.text-\\[\\#c8d0dc\\]{color:#c8d0dc}.text-\\[\\#c58af9\\]{color:#c58af9}.text-\\[\\#cbd3de\\]{color:#cbd3de}.text-\\[\\#cbd5e1\\]{color:#cbd5e1}.text-\\[\\#cccccc\\]{color:#ccc}.text-\\[\\#cfd6e0\\]{color:#cfd6e0}.text-\\[\\#d0d5dd\\]{color:#d0d5dd}.text-\\[\\#d1fae5\\]{color:#d1fae5}.text-\\[\\#d3dae4\\]{color:#d3dae4}.text-\\[\\#d4d4d4\\]{color:#d4d4d4}.text-\\[\\#d4dce6\\]{color:#d4dce6}.text-\\[\\#d5dce6\\]{color:#d5dce6}.text-\\[\\#d6dde8\\]{color:#d6dde8}.text-\\[\\#dce2eb\\]{color:#dce2eb}.text-\\[\\#dcfce7\\]{color:#dcfce7}.text-\\[\\#e0e0e0\\]{color:#e0e0e0}.text-\\[\\#e2e7ef\\]{color:#e2e7ef}.text-\\[\\#e2e8f0\\]{color:#e2e8f0}.text-\\[\\#e4e7ec\\]{color:#e4e7ec}.text-\\[\\#e6e6e6\\]{color:#e6e6e6}.text-\\[\\#e6ebf2\\]{color:#e6ebf2}.text-\\[\\#e6edf5\\]{color:#e6edf5}.text-\\[\\#ead6ff\\]{color:#ead6ff}.text-\\[\\#eceff4\\]{color:#eceff4}.text-\\[\\#ecfdf5\\]{color:#ecfdf5}.text-\\[\\#efefef\\]{color:#efefef}.text-\\[\\#f1f3f5\\]{color:#f1f3f5}.text-\\[\\#f3e8ff\\]{color:#f3e8ff}.text-amber-100{color:var(--color-amber-100)}.text-amber-200{color:var(--color-amber-200)}.text-amber-300{color:var(--color-amber-300)}.text-amber-400{color:var(--color-amber-400)}.text-amber-700{color:var(--color-amber-700)}.text-amber-800{color:var(--color-amber-800)}.text-amber-900{color:var(--color-amber-900)}.text-amber-950{color:var(--color-amber-950)}.text-blue-700{color:var(--color-blue-700)}.text-cyan-300{color:var(--color-cyan-300)}.text-cyan-400{color:var(--color-cyan-400)}.text-emerald-100{color:var(--color-emerald-100)}.text-emerald-200{color:var(--color-emerald-200)}.text-emerald-300{color:var(--color-emerald-300)}.text-emerald-400{color:var(--color-emerald-400)}.text-emerald-600{color:var(--color-emerald-600)}.text-emerald-700{color:var(--color-emerald-700)}.text-emerald-800{color:var(--color-emerald-800)}.text-emerald-900{color:var(--color-emerald-900)}.text-emerald-950{color:var(--color-emerald-950)}.text-gray-100{color:var(--color-gray-100)}.text-gray-200{color:var(--color-gray-200)}.text-gray-300{color:var(--color-gray-300)}.text-gray-400{color:var(--color-gray-400)}.text-orange-200{color:var(--color-orange-200)}.text-purple-100{color:var(--color-purple-100)}.text-purple-300{color:var(--color-purple-300)}.text-purple-400{color:var(--color-purple-400)}.text-purple-600{color:var(--color-purple-600)}.text-purple-900{color:var(--color-purple-900)}.text-rose-100{color:var(--color-rose-100)}.text-rose-200{color:var(--color-rose-200)}.text-rose-300{color:var(--color-rose-300)}.text-rose-600{color:var(--color-rose-600)}.text-rose-700{color:var(--color-rose-700)}.text-rose-800{color:var(--color-rose-800)}.text-rose-900{color:var(--color-rose-900)}.text-sky-100{color:var(--color-sky-100)}.text-sky-200{color:var(--color-sky-200)}.text-slate-100{color:var(--color-slate-100)}.text-slate-200{color:var(--color-slate-200)}.text-slate-300{color:var(--color-slate-300)}.text-slate-300\\/90{color:#cad5e2e6}@supports (color:color-mix(in lab, red, red)){.text-slate-300\\/90{color:color-mix(in oklab, var(--color-slate-300) 90%, transparent)}}.text-slate-400{color:var(--color-slate-400)}.text-slate-400\\/85{color:#90a1b9d9}@supports (color:color-mix(in lab, red, red)){.text-slate-400\\/85{color:color-mix(in oklab, var(--color-slate-400) 85%, transparent)}}.text-slate-500{color:var(--color-slate-500)}.text-slate-600{color:var(--color-slate-600)}.text-slate-700{color:var(--color-slate-700)}.text-slate-800{color:var(--color-slate-800)}.text-slate-900{color:var(--color-slate-900)}.text-stone-400{color:var(--color-stone-400)}.text-violet-300{color:var(--color-violet-300)}.text-violet-400{color:var(--color-violet-400)}.text-white{color:var(--color-white)}.text-white\\/50{color:#ffffff80}@supports (color:color-mix(in lab, red, red)){.text-white\\/50{color:color-mix(in oklab, var(--color-white) 50%, transparent)}}.text-white\\/55{color:#ffffff8c}@supports (color:color-mix(in lab, red, red)){.text-white\\/55{color:color-mix(in oklab, var(--color-white) 55%, transparent)}}.text-white\\/60{color:#fff9}@supports (color:color-mix(in lab, red, red)){.text-white\\/60{color:color-mix(in oklab, var(--color-white) 60%, transparent)}}.text-white\\/65{color:#ffffffa6}@supports (color:color-mix(in lab, red, red)){.text-white\\/65{color:color-mix(in oklab, var(--color-white) 65%, transparent)}}.text-white\\/75{color:#ffffffbf}@supports (color:color-mix(in lab, red, red)){.text-white\\/75{color:color-mix(in oklab, var(--color-white) 75%, transparent)}}.text-white\\/80{color:#fffc}@supports (color:color-mix(in lab, red, red)){.text-white\\/80{color:color-mix(in oklab, var(--color-white) 80%, transparent)}}.text-white\\/85{color:#ffffffd9}@supports (color:color-mix(in lab, red, red)){.text-white\\/85{color:color-mix(in oklab, var(--color-white) 85%, transparent)}}.text-white\\/90{color:#ffffffe6}@supports (color:color-mix(in lab, red, red)){.text-white\\/90{color:color-mix(in oklab, var(--color-white) 90%, transparent)}}.text-white\\/95{color:#fffffff2}@supports (color:color-mix(in lab, red, red)){.text-white\\/95{color:color-mix(in oklab, var(--color-white) 95%, transparent)}}.text-zinc-400{color:var(--color-zinc-400)}.capitalize{text-transform:capitalize}.normal-case{text-transform:none}.uppercase{text-transform:uppercase}.italic{font-style:italic}.tabular-nums{--tw-numeric-spacing:tabular-nums;font-variant-numeric:var(--tw-ordinal, ) var(--tw-slashed-zero, ) var(--tw-numeric-figure, ) var(--tw-numeric-spacing, ) var(--tw-numeric-fraction, )}.line-through{text-decoration-line:line-through}.underline{text-decoration-line:underline}.underline-offset-2{text-underline-offset:2px}.underline-offset-4{text-underline-offset:4px}.antialiased{-webkit-font-smoothing:antialiased;-moz-osx-font-smoothing:grayscale}.placeholder-\\[\\#6c7685\\]::placeholder{color:#6c7685}.placeholder-\\[\\#6d7787\\]::placeholder{color:#6d7787}.placeholder-\\[\\#7C8696\\]::placeholder{color:#7c8696}.placeholder-\\[\\#8e8e8e\\]::placeholder{color:#8e8e8e}.placeholder-\\[\\#626C7C\\]::placeholder{color:#626c7c}.placeholder-\\[\\#646e7d\\]::placeholder{color:#646e7d}.placeholder-\\[\\#667080\\]::placeholder{color:#667080}.placeholder-gray-500::placeholder{color:var(--color-gray-500)}.placeholder-white\\/40::placeholder{color:#fff6}@supports (color:color-mix(in lab, red, red)){.placeholder-white\\/40::placeholder{color:color-mix(in oklab, var(--color-white) 40%, transparent)}}.accent-\\[\\#2e6ff2\\]{accent-color:#2e6ff2}.accent-\\[\\#10B981\\],.accent-\\[\\#10b981\\]{accent-color:#10b981}.accent-\\[\\#2563EB\\]{accent-color:#2563eb}.opacity-0{opacity:0}.opacity-40{opacity:.4}.opacity-45{opacity:.45}.opacity-60{opacity:.6}.opacity-70{opacity:.7}.opacity-75{opacity:.75}.opacity-80{opacity:.8}.opacity-85{opacity:.85}.opacity-90{opacity:.9}.opacity-100{opacity:1}.shadow{--tw-shadow:0 1px 3px 0 var(--tw-shadow-color,#0000001a), 0 1px 2px -1px var(--tw-shadow-color,#0000001a);box-shadow:var(--tw-inset-shadow), var(--tw-inset-ring-shadow), var(--tw-ring-offset-shadow), var(--tw-ring-shadow), var(--tw-shadow)}.shadow-2xl{--tw-shadow:0 25px 50px -12px var(--tw-shadow-color,#00000040);box-shadow:var(--tw-inset-shadow), var(--tw-inset-ring-shadow), var(--tw-ring-offset-shadow), var(--tw-ring-shadow), var(--tw-shadow)}.shadow-2xs{--tw-shadow:0 1px var(--tw-shadow-color,#0000000d);box-shadow:var(--tw-inset-shadow), var(--tw-inset-ring-shadow), var(--tw-ring-offset-shadow), var(--tw-ring-shadow), var(--tw-shadow)}.shadow-\\[0_0_8px_rgba\\(52\\,211\\,153\\,0\\.7\\)\\]{--tw-shadow:0 0 8px var(--tw-shadow-color,#34d399b3);box-shadow:var(--tw-inset-shadow), var(--tw-inset-ring-shadow), var(--tw-ring-offset-shadow), var(--tw-ring-shadow), var(--tw-shadow)}.shadow-\\[0_0_30px_rgba\\(255\\,255\\,255\\,0\\.22\\)\\]{--tw-shadow:0 0 30px var(--tw-shadow-color,#ffffff38);box-shadow:var(--tw-inset-shadow), var(--tw-inset-ring-shadow), var(--tw-ring-offset-shadow), var(--tw-ring-shadow), var(--tw-shadow)}.shadow-\\[0_4px_14px_rgba\\(0\\,0\\,0\\,0\\.28\\)\\]{--tw-shadow:0 4px 14px var(--tw-shadow-color,#00000047);box-shadow:var(--tw-inset-shadow), var(--tw-inset-ring-shadow), var(--tw-ring-offset-shadow), var(--tw-ring-shadow), var(--tw-shadow)}.shadow-\\[0_10px_30px_rgba\\(0\\,0\\,0\\,0\\.45\\)\\]{--tw-shadow:0 10px 30px var(--tw-shadow-color,#00000073);box-shadow:var(--tw-inset-shadow), var(--tw-inset-ring-shadow), var(--tw-ring-offset-shadow), var(--tw-ring-shadow), var(--tw-shadow)}.shadow-\\[0_16px_36px_rgba\\(0\\,0\\,0\\,0\\.6\\)\\]{--tw-shadow:0 16px 36px var(--tw-shadow-color,#0009);box-shadow:var(--tw-inset-shadow), var(--tw-inset-ring-shadow), var(--tw-ring-offset-shadow), var(--tw-ring-shadow), var(--tw-shadow)}.shadow-\\[0_20px_44px_rgba\\(0\\,0\\,0\\,0\\.65\\)\\]{--tw-shadow:0 20px 44px var(--tw-shadow-color,#000000a6);box-shadow:var(--tw-inset-shadow), var(--tw-inset-ring-shadow), var(--tw-ring-offset-shadow), var(--tw-ring-shadow), var(--tw-shadow)}.shadow-\\[0_22px_54px_rgba\\(0\\,0\\,0\\,0\\.72\\)\\]{--tw-shadow:0 22px 54px var(--tw-shadow-color,#000000b8);box-shadow:var(--tw-inset-shadow), var(--tw-inset-ring-shadow), var(--tw-ring-offset-shadow), var(--tw-ring-shadow), var(--tw-shadow)}.shadow-\\[0_24px_64px_rgba\\(0\\,0\\,0\\,0\\.72\\)\\,0_0_0_1px_rgba\\(255\\,255\\,255\\,0\\.05\\)\\]{--tw-shadow:0 24px 64px var(--tw-shadow-color,#000000b8), 0 0 0 1px var(--tw-shadow-color,#ffffff0d);box-shadow:var(--tw-inset-shadow), var(--tw-inset-ring-shadow), var(--tw-ring-offset-shadow), var(--tw-ring-shadow), var(--tw-shadow)}.shadow-\\[0_32px_80px_rgba\\(0\\,0\\,0\\,0\\.85\\)\\,0_0_0_1\\.5px_\\#c58af9\\]{--tw-shadow:0 32px 80px var(--tw-shadow-color,#000000d9), 0 0 0 1.5px var(--tw-shadow-color,#c58af9);box-shadow:var(--tw-inset-shadow), var(--tw-inset-ring-shadow), var(--tw-ring-offset-shadow), var(--tw-ring-shadow), var(--tw-shadow)}.shadow-lg{--tw-shadow:0 10px 15px -3px var(--tw-shadow-color,#0000001a), 0 4px 6px -4px var(--tw-shadow-color,#0000001a);box-shadow:var(--tw-inset-shadow), var(--tw-inset-ring-shadow), var(--tw-ring-offset-shadow), var(--tw-ring-shadow), var(--tw-shadow)}.shadow-sm{--tw-shadow:0 1px 3px 0 var(--tw-shadow-color,#0000001a), 0 1px 2px -1px var(--tw-shadow-color,#0000001a);box-shadow:var(--tw-inset-shadow), var(--tw-inset-ring-shadow), var(--tw-ring-offset-shadow), var(--tw-ring-shadow), var(--tw-shadow)}.shadow-xl{--tw-shadow:0 20px 25px -5px var(--tw-shadow-color,#0000001a), 0 8px 10px -6px var(--tw-shadow-color,#0000001a);box-shadow:var(--tw-inset-shadow), var(--tw-inset-ring-shadow), var(--tw-ring-offset-shadow), var(--tw-ring-shadow), var(--tw-shadow)}.shadow-xs{--tw-shadow:0 1px 2px 0 var(--tw-shadow-color,#0000000d);box-shadow:var(--tw-inset-shadow), var(--tw-inset-ring-shadow), var(--tw-ring-offset-shadow), var(--tw-ring-shadow), var(--tw-shadow)}.ring,.ring-1{--tw-ring-shadow:var(--tw-ring-inset, ) 0 0 0 calc(1px + var(--tw-ring-offset-width)) var(--tw-ring-color,currentcolor);box-shadow:var(--tw-inset-shadow), var(--tw-inset-ring-shadow), var(--tw-ring-offset-shadow), var(--tw-ring-shadow), var(--tw-shadow)}.ring-2{--tw-ring-shadow:var(--tw-ring-inset, ) 0 0 0 calc(2px + var(--tw-ring-offset-width)) var(--tw-ring-color,currentcolor);box-shadow:var(--tw-inset-shadow), var(--tw-inset-ring-shadow), var(--tw-ring-offset-shadow), var(--tw-ring-shadow), var(--tw-shadow)}.ring-\\[\\#60A5FA\\]\\/60{--tw-ring-color:oklab(71.374% -.0380178 -.138248/.6)}.ring-white{--tw-ring-color:var(--color-white)}.ring-offset-2{--tw-ring-offset-width:2px;--tw-ring-offset-shadow:var(--tw-ring-inset, ) 0 0 0 var(--tw-ring-offset-width) var(--tw-ring-offset-color)}.ring-offset-\\[\\#262626\\]{--tw-ring-offset-color:#262626}.outline{outline-style:var(--tw-outline-style);outline-width:1px}.blur-md{--tw-blur:blur(var(--blur-md));filter:var(--tw-blur, ) var(--tw-brightness, ) var(--tw-contrast, ) var(--tw-grayscale, ) var(--tw-hue-rotate, ) var(--tw-invert, ) var(--tw-saturate, ) var(--tw-sepia, ) var(--tw-drop-shadow, )}.drop-shadow-\\[0_2px_10px_rgba\\(255\\,255\\,255\\,0\\.3\\)\\]{--tw-drop-shadow-size:drop-shadow(0 2px 10px var(--tw-drop-shadow-color,#ffffff4d));--tw-drop-shadow:var(--tw-drop-shadow-size);filter:var(--tw-blur, ) var(--tw-brightness, ) var(--tw-contrast, ) var(--tw-grayscale, ) var(--tw-hue-rotate, ) var(--tw-invert, ) var(--tw-saturate, ) var(--tw-sepia, ) var(--tw-drop-shadow, )}.drop-shadow-\\[0_2px_10px_rgba\\(255\\,255\\,255\\,0\\.28\\)\\]{--tw-drop-shadow-size:drop-shadow(0 2px 10px var(--tw-drop-shadow-color,#ffffff47));--tw-drop-shadow:var(--tw-drop-shadow-size);filter:var(--tw-blur, ) var(--tw-brightness, ) var(--tw-contrast, ) var(--tw-grayscale, ) var(--tw-hue-rotate, ) var(--tw-invert, ) var(--tw-saturate, ) var(--tw-sepia, ) var(--tw-drop-shadow, )}.filter{filter:var(--tw-blur, ) var(--tw-brightness, ) var(--tw-contrast, ) var(--tw-grayscale, ) var(--tw-hue-rotate, ) var(--tw-invert, ) var(--tw-saturate, ) var(--tw-sepia, ) var(--tw-drop-shadow, )}.backdrop-blur-\\[1px\\]{--tw-backdrop-blur:blur(1px);-webkit-backdrop-filter:var(--tw-backdrop-blur, ) var(--tw-backdrop-brightness, ) var(--tw-backdrop-contrast, ) var(--tw-backdrop-grayscale, ) var(--tw-backdrop-hue-rotate, ) var(--tw-backdrop-invert, ) var(--tw-backdrop-opacity, ) var(--tw-backdrop-saturate, ) var(--tw-backdrop-sepia, );backdrop-filter:var(--tw-backdrop-blur, ) var(--tw-backdrop-brightness, ) var(--tw-backdrop-contrast, ) var(--tw-backdrop-grayscale, ) var(--tw-backdrop-hue-rotate, ) var(--tw-backdrop-invert, ) var(--tw-backdrop-opacity, ) var(--tw-backdrop-saturate, ) var(--tw-backdrop-sepia, )}.backdrop-blur-\\[2px\\]{--tw-backdrop-blur:blur(2px);-webkit-backdrop-filter:var(--tw-backdrop-blur, ) var(--tw-backdrop-brightness, ) var(--tw-backdrop-contrast, ) var(--tw-backdrop-grayscale, ) var(--tw-backdrop-hue-rotate, ) var(--tw-backdrop-invert, ) var(--tw-backdrop-opacity, ) var(--tw-backdrop-saturate, ) var(--tw-backdrop-sepia, );backdrop-filter:var(--tw-backdrop-blur, ) var(--tw-backdrop-brightness, ) var(--tw-backdrop-contrast, ) var(--tw-backdrop-grayscale, ) var(--tw-backdrop-hue-rotate, ) var(--tw-backdrop-invert, ) var(--tw-backdrop-opacity, ) var(--tw-backdrop-saturate, ) var(--tw-backdrop-sepia, )}.backdrop-blur-md{--tw-backdrop-blur:blur(var(--blur-md));-webkit-backdrop-filter:var(--tw-backdrop-blur, ) var(--tw-backdrop-brightness, ) var(--tw-backdrop-contrast, ) var(--tw-backdrop-grayscale, ) var(--tw-backdrop-hue-rotate, ) var(--tw-backdrop-invert, ) var(--tw-backdrop-opacity, ) var(--tw-backdrop-saturate, ) var(--tw-backdrop-sepia, );backdrop-filter:var(--tw-backdrop-blur, ) var(--tw-backdrop-brightness, ) var(--tw-backdrop-contrast, ) var(--tw-backdrop-grayscale, ) var(--tw-backdrop-hue-rotate, ) var(--tw-backdrop-invert, ) var(--tw-backdrop-opacity, ) var(--tw-backdrop-saturate, ) var(--tw-backdrop-sepia, )}.backdrop-blur-sm{--tw-backdrop-blur:blur(var(--blur-sm));-webkit-backdrop-filter:var(--tw-backdrop-blur, ) var(--tw-backdrop-brightness, ) var(--tw-backdrop-contrast, ) var(--tw-backdrop-grayscale, ) var(--tw-backdrop-hue-rotate, ) var(--tw-backdrop-invert, ) var(--tw-backdrop-opacity, ) var(--tw-backdrop-saturate, ) var(--tw-backdrop-sepia, );backdrop-filter:var(--tw-backdrop-blur, ) var(--tw-backdrop-brightness, ) var(--tw-backdrop-contrast, ) var(--tw-backdrop-grayscale, ) var(--tw-backdrop-hue-rotate, ) var(--tw-backdrop-invert, ) var(--tw-backdrop-opacity, ) var(--tw-backdrop-saturate, ) var(--tw-backdrop-sepia, )}.backdrop-blur-xs{--tw-backdrop-blur:blur(var(--blur-xs));-webkit-backdrop-filter:var(--tw-backdrop-blur, ) var(--tw-backdrop-brightness, ) var(--tw-backdrop-contrast, ) var(--tw-backdrop-grayscale, ) var(--tw-backdrop-hue-rotate, ) var(--tw-backdrop-invert, ) var(--tw-backdrop-opacity, ) var(--tw-backdrop-saturate, ) var(--tw-backdrop-sepia, );backdrop-filter:var(--tw-backdrop-blur, ) var(--tw-backdrop-brightness, ) var(--tw-backdrop-contrast, ) var(--tw-backdrop-grayscale, ) var(--tw-backdrop-hue-rotate, ) var(--tw-backdrop-invert, ) var(--tw-backdrop-opacity, ) var(--tw-backdrop-saturate, ) var(--tw-backdrop-sepia, )}.transition{transition-property:color,background-color,border-color,outline-color,text-decoration-color,fill,stroke,--tw-gradient-from,--tw-gradient-via,--tw-gradient-to,opacity,box-shadow,transform,translate,scale,rotate,filter,-webkit-backdrop-filter,backdrop-filter,display,content-visibility,overlay,pointer-events;transition-timing-function:var(--tw-ease,var(--default-transition-timing-function));transition-duration:var(--tw-duration,var(--default-transition-duration))}.transition-\\[max-width\\]{transition-property:max-width;transition-timing-function:var(--tw-ease,var(--default-transition-timing-function));transition-duration:var(--tw-duration,var(--default-transition-duration))}.transition-all{transition-property:all;transition-timing-function:var(--tw-ease,var(--default-transition-timing-function));transition-duration:var(--tw-duration,var(--default-transition-duration))}.transition-colors{transition-property:color,background-color,border-color,outline-color,text-decoration-color,fill,stroke,--tw-gradient-from,--tw-gradient-via,--tw-gradient-to;transition-timing-function:var(--tw-ease,var(--default-transition-timing-function));transition-duration:var(--tw-duration,var(--default-transition-duration))}.transition-opacity{transition-property:opacity;transition-timing-function:var(--tw-ease,var(--default-transition-timing-function));transition-duration:var(--tw-duration,var(--default-transition-duration))}.transition-shadow{transition-property:box-shadow;transition-timing-function:var(--tw-ease,var(--default-transition-timing-function));transition-duration:var(--tw-duration,var(--default-transition-duration))}.transition-transform{transition-property:transform,translate,scale,rotate;transition-timing-function:var(--tw-ease,var(--default-transition-timing-function));transition-duration:var(--tw-duration,var(--default-transition-duration))}.duration-150{--tw-duration:.15s;transition-duration:.15s}.duration-200{--tw-duration:.2s;transition-duration:.2s}.duration-300{--tw-duration:.3s;transition-duration:.3s}.outline-none{--tw-outline-style:none;outline-style:none}.select-all{-webkit-user-select:all;user-select:all}.select-none{-webkit-user-select:none;user-select:none}.select-text{-webkit-user-select:text;user-select:text}@media (hover:hover){:is(:where(.group):hover .group-hover\\:flex){display:flex}:is(:where(.group):hover .group-hover\\:hidden){display:none}:is(:where(.group):hover .group-hover\\:text-white){color:var(--color-white)}:is(:where(.group):hover .group-hover\\:opacity-100){opacity:1}}.selection\\:bg-slate-900 ::selection{background-color:var(--color-slate-900)}.selection\\:bg-slate-900::selection{background-color:var(--color-slate-900)}.selection\\:text-white ::selection{color:var(--color-white)}.selection\\:text-white::selection{color:var(--color-white)}.placeholder\\:font-sans::placeholder{font-family:var(--font-sans)}.placeholder\\:text-\\[\\#6B7482\\]::placeholder{color:#6b7482}.placeholder\\:text-\\[\\#6b7280\\]::placeholder{color:#6b7280}.placeholder\\:text-\\[\\#7C8696\\]::placeholder{color:#7c8696}.placeholder\\:text-\\[\\#707A89\\]::placeholder{color:#707a89}.placeholder\\:text-\\[\\#66707F\\]::placeholder{color:#66707f}.placeholder\\:text-slate-400::placeholder{color:var(--color-slate-400)}.first\\:pt-0:first-child{padding-top:0}.last\\:border-r-0:last-child{border-right-style:var(--tw-border-style);border-right-width:0}.last\\:border-b-0:last-child{border-bottom-style:var(--tw-border-style);border-bottom-width:0}.last\\:pb-0:last-child{padding-bottom:0}.empty\\:before\\:text-white\\/40:empty:before{content:var(--tw-content);color:#fff6}@supports (color:color-mix(in lab, red, red)){.empty\\:before\\:text-white\\/40:empty:before{color:color-mix(in oklab, var(--color-white) 40%, transparent)}}.empty\\:before\\:content-\\[attr\\(data-placeholder\\)\\]:empty:before{--tw-content:attr(data-placeholder);content:var(--tw-content)}@media (hover:hover){.hover\\:h-6:hover{height:calc(var(--spacing) * 6)}.hover\\:scale-110:hover{--tw-scale-x:110%;--tw-scale-y:110%;--tw-scale-z:110%;scale:var(--tw-scale-x) var(--tw-scale-y)}.hover\\:scale-125:hover{--tw-scale-x:125%;--tw-scale-y:125%;--tw-scale-z:125%;scale:var(--tw-scale-x) var(--tw-scale-y)}.hover\\:border-\\[\\#2B3038\\]:hover{border-color:#2b3038}.hover\\:border-\\[\\#3d4251\\]:hover{border-color:#3d4251}.hover\\:border-\\[\\#535e70\\]:hover{border-color:#535e70}.hover\\:border-\\[\\#404958\\]:hover{border-color:#404958}.hover\\:border-\\[\\#495365\\]:hover{border-color:#495365}.hover\\:border-\\[\\#DC2626\\]:hover{border-color:#dc2626}.hover\\:border-\\[\\#c58af9\\]:hover{border-color:#c58af9}.hover\\:border-amber-700:hover{border-color:var(--color-amber-700)}.hover\\:border-emerald-400:hover{border-color:var(--color-emerald-400)}.hover\\:border-emerald-700:hover{border-color:var(--color-emerald-700)}.hover\\:border-rose-600:hover{border-color:var(--color-rose-600)}.hover\\:border-rose-700:hover{border-color:var(--color-rose-700)}.hover\\:border-slate-300:hover{border-color:var(--color-slate-300)}.hover\\:border-slate-400:hover{border-color:var(--color-slate-400)}.hover\\:border-slate-900:hover{border-color:var(--color-slate-900)}.hover\\:bg-\\[\\#1B1E23\\]:hover{background-color:#1b1e23}.hover\\:bg-\\[\\#1C2026\\]:hover{background-color:#1c2026}.hover\\:bg-\\[\\#1D4ED8\\]:hover{background-color:#1d4ed8}.hover\\:bg-\\[\\#1E2228\\]:hover{background-color:#1e2228}.hover\\:bg-\\[\\#1F2329\\]:hover{background-color:#1f2329}.hover\\:bg-\\[\\#1d4ed8\\]:hover{background-color:#1d4ed8}.hover\\:bg-\\[\\#1e312b\\]:hover{background-color:#1e312b}.hover\\:bg-\\[\\#2A2F37\\]:hover{background-color:#2a2f37}.hover\\:bg-\\[\\#2A2F38\\]:hover{background-color:#2a2f38}.hover\\:bg-\\[\\#2B1B1D\\]:hover{background-color:#2b1b1d}.hover\\:bg-\\[\\#2B3038\\]:hover{background-color:#2b3038}.hover\\:bg-\\[\\#2a2f37\\]:hover{background-color:#2a2f37}.hover\\:bg-\\[\\#2a3038\\]:hover{background-color:#2a3038}.hover\\:bg-\\[\\#2b313a\\]:hover{background-color:#2b313a}.hover\\:bg-\\[\\#2f2f2f\\]:hover{background-color:#2f2f2f}.hover\\:bg-\\[\\#3B82F6\\]:hover,.hover\\:bg-\\[\\#3b82f6\\]:hover{background-color:#3b82f6}.hover\\:bg-\\[\\#3b82f6\\]\\/30:hover{background-color:oklab(62.3083% -.0332476 -.185052/.3)}.hover\\:bg-\\[\\#3c3c3c\\]:hover{background-color:#3c3c3c}.hover\\:bg-\\[\\#10B981\\]\\/25:hover{background-color:oklab(69.5873% -.142158 .0448781/.25)}.hover\\:bg-\\[\\#10B981\\]\\/50:hover{background-color:oklab(69.5873% -.142158 .0448781/.5)}.hover\\:bg-\\[\\#262B33\\]:hover{background-color:#262b33}.hover\\:bg-\\[\\#272a32\\]:hover{background-color:#272a32}.hover\\:bg-\\[\\#292f37\\]:hover{background-color:#292f37}.hover\\:bg-\\[\\#20242B\\]:hover{background-color:#20242b}.hover\\:bg-\\[\\#22262C\\]:hover,.hover\\:bg-\\[\\#22262c\\]:hover{background-color:#22262c}.hover\\:bg-\\[\\#059669\\]:hover{background-color:#059669}.hover\\:bg-\\[\\#202228\\]:hover{background-color:#202228}.hover\\:bg-\\[\\#343434\\]:hover{background-color:#343434}.hover\\:bg-\\[\\#353535\\]:hover{background-color:#353535}.hover\\:bg-\\[\\#363636\\]:hover{background-color:#363636}.hover\\:bg-\\[\\#382124\\]:hover{background-color:#382124}.hover\\:bg-\\[\\#B91C1C\\]:hover{background-color:#b91c1c}.hover\\:bg-\\[\\#EF4444\\]\\/25:hover{background-color:oklab(63.6834% .187864 .0889285/.25)}.hover\\:bg-\\[\\#c42b1c\\]:hover{background-color:#c42b1c}.hover\\:bg-\\[\\#d2a1fb\\]:hover{background-color:#d2a1fb}.hover\\:bg-amber-100:hover{background-color:var(--color-amber-100)}.hover\\:bg-amber-500\\/20:hover{background-color:#f99c0033}@supports (color:color-mix(in lab, red, red)){.hover\\:bg-amber-500\\/20:hover{background-color:color-mix(in oklab, var(--color-amber-500) 20%, transparent)}}.hover\\:bg-amber-800:hover{background-color:var(--color-amber-800)}.hover\\:bg-black\\/35:hover{background-color:#00000059}@supports (color:color-mix(in lab, red, red)){.hover\\:bg-black\\/35:hover{background-color:color-mix(in oklab, var(--color-black) 35%, transparent)}}.hover\\:bg-black\\/40:hover{background-color:#0006}@supports (color:color-mix(in lab, red, red)){.hover\\:bg-black\\/40:hover{background-color:color-mix(in oklab, var(--color-black) 40%, transparent)}}.hover\\:bg-emerald-50:hover{background-color:var(--color-emerald-50)}.hover\\:bg-emerald-100:hover{background-color:var(--color-emerald-100)}.hover\\:bg-emerald-500\\/25:hover{background-color:#00bb7f40}@supports (color:color-mix(in lab, red, red)){.hover\\:bg-emerald-500\\/25:hover{background-color:color-mix(in oklab, var(--color-emerald-500) 25%, transparent)}}.hover\\:bg-emerald-900:hover{background-color:var(--color-emerald-900)}.hover\\:bg-purple-100:hover{background-color:var(--color-purple-100)}.hover\\:bg-purple-700:hover{background-color:var(--color-purple-700)}.hover\\:bg-red-500\\/20:hover{background-color:#fb2c3633}@supports (color:color-mix(in lab, red, red)){.hover\\:bg-red-500\\/20:hover{background-color:color-mix(in oklab, var(--color-red-500) 20%, transparent)}}.hover\\:bg-rose-50:hover{background-color:var(--color-rose-50)}.hover\\:bg-rose-100:hover{background-color:var(--color-rose-100)}.hover\\:bg-rose-600:hover{background-color:var(--color-rose-600)}.hover\\:bg-rose-800:hover{background-color:var(--color-rose-800)}.hover\\:bg-slate-50:hover{background-color:var(--color-slate-50)}.hover\\:bg-slate-50\\/70:hover{background-color:#f8fafcb3}@supports (color:color-mix(in lab, red, red)){.hover\\:bg-slate-50\\/70:hover{background-color:color-mix(in oklab, var(--color-slate-50) 70%, transparent)}}.hover\\:bg-slate-100:hover{background-color:var(--color-slate-100)}.hover\\:bg-slate-200:hover{background-color:var(--color-slate-200)}.hover\\:bg-slate-200\\/60:hover{background-color:#e2e8f099}@supports (color:color-mix(in lab, red, red)){.hover\\:bg-slate-200\\/60:hover{background-color:color-mix(in oklab, var(--color-slate-200) 60%, transparent)}}.hover\\:bg-slate-300:hover{background-color:var(--color-slate-300)}.hover\\:bg-slate-800:hover{background-color:var(--color-slate-800)}.hover\\:bg-violet-500\\/20:hover{background-color:#8d54ff33}@supports (color:color-mix(in lab, red, red)){.hover\\:bg-violet-500\\/20:hover{background-color:color-mix(in oklab, var(--color-violet-500) 20%, transparent)}}.hover\\:bg-white\\/15:hover{background-color:#ffffff26}@supports (color:color-mix(in lab, red, red)){.hover\\:bg-white\\/15:hover{background-color:color-mix(in oklab, var(--color-white) 15%, transparent)}}.hover\\:bg-white\\/\\[0\\.07\\]:hover{background-color:#ffffff12}@supports (color:color-mix(in lab, red, red)){.hover\\:bg-white\\/\\[0\\.07\\]:hover{background-color:color-mix(in oklab, var(--color-white) 7.0%, transparent)}}.hover\\:bg-white\\/\\[0\\.08\\]:hover{background-color:#ffffff14}@supports (color:color-mix(in lab, red, red)){.hover\\:bg-white\\/\\[0\\.08\\]:hover{background-color:color-mix(in oklab, var(--color-white) 8%, transparent)}}.hover\\:text-\\[\\#34D399\\]:hover,.hover\\:text-\\[\\#34d399\\]:hover{color:#34d399}.hover\\:text-\\[\\#60A5FA\\]:hover{color:#60a5fa}.hover\\:text-\\[\\#949ba6\\]:hover{color:#949ba6}.hover\\:text-\\[\\#DCE1E9\\]:hover{color:#dce1e9}.hover\\:text-\\[\\#ECEFF4\\]:hover{color:#eceff4}.hover\\:text-\\[\\#EF4444\\]:hover{color:#ef4444}.hover\\:text-\\[\\#F598A1\\]:hover{color:#f598a1}.hover\\:text-\\[\\#FCA5A5\\]:hover{color:#fca5a5}.hover\\:text-\\[\\#dce2eb\\]:hover{color:#dce2eb}.hover\\:text-\\[\\#eceff4\\]:hover{color:#eceff4}.hover\\:text-\\[\\#f1f3f5\\]:hover{color:#f1f3f5}.hover\\:text-purple-200:hover{color:var(--color-purple-200)}.hover\\:text-purple-700:hover{color:var(--color-purple-700)}.hover\\:text-red-300:hover{color:var(--color-red-300)}.hover\\:text-rose-300:hover{color:var(--color-rose-300)}.hover\\:text-rose-400:hover{color:var(--color-rose-400)}.hover\\:text-rose-600:hover{color:var(--color-rose-600)}.hover\\:text-rose-700:hover{color:var(--color-rose-700)}.hover\\:text-rose-950:hover{color:var(--color-rose-950)}.hover\\:text-slate-700:hover{color:var(--color-slate-700)}.hover\\:text-slate-800:hover{color:var(--color-slate-800)}.hover\\:text-slate-900:hover{color:var(--color-slate-900)}.hover\\:text-slate-950:hover{color:var(--color-slate-950)}.hover\\:text-white:hover{color:var(--color-white)}.hover\\:underline:hover{text-decoration-line:underline}.hover\\:brightness-105:hover{--tw-brightness:brightness(105%);filter:var(--tw-blur, ) var(--tw-brightness, ) var(--tw-contrast, ) var(--tw-grayscale, ) var(--tw-hue-rotate, ) var(--tw-invert, ) var(--tw-saturate, ) var(--tw-sepia, ) var(--tw-drop-shadow, )}}.focus\\:border-\\[\\#2e6ff2\\]:focus{border-color:#2e6ff2}.focus\\:border-\\[\\#3b82f6\\]:focus{border-color:#3b82f6}.focus\\:border-\\[\\#8ab4f8\\]:focus{border-color:#8ab4f8}.focus\\:border-\\[\\#60A5FA\\]:focus{border-color:#60a5fa}.focus\\:border-\\[\\#2563EB\\]:focus{border-color:#2563eb}.focus\\:border-\\[\\#c58af9\\]:focus{border-color:#c58af9}.focus\\:border-amber-600:focus{border-color:var(--color-amber-600)}.focus\\:border-rose-600:focus{border-color:var(--color-rose-600)}.focus\\:border-slate-400:focus{border-color:var(--color-slate-400)}.focus\\:border-slate-900:focus{border-color:var(--color-slate-900)}.focus\\:border-white\\/35:focus{border-color:#ffffff59}@supports (color:color-mix(in lab, red, red)){.focus\\:border-white\\/35:focus{border-color:color-mix(in oklab, var(--color-white) 35%, transparent)}}.focus\\:border-white\\/40:focus{border-color:#fff6}@supports (color:color-mix(in lab, red, red)){.focus\\:border-white\\/40:focus{border-color:color-mix(in oklab, var(--color-white) 40%, transparent)}}.focus\\:opacity-100:focus{opacity:1}.focus\\:ring-1:focus{--tw-ring-shadow:var(--tw-ring-inset, ) 0 0 0 calc(1px + var(--tw-ring-offset-width)) var(--tw-ring-color,currentcolor);box-shadow:var(--tw-inset-shadow), var(--tw-inset-ring-shadow), var(--tw-ring-offset-shadow), var(--tw-ring-shadow), var(--tw-shadow)}.focus\\:ring-slate-900:focus{--tw-ring-color:var(--color-slate-900)}.focus\\:outline-none:focus{--tw-outline-style:none;outline-style:none}.focus-visible\\:border-\\[\\#10B981\\]:focus-visible{border-color:#10b981}.focus-visible\\:ring-1:focus-visible{--tw-ring-shadow:var(--tw-ring-inset, ) 0 0 0 calc(1px + var(--tw-ring-offset-width)) var(--tw-ring-color,currentcolor);box-shadow:var(--tw-inset-shadow), var(--tw-inset-ring-shadow), var(--tw-ring-offset-shadow), var(--tw-ring-shadow), var(--tw-shadow)}.focus-visible\\:ring-\\[\\#10B981\\]:focus-visible{--tw-ring-color:#10b981}.focus-visible\\:outline-2:focus-visible{outline-style:var(--tw-outline-style);outline-width:2px}.focus-visible\\:outline-offset-2:focus-visible{outline-offset:2px}.focus-visible\\:outline-slate-900:focus-visible{outline-color:var(--color-slate-900)}.focus-visible\\:outline-white:focus-visible{outline-color:var(--color-white)}.focus-visible\\:outline-none:focus-visible{--tw-outline-style:none;outline-style:none}.active\\:scale-\\[0\\.99\\]:active{scale:.99}.active\\:cursor-grabbing:active{cursor:grabbing}.active\\:bg-\\[\\#262626\\]:active{background-color:#262626}.active\\:bg-slate-950:active{background-color:var(--color-slate-950)}.active\\:bg-white\\/\\[0\\.04\\]:active{background-color:#ffffff0a}@supports (color:color-mix(in lab, red, red)){.active\\:bg-white\\/\\[0\\.04\\]:active{background-color:color-mix(in oklab, var(--color-white) 4%, transparent)}}.disabled\\:pointer-events-none:disabled{pointer-events:none}.disabled\\:cursor-not-allowed:disabled{cursor:not-allowed}.disabled\\:bg-slate-50:disabled{background-color:var(--color-slate-50)}.disabled\\:text-slate-500:disabled{color:var(--color-slate-500)}.disabled\\:opacity-25:disabled{opacity:.25}.disabled\\:opacity-30:disabled{opacity:.3}.disabled\\:opacity-35:disabled{opacity:.35}.disabled\\:opacity-40:disabled{opacity:.4}.disabled\\:opacity-45:disabled{opacity:.45}.disabled\\:opacity-50:disabled{opacity:.5}.disabled\\:opacity-60:disabled{opacity:.6}@media (width>=480px){.min-\\[480px\\]\\:items-center{align-items:center}}@media (width>=40rem){.sm\\:col-span-1{grid-column:span 1/span 1}.sm\\:col-span-2{grid-column:span 2/span 2}.sm\\:col-span-3{grid-column:span 3/span 3}.sm\\:inline{display:inline}.sm\\:inline-block{display:inline-block}.sm\\:w-64{width:calc(var(--spacing) * 64)}.sm\\:w-72{width:calc(var(--spacing) * 72)}.sm\\:max-w-\\[130px\\]{max-width:130px}.sm\\:grid-cols-2{grid-template-columns:repeat(2,minmax(0,1fr))}.sm\\:grid-cols-3{grid-template-columns:repeat(3,minmax(0,1fr))}.sm\\:grid-cols-4{grid-template-columns:repeat(4,minmax(0,1fr))}.sm\\:grid-cols-5{grid-template-columns:repeat(5,minmax(0,1fr))}.sm\\:grid-cols-\\[1fr_auto\\]{grid-template-columns:1fr auto}.sm\\:flex-row{flex-direction:row}.sm\\:items-center{align-items:center}:where(.sm\\:divide-x>:not(:last-child)){--tw-divide-x-reverse:0;border-inline-style:var(--tw-border-style);border-inline-start-width:calc(1px * var(--tw-divide-x-reverse));border-inline-end-width:calc(1px * calc(1 - var(--tw-divide-x-reverse)))}:where(.sm\\:divide-y-0>:not(:last-child)){--tw-divide-y-reverse:0;border-bottom-style:var(--tw-border-style);border-top-style:var(--tw-border-style);border-top-width:calc(0px * var(--tw-divide-y-reverse));border-bottom-width:calc(0px * calc(1 - var(--tw-divide-y-reverse)))}.sm\\:border-r{border-right-style:var(--tw-border-style);border-right-width:1px}.sm\\:border-b-0{border-bottom-style:var(--tw-border-style);border-bottom-width:0}.sm\\:px-6{padding-inline:calc(var(--spacing) * 6)}.sm\\:pt-0{padding-top:0}.sm\\:text-4xl{font-size:var(--text-4xl);line-height:var(--tw-leading,var(--text-4xl--line-height))}.sm\\:text-base{font-size:var(--text-base);line-height:var(--tw-leading,var(--text-base--line-height))}.sm\\:text-lg{font-size:var(--text-lg);line-height:var(--tw-leading,var(--text-lg--line-height))}.sm\\:text-sm{font-size:var(--text-sm);line-height:var(--tw-leading,var(--text-sm--line-height))}}@media (width>=48rem){.md\\:sticky{position:sticky}.md\\:top-14{top:calc(var(--spacing) * 14)}.md\\:col-span-2{grid-column:span 2/span 2}.md\\:col-span-3{grid-column:span 3/span 3}.md\\:block{display:block}.md\\:inline{display:inline}.md\\:w-\\[220px\\]{width:220px}.md\\:grid-cols-2{grid-template-columns:repeat(2,minmax(0,1fr))}.md\\:grid-cols-3{grid-template-columns:repeat(3,minmax(0,1fr))}.md\\:grid-cols-4{grid-template-columns:repeat(4,minmax(0,1fr))}.md\\:grid-cols-5{grid-template-columns:repeat(5,minmax(0,1fr))}.md\\:grid-cols-\\[292px_minmax\\(0\\,1fr\\)\\]{grid-template-columns:292px minmax(0,1fr)}.md\\:flex-col{flex-direction:column}.md\\:flex-row{flex-direction:row}.md\\:items-start{align-items:flex-start}.md\\:justify-end{justify-content:flex-end}:where(.md\\:divide-x>:not(:last-child)){--tw-divide-x-reverse:0;border-inline-style:var(--tw-border-style);border-inline-start-width:calc(1px * var(--tw-divide-x-reverse));border-inline-end-width:calc(1px * calc(1 - var(--tw-divide-x-reverse)))}:where(.md\\:divide-y-0>:not(:last-child)){--tw-divide-y-reverse:0;border-bottom-style:var(--tw-border-style);border-top-style:var(--tw-border-style);border-top-width:calc(0px * var(--tw-divide-y-reverse));border-bottom-width:calc(0px * calc(1 - var(--tw-divide-y-reverse)))}.md\\:overflow-y-auto{overflow-y:auto}.md\\:border-r{border-right-style:var(--tw-border-style);border-right-width:1px}.md\\:border-b-0{border-bottom-style:var(--tw-border-style);border-bottom-width:0}.md\\:p-5{padding:calc(var(--spacing) * 5)}}@media (width>=64rem){.lg\\:col-span-4{grid-column:span 4/span 4}.lg\\:col-span-6{grid-column:span 6/span 6}.lg\\:col-span-8{grid-column:span 8/span 8}.lg\\:flex{display:flex}.lg\\:hidden{display:none}.lg\\:inline{display:inline}.lg\\:grid-cols-2{grid-template-columns:repeat(2,minmax(0,1fr))}.lg\\:grid-cols-3{grid-template-columns:repeat(3,minmax(0,1fr))}.lg\\:grid-cols-4{grid-template-columns:repeat(4,minmax(0,1fr))}.lg\\:grid-cols-5{grid-template-columns:repeat(5,minmax(0,1fr))}.lg\\:grid-cols-6{grid-template-columns:repeat(6,minmax(0,1fr))}.lg\\:grid-cols-12{grid-template-columns:repeat(12,minmax(0,1fr))}.lg\\:grid-cols-\\[260px_minmax\\(0\\,1fr\\)_520px\\]{grid-template-columns:260px minmax(0,1fr) 520px}.lg\\:grid-cols-\\[320px_1fr\\]{grid-template-columns:320px 1fr}.lg\\:flex-row{flex-direction:row}.lg\\:items-center{align-items:center}.lg\\:self-center{align-self:center}.lg\\:border-t-0{border-top-style:var(--tw-border-style);border-top-width:0}.lg\\:border-b-0{border-bottom-style:var(--tw-border-style);border-bottom-width:0}.lg\\:border-l{border-left-style:var(--tw-border-style);border-left-width:1px}}@media (width>=80rem){.xl\\:col-span-2{grid-column:span 2/span 2}.xl\\:col-span-3{grid-column:span 3/span 3}.xl\\:col-span-4{grid-column:span 4/span 4}.xl\\:col-span-5{grid-column:span 5/span 5}.xl\\:col-span-7{grid-column:span 7/span 7}.xl\\:col-span-8{grid-column:span 8/span 8}.xl\\:col-span-9{grid-column:span 9/span 9}.xl\\:inline{display:inline}.xl\\:grid-cols-2{grid-template-columns:repeat(2,minmax(0,1fr))}.xl\\:grid-cols-3{grid-template-columns:repeat(3,minmax(0,1fr))}.xl\\:grid-cols-12{grid-template-columns:repeat(12,minmax(0,1fr))}.xl\\:grid-cols-\\[270px_minmax\\(0\\,1fr\\)_570px\\]{grid-template-columns:270px minmax(0,1fr) 570px}.xl\\:border-r{border-right-style:var(--tw-border-style);border-right-width:1px}.xl\\:border-b-0{border-bottom-style:var(--tw-border-style);border-bottom-width:0}}.\\[\\&\\:\\:-webkit-scrollbar\\]\\:hidden::-webkit-scrollbar{display:none}}:host{--lightningcss-light: ;--lightningcss-dark:initial;color-scheme:dark;--cp-bg:#141619;--cp-board:#121417;--cp-surface:#1b1e23;--cp-elevated:#22262c;--cp-border:#2b3038;--cp-border-strong:#3a414d;--cp-ink:#eceff4;--cp-ink-muted:#a6afbc;--cp-ink-dim:#7c8696;--cp-accent:#10b981;--cp-accent-soft:#34d399;--cp-primary:#2563eb;-webkit-font-smoothing:antialiased;-moz-osx-font-smoothing:grayscale;letter-spacing:.005em;width:100%;height:100%;font-family:DM Sans,Plus Jakarta Sans,system-ui,-apple-system,sans-serif;display:block}*,:before,:after{box-sizing:border-box}.cp-root{background-color:var(--cp-bg);color:var(--cp-ink);font-family:DM Sans,Plus Jakarta Sans,system-ui,-apple-system,sans-serif}.cp-display{text-wrap:balance;font-family:Plus Jakarta Sans,DM Sans,system-ui,-apple-system,sans-serif}.cp-mono{font-variant-numeric:tabular-nums;font-family:JetBrains Mono,ui-monospace,SFMono-Regular,Menlo,monospace}.cp-board-dots{background-color:#121417;background-image:radial-gradient(circle,#242932 1px,#0000 1px);background-size:20px 20px}.cp-node{text-align:left;color:#e6ebf2;-webkit-user-select:none;user-select:none;background:#20242b;border:1px solid #353c47;border-radius:3px;flex-direction:column;justify-content:center;padding:3px 7px;transition:border-color .12s,background-color .12s,opacity .14s;display:flex;position:absolute;overflow:hidden}.cp-node:hover{background:#262b34;border-color:#5a6577}.cp-node.cp-status-done{color:#dcfce7;background:#182521;border-color:#2c5b4a}.cp-node.cp-status-done:hover{background:#1d2e28;border-color:#3a7a63}.cp-node.cp-status-current{color:#ecfdf5;background:#152b24;border-width:1.5px;border-color:#10b981}.cp-node.cp-status-current:hover{background:#19342b}.cp-node.cp-status-foundation{color:#dbeafe;background:#192231;border-color:#36507a}.cp-node.cp-status-foundation:hover{background:#1e2a3d;border-color:#496ca4}.cp-node.cp-status-blocked{color:#fee2e2;background:#2c1a1c;border-color:#8f3c42}.cp-node.cp-status-blocked:hover{background:#352022;border-color:#b44b52}.cp-node.cp-kind-assessment{padding:2px 6px}.cp-node.cp-chosen{outline-offset:1px;z-index:6;outline:2px solid #eceff4}.cp-node.cp-source{outline-offset:2px;z-index:7;outline:2px dashed #34d399}.cp-node.cp-dim{opacity:.28}.cp-node.cp-route-dim{opacity:.26}.cp-node.cp-route-highlight{opacity:1}::-webkit-scrollbar{width:7px;height:7px}::-webkit-scrollbar-track{background:#141619}::-webkit-scrollbar-thumb{background:#2e343e;border-radius:3px}::-webkit-scrollbar-thumb:hover{background:#414a58}.cp-no-scrollbar::-webkit-scrollbar{height:4px}@media (prefers-reduced-motion:reduce){*,:before,:after{transition-duration:.01ms!important;animation-duration:.01ms!important}}@property --tw-translate-x{syntax:\"*\";inherits:false;initial-value:0}@property --tw-translate-y{syntax:\"*\";inherits:false;initial-value:0}@property --tw-translate-z{syntax:\"*\";inherits:false;initial-value:0}@property --tw-scale-x{syntax:\"*\";inherits:false;initial-value:1}@property --tw-scale-y{syntax:\"*\";inherits:false;initial-value:1}@property --tw-scale-z{syntax:\"*\";inherits:false;initial-value:1}@property --tw-rotate-x{syntax:\"*\";inherits:false}@property --tw-rotate-y{syntax:\"*\";inherits:false}@property --tw-rotate-z{syntax:\"*\";inherits:false}@property --tw-skew-x{syntax:\"*\";inherits:false}@property --tw-skew-y{syntax:\"*\";inherits:false}@property --tw-space-y-reverse{syntax:\"*\";inherits:false;initial-value:0}@property --tw-divide-y-reverse{syntax:\"*\";inherits:false;initial-value:0}@property --tw-border-style{syntax:\"*\";inherits:false;initial-value:solid}@property --tw-gradient-position{syntax:\"*\";inherits:false}@property --tw-gradient-from{syntax:\"<color>\";inherits:false;initial-value:#0000}@property --tw-gradient-via{syntax:\"<color>\";inherits:false;initial-value:#0000}@property --tw-gradient-to{syntax:\"<color>\";inherits:false;initial-value:#0000}@property --tw-gradient-stops{syntax:\"*\";inherits:false}@property --tw-gradient-via-stops{syntax:\"*\";inherits:false}@property --tw-gradient-from-position{syntax:\"<length-percentage>\";inherits:false;initial-value:0%}@property --tw-gradient-via-position{syntax:\"<length-percentage>\";inherits:false;initial-value:50%}@property --tw-gradient-to-position{syntax:\"<length-percentage>\";inherits:false;initial-value:100%}@property --tw-leading{syntax:\"*\";inherits:false}@property --tw-font-weight{syntax:\"*\";inherits:false}@property --tw-tracking{syntax:\"*\";inherits:false}@property --tw-ordinal{syntax:\"*\";inherits:false}@property --tw-slashed-zero{syntax:\"*\";inherits:false}@property --tw-numeric-figure{syntax:\"*\";inherits:false}@property --tw-numeric-spacing{syntax:\"*\";inherits:false}@property --tw-numeric-fraction{syntax:\"*\";inherits:false}@property --tw-shadow{syntax:\"*\";inherits:false;initial-value:0 0 #0000}@property --tw-shadow-color{syntax:\"*\";inherits:false}@property --tw-shadow-alpha{syntax:\"<percentage>\";inherits:false;initial-value:100%}@property --tw-inset-shadow{syntax:\"*\";inherits:false;initial-value:0 0 #0000}@property --tw-inset-shadow-color{syntax:\"*\";inherits:false}@property --tw-inset-shadow-alpha{syntax:\"<percentage>\";inherits:false;initial-value:100%}@property --tw-ring-color{syntax:\"*\";inherits:false}@property --tw-ring-shadow{syntax:\"*\";inherits:false;initial-value:0 0 #0000}@property --tw-inset-ring-color{syntax:\"*\";inherits:false}@property --tw-inset-ring-shadow{syntax:\"*\";inherits:false;initial-value:0 0 #0000}@property --tw-ring-inset{syntax:\"*\";inherits:false}@property --tw-ring-offset-width{syntax:\"<length>\";inherits:false;initial-value:0}@property --tw-ring-offset-color{syntax:\"*\";inherits:false;initial-value:#fff}@property --tw-ring-offset-shadow{syntax:\"*\";inherits:false;initial-value:0 0 #0000}@property --tw-outline-style{syntax:\"*\";inherits:false;initial-value:solid}@property --tw-blur{syntax:\"*\";inherits:false}@property --tw-brightness{syntax:\"*\";inherits:false}@property --tw-contrast{syntax:\"*\";inherits:false}@property --tw-grayscale{syntax:\"*\";inherits:false}@property --tw-hue-rotate{syntax:\"*\";inherits:false}@property --tw-invert{syntax:\"*\";inherits:false}@property --tw-opacity{syntax:\"*\";inherits:false}@property --tw-saturate{syntax:\"*\";inherits:false}@property --tw-sepia{syntax:\"*\";inherits:false}@property --tw-drop-shadow{syntax:\"*\";inherits:false}@property --tw-drop-shadow-color{syntax:\"*\";inherits:false}@property --tw-drop-shadow-alpha{syntax:\"<percentage>\";inherits:false;initial-value:100%}@property --tw-drop-shadow-size{syntax:\"*\";inherits:false}@property --tw-backdrop-blur{syntax:\"*\";inherits:false}@property --tw-backdrop-brightness{syntax:\"*\";inherits:false}@property --tw-backdrop-contrast{syntax:\"*\";inherits:false}@property --tw-backdrop-grayscale{syntax:\"*\";inherits:false}@property --tw-backdrop-hue-rotate{syntax:\"*\";inherits:false}@property --tw-backdrop-invert{syntax:\"*\";inherits:false}@property --tw-backdrop-opacity{syntax:\"*\";inherits:false}@property --tw-backdrop-saturate{syntax:\"*\";inherits:false}@property --tw-backdrop-sepia{syntax:\"*\";inherits:false}@property --tw-duration{syntax:\"*\";inherits:false}@property --tw-content{syntax:\"*\";inherits:false;initial-value:\"\"}@property --tw-divide-x-reverse{syntax:\"*\";inherits:false;initial-value:0}@keyframes spin{to{transform:rotate(360deg)}}";
// src/core/shared/shadowDom.ts
function Zn(e, t) {
	if (typeof document > "u" || document.getElementById(t)) return;
	let n = [], r = /@property\s+--[^{]+\{[^}]*\}/g, i;
	for (; (i = r.exec(e)) !== null;) n.push(i[0]);
	if (n.length === 0) return;
	let a = document.createElement("style");
	a.id = t, a.textContent = n.join("\n"), document.head.appendChild(a);
}
// src/career-plan/mount.tsx
var Qn = "ce-career-plan-tw-properties";
function $n(e, t) {
	Zn(Xn, Qn);
	let n = e.shadowRoot || e.attachShadow({ mode: "open" });
	n.replaceChildren();
	let r = document.createElement("style");
	r.textContent = Xn, n.appendChild(r);
	let i = document.createElement("div");
	i.style.width = "100%", i.style.height = "100%", n.appendChild(i);
	let a = { current: t }, o = { current: null }, s = (0, Be.createRoot)(i);
	return s.render(S.createElement(Yn, {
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
			title: "Career Plan",
			markdown: "",
			json: "{}",
			activeRoute: "",
			currentStage: "",
			employerSafe: e !== "internal-backup"
		},
		openRoute: (e, t) => {
			o.current?.openRoute(e, t);
		},
		assignJob: (e) => {
			o.current?.assignJob(e);
		},
		refreshExternalContext: () => {
			o.current?.refreshExternalContext();
		},
		setActiveVisible: (e) => {
			o.current?.setActiveVisible(e);
		},
		unmount: () => {
			s?.unmount(), s = null, n.replaceChildren();
		}
	};
}
typeof window < "u" && (window.__ceCareerPlanWorkspace = { mount: $n });
export { $n as default, $n as mountCareerPlanWorkspace };
