var Kurallar = (function(exports) {
	Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
	// src/domain/load.ts
	var ordered = (ladder) => [...new Set(ladder)].sort((a, b) => a - b);
	/** Salonda gerçekten bulunan bir sonraki zorluk. Destekte zorluk, destek azaldıkça artar. */
	function harder(loadG, ladder, type) {
		const steps = ordered(ladder);
		if (type === "bodyweight_assist") return steps.filter((x) => x < loadG).at(-1) ?? null;
		return steps.find((x) => x > loadG) ?? null;
	}
	function easier(loadG, ladder, type) {
		const steps = ordered(ladder);
		if (type === "bodyweight_assist") return steps.find((x) => x > loadG) ?? null;
		return steps.filter((x) => x < loadG).at(-1) ?? null;
	}
	/** Yükü en az verilen oranda azaltan en yakın gerçek ağırlık. */
	function reduceBy(loadG, cut, ladder, type) {
		if (type === "bodyweight_assist") return easier(loadG, ladder, type) ?? loadG;
		const steps = ordered(ladder);
		return steps.filter((x) => x <= loadG * (1 - cut)).at(-1) ?? Math.min(loadG, steps[0] ?? loadG);
	}
	var range = (from, to, step) => Array.from({ length: Math.floor((to - from) / step) + 1 }, (_, i) => Math.round((from + i * step) * 1e3));
	range(20, 250, 2.5), [...range(1, 10, 1), ...range(12, 50, 2)], range(5, 250, 5), [...range(2.5, 60, 2.5)], range(5, 100, 5);
	// src/domain/messages.ts
	var SAFETY = {
		emergency: {
			title: "Antrenmanı bırak",
			text: "Otur ya da uzan, yanında biri varsa haber ver. Göğüs ağrısı, bayılma ya da ciddi nefes darlığı varsa 112'yi ara. Uygulama ne olduğunu söyleyemez, bunu bir hekim değerlendirmeli."
		},
		sharp: {
			title: "Bugünlük bırak",
			text: "Keskin ya da artan ağrıda, uyuşmada ve karıncalanmada antrenmana devam etme. Geçmezse hekime görün."
		},
		joint: {
			title: "Bu hareketi bırak",
			text: "Yerine aynı bölgeyi çalıştıran başka bir hareket seçebilir ya da bu hareketi atlayabilirsin. Yeni harekette de ağrı olursa onu da bırak."
		},
		muscle: {
			title: "Kas yorgunluğu",
			text: "Dinlenmeyi uzatabilir ya da ağırlığı bir adım azaltabilirsin. Yorgunluk ağrıya dönüşürse hareketi bırak."
		}
	};
	// src/domain/progression.ts
	/** Eşikler ürün kararıdır, araştırma bulgusu değildir. Gerekçeler: PROGRESSION_RULES.md */
	var DEFAULT_PARAMS = {
		rirTarget: 2,
		maxJump: .1,
		repExtension: 2,
		lowStreak: 3,
		layoffDays: 14,
		layoffCut: .1,
		unknownRirSessions: 2
	};
	var WORKING = /* @__PURE__ */ new Set([
		"work",
		"top",
		"backoff",
		"amrap"
	]);
	var isWorking = (s) => s.done && WORKING.has(s.kind);
	var workingSets = (h) => h.sets.filter(isWorking);
	var decide = (action, loadG, reason) => ({
		action,
		loadG,
		reason
	});
	var reachedTop = (h) => {
		const sets = workingSets(h);
		return sets.length >= h.plannedSets && sets.every((s) => s.reps >= h.repMax);
	};
	var averageRir = (h) => {
		const known = workingSets(h).flatMap((s) => s.rir === null ? [] : [s.rir]);
		return known.length ? known.reduce((a, b) => a + b, 0) / known.length : null;
	};
	/** Bir sonraki antrenmanın ağırlık kararı. Saf fonksiyon: saate, veritabanına, ağa erişmez. */
	function suggest(input) {
		const p = {
			...DEFAULT_PARAMS,
			...input.params
		};
		const { ladder, loadType } = input;
		if (input.redFlag) return decide("STOP_SESSION", null, "RED_FLAG");
		const comparable = input.history.filter((h) => !h.deload && h.loadType === loadType && (loadType !== "machine_display" || h.gymId === input.gymId) && workingSets(h).length > 0);
		const last = comparable[0];
		const lastPain = input.history[0]?.pain === true || last?.pain === true;
		const sets = last ? workingSets(last) : [];
		const loads = [...new Set(sets.map((s) => s.loadG))];
		const load = loads.length ? loadType === "bodyweight_assist" ? Math.max(...loads) : Math.min(...loads) : null;
		if (input.pain || lastPain && !input.painCleared) return decide("HOLD_OR_SWAP", load, "PAIN");
		if (!last || load === null) return decide("CALIBRATE", null, input.history.length ? "NOT_COMPARABLE" : "NO_DATA");
		if (input.today - last.day >= p.layoffDays) return decide("RESUME_LIGHTER", reduceBy(load, p.layoffCut, ladder, loadType), "LAYOFF");
		if (lastPain) return decide("HOLD", load, "AFTER_PAIN");
		if (sets.length < last.plannedSets) return decide("HOLD", load, "INCOMPLETE");
		if (loads.length > 1) return decide("HOLD", load, "MIXED_LOAD");
		if (reachedTop(last)) {
			if (sets.some((s) => s.rir !== null && s.rir < p.rirTarget)) return decide("HOLD", load, "TOO_HARD");
			if (sets.some((s) => s.rir === null)) {
				const recent = comparable.slice(0, p.unknownRirSessions);
				if (!(recent.length === p.unknownRirSessions && recent.every((h) => reachedTop(h) && workingSets(h).every((s) => s.loadG === load)))) return decide("HOLD", load, "RIR_UNKNOWN");
			}
			const next = harder(load, ladder, loadType);
			if (next === null) return decide("ADD_REPS", load, "NO_HEAVIER_LOAD");
			const jumpBase = loadBase(load, loadType, input.bodyMassG);
			if (jumpBase !== null && Math.abs(next - load) / jumpBase > p.maxJump && !sets.every((s) => s.reps >= last.repMax + p.repExtension)) return decide("ADD_REPS", load, "STEP_TOO_BIG");
			return decide("INCREASE", next, "TOP_OF_RANGE");
		}
		if (sets.some((s) => s.reps < last.repMin)) {
			const recent = comparable.slice(0, p.lowStreak);
			const repeated = recent.length === p.lowStreak && recent.every((h) => workingSets(h).some((s) => s.reps < h.repMin));
			const now = averageRir(last);
			const before = averageRir(recent.at(-1));
			if (repeated && now !== null && before !== null && now < before) return decide("REVIEW", load, "STALLED_AND_HARDER");
			return decide("HOLD", load, repeated ? "BELOW_RANGE_REPEATED" : "BELOW_RANGE");
		}
		return decide("ADD_REPS", load, "IN_RANGE");
	}
	/** Artış oranının neye göre ölçüleceği. Vücut ağırlığı bilinmiyorsa oran hesaplanamaz. */
	function loadBase(load, type, bodyMassG) {
		if (type === "bodyweight_plus") return bodyMassG ? bodyMassG + load : null;
		if (type === "bodyweight_assist") return bodyMassG && bodyMassG > load ? bodyMassG - load : null;
		return load || null;
	}
	// src/domain/rotation.ts
	var localDay = (at) => Math.floor(Date.UTC(at.getFullYear(), at.getMonth(), at.getDate()) / 864e5);
	// src/domain/target.ts
	/** Setin ekrana hazır gelen tekrar (ya da saniye) sayısı */
	function targetReps({ decision, lastReps, index, repMin, repMax, measure }) {
		const last = lastReps[index] ?? lastReps.at(-1);
		if (last === void 0 || decision.reason === "AFTER_PAIN") return repMin;
		if (decision.action === "HOLD" || decision.action === "REVIEW") return Math.min(repMax, Math.max(repMin, last));
		if (decision.action !== "ADD_REPS") return repMin;
		const cap = {
			STEP_TOO_BIG: repMax + 2,
			NO_HEAVIER_LOAD: Math.ceil(repMax * 1.5)
		}[decision.reason] ?? repMax;
		return Math.min(cap, Math.max(repMin, last + (measure === "seconds" ? 5 : 1)));
	}
	// defter/kurallar.ts
	function aralik(tekrar) {
		const n = (String(tekrar).match(/\d+/g) ?? ["10"]).map(Number);
		const hi = n.at(-1);
		return n.length > 1 ? [Math.min(n[0], hi), hi] : [Math.max(1, Math.round(hi * .8)), hi];
	}
	var tur = (ad, kgli) => /destekli|assisted/i.test(ad) ? "bodyweight_assist" : kgli ? "machine_display" : /barfiks|pull-?up|chin|dips/i.test(ad) ? "bodyweight_plus" : "none";
	function oner(h, gecmis, simdi) {
		const [repMin, repMax] = aralik(h.tekrar);
		const sn = h.birim === "sn";
		const kgli = gecmis[0]?.setler.some((s) => s.kg) ?? false;
		const loadType = sn && !kgli ? "none" : tur(h.ad, kgli);
		const history = gecmis.map((k) => {
			const [lo, hi] = aralik(k.tk ?? h.tekrar);
			return {
				day: localDay(new Date(k.t)),
				gymId: "",
				plannedSets: k.hs ?? h.set,
				repMin: lo,
				repMax: hi,
				loadType: k.setler.some((s) => s.kg) === kgli ? loadType : "barbell_total",
				sets: k.setler.map((s) => ({
					kind: "work",
					done: true,
					loadG: Math.round((s.kg ?? 0) * 1e3),
					reps: s.tekrar ?? 0,
					rir: k.pay ?? null
				}))
			};
		});
		const step = h.adim * 1e3;
		const loads = history.flatMap((x) => x.sets.map((s) => s.loadG));
		const top = Math.max(0, ...loads) + step * 2;
		const ladder = loadType === "none" ? [] : [...loads, ...Array.from({ length: Math.ceil(top / step) + 1 }, (_, i) => i * step)];
		let d = suggest({
			history,
			today: localDay(new Date(simdi)),
			loadType,
			gymId: "",
			ladder,
			params: { rirTarget: 1 }
		});
		if (h.agriSonrasi && d.loadG !== null && d.action !== "RESUME_LIGHTER") d = {
			action: "HOLD",
			loadG: Math.max(0, ...history[0]?.sets.map((x) => x.loadG) ?? []),
			reason: "AFTER_PAIN"
		};
		const lastReps = history[0]?.sets.map((s) => s.reps) ?? [];
		const tekrarlar = Array.from({ length: 12 }, (_, index) => targetReps({
			decision: d,
			lastReps,
			index,
			repMin,
			repMax,
			measure: sn ? "seconds" : "reps"
		}));
		return {
			...d,
			tekrarlar,
			destek: loadType === "bodyweight_assist",
			ek: loadType === "bodyweight_plus"
		};
	}
	var kg = (g) => `${String(Math.round(g / 10) / 100).replace(".", ",")} kg`;
	/** Hareket ekranındaki ipucu */
	function cumle(d, sn) {
		const yuk = d.loadG ? kg(d.loadG) + (d.ek ? " ek ağırlık" : "") : "";
		switch (d.reason) {
			case "TOP_OF_RANGE": return d.destek ? `Bugün desteği ${kg(d.loadG)} yap. Geçen sefer bütün setlerde hedefi tutturdun.` : `Bugün ${yuk} dene. Geçen sefer bütün setlerde hedefi tutturdun.`;
			case "IN_RANGE": return `Bugünkü hedef: ${yuk ? "aynı ağırlıkla " : ""}geçen seferden ${sn ? "5 saniye" : "1 tekrar"} fazla.`;
			case "TOO_HARD": return "Geçen sefer hedefi tutturdun ama tükendin. Bugün aynı ağırlıkta kal.";
			case "RIR_UNKNOWN": return "Geçen sefer hedefi tutturdun. Bugün de tutarsa bir sonrakinde ağırlık artacak.";
			case "INCOMPLETE": return `Geçen sefer setler yarım kaldı. Bugün ${yuk ? "aynı ağırlıkla " : ""}hepsini tamamla.`;
			case "MIXED_LOAD": return "Geçen sefer setlerde ağırlık değişti. Bugün aynı ağırlıkları yap, tekrarı koru.";
			case "STEP_TOO_BIG": return "Bir sonraki ağırlık sana göre büyük bir adım. Önce tekrarı biraz daha artır.";
			case "NO_HEAVIER_LOAD": return `Hedefi tutturdun. Bugün ${sn ? "5 saniye" : "1 tekrar"} fazla yap.`;
			case "BELOW_RANGE": return "Geçen sefer hedefin altında kaldın. Aynı ağırlıkta kal, tekrarı toparla.";
			case "BELOW_RANGE_REPEATED": return "Birkaç antrenmandır hedefin altındasın. İstersen ağırlığı bir adım azalt.";
			case "STALLED_AND_HARDER": return "Son üç antrenman giderek zorlaştı. Az uyuduysan ya da yorgunsan ağırlığı bir adım azalt.";
			case "LAYOFF": return `İki haftadan uzun ara verdin. ${yuk ? `Bugün ${yuk} ile hafif başla.` : "Bugün hafif başla."}`;
			case "AFTER_PAIN": return "Ağrıdan sonraki ilk antrenman. Ağırlığı artırma, ağrı dönerse bırak.";
			default: return "";
		}
	}
	/** Antrenman sonundaki "sonraki sefer" satırı */
	function kisa(d, sn) {
		const yuk = d.loadG ? kg(d.loadG) + (d.destek ? " destek" : "") : "";
		if (d.action === "CALIBRATE") return "";
		if (d.action === "INCREASE") return `${yuk}${d.destek ? "" : ", ağırlık artıyor"}`;
		if (d.action === "ADD_REPS") return `${yuk ? `${yuk}, ` : ""}${sn ? "5 saniye" : "1 tekrar"} fazla`;
		return yuk ? `${yuk}, ağırlık aynı` : "aynı hedef";
	}
	exports.aralik = aralik;
	exports.cumle = cumle;
	exports.kisa = kisa;
	exports.oner = oner;
	exports.uyari = SAFETY;
	return exports;
})({});
