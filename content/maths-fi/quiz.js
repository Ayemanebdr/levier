// QCM de compréhension par chapitre. ans = index de la bonne réponse.
const R = String.raw;

export default {
  rappels: [
    { q: R`Pour $-2x^2 - 2x + 1 = 0$, le discriminant vaut :`, opts: ['−4', '12', '4', '−12'], ans: 1, exp: R`$\Delta = (-2)^2 - 4 \times (-2) \times 1 = 4 + 8 = 12$.` },
    { q: R`Si $\Delta < 0$, l'équation du second degré :`, opts: ['a deux solutions', 'a une solution', "n'a pas de solution réelle", 'a une infinité de solutions'], ans: 2, exp: 'Pas de racine carrée d\'un nombre négatif : aucune solution réelle.' },
    { q: R`$\sqrt[12]{1{,}08}$ se tape à la calculatrice :`, opts: ['1.08^1/12', '1.08^(1/12)', '1.08/12', '(1.08^12)'], ans: 1, exp: R`Sans parenthèses, <code>1.08^1/12</code> calcule $\frac{1{,}08^1}{12}$.` },
    { q: R`$(1+t)^{-n}$ est égal à :`, opts: [R`$-(1+t)^n$`, R`$\dfrac{1}{(1+t)^n}$`, R`$(1-t)^n$`, R`$\dfrac{1}{n(1+t)}$`], ans: 1, exp: R`Un exposant négatif signifie « l'inverse » : $a^{-n} = \frac{1}{a^n}$.` },
    { q: R`Pour résoudre $1{,}04^n = 3$, on calcule :`, opts: [R`$n = 3^{\frac{1}{1{,}04}}$`, R`$n = \dfrac{3}{1{,}04}$`, R`$n = \dfrac{\ln 3}{\ln 1{,}04}$`, R`$n = \ln\left(\dfrac{3}{1{,}04}\right)$`], ans: 2, exp: R`$n \ln 1{,}04 = \ln 3$ grâce à $\ln(a^n) = n\ln a$.` },
    { q: R`Dans $-x^6 + 8x^3 - 7 = 0$, on pose :`, opts: [R`$T = x^6$`, R`$T = x^2$`, R`$T = x^3$`, R`$T = 8x$`], ans: 2, exp: R`Avec $T = x^3$, on a $x^6 = T^2$ : équation du second degré en $T$.` },
    { q: R`Si $x^8 = 65\,536$, alors :`, opts: [R`$x = 8\,192$`, R`$x = 4$ ou $x = -4$`, R`$x = 4$ uniquement`, R`$x = 16$`], ans: 1, exp: R`$65\,536^{1/8} = 4$, et comme 8 est pair, $-4$ convient aussi.` },
    { q: R`$0{,}5\,\%$ s'écrit en décimal :`, opts: ['0,5', '0,05', '0,005', '5'], ans: 2, exp: R`$0{,}5 / 100 = 0{,}005$.` },
  ],
  pourcentages: [
    { q: R`Une hausse de 20 % suivie d'une baisse de 20 % donne :`, opts: ['0 %', '−4 %', '+4 %', '−2 %'], ans: 1, exp: R`$1{,}2 \times 0{,}8 - 1 = 0{,}96 - 1 = -4\,\%$.` },
    { q: R`Le coefficient multiplicateur d'une baisse de 35 % est :`, opts: ['0,35', '1,35', '0,65', '−0,35'], ans: 2, exp: R`$1 - 0{,}35 = 0{,}65$.` },
    { q: R`Un prix passe de 10 500 € (2010) à 11 260 € (2015). Combien de périodes annuelles ?`, opts: ['4', '5', '6', '2015'], ans: 1, exp: R`$2015 - 2010 = 5$ variations.` },
    { q: R`Le taux moyen sur $n$ périodes se calcule par :`, opts: [R`$\dfrac{t_g}{n}$`, R`$(1+t_g)^n - 1$`, R`$\sqrt[n]{1 + t_g} - 1$`, R`$n \times t_g$`], ans: 2, exp: R`C'est le taux constant qui, appliqué $n$ fois, redonne $t_g$.` },
    { q: R`Pour retrouver $P_0$ après +12 % puis +28 % :`, opts: [R`$P_1 \times 1{,}12 \times 1{,}28$`, R`$\dfrac{P_1}{1{,}12 \times 1{,}28}$`, R`$P_1 \times 0{,}60$`, R`$\dfrac{P_1}{1{,}40}$`], ans: 1, exp: R`On divise par le produit des coefficients (et pas par 1,40 : on n'additionne pas les %).` },
    { q: R`Sur 2 ans, combien y a-t-il de semestres ?`, opts: ['2', '4', '6', '24'], ans: 1, exp: '1 an = 2 semestres, donc 2 ans = 4 semestres.' },
    { q: R`Une hausse de 5 % par an pendant 7 ans représente une hausse globale d'environ :`, opts: ['35 %', '40,71 %', '5 %', '12 %'], ans: 1, exp: R`$1{,}05^7 - 1 \approx 40{,}71\,\%$ (effet cumulatif).` },
  ],
  suites: [
    { q: R`Dans une suite géométrique, on passe d'un terme au suivant en :`, opts: ['ajoutant la raison', 'multipliant par la raison', 'élevant au carré', 'ajoutant le terme précédent'], ans: 1, exp: 'Géométrique = multiplication ; arithmétique = addition.' },
    { q: R`Combien de termes du 10<sup>e</sup> au 300<sup>e</sup> ?`, opts: ['290', '291', '300', '310'], ans: 1, exp: R`$300 - 10 + 1 = 291$.` },
    { q: R`Le terme général d'une suite arithmétique est :`, opts: [R`$U_n = U_1 \times r^{n-1}$`, R`$U_n = U_1 + (n-1)r$`, R`$U_n = U_1 + nr$`, R`$U_n = n \times r$`], ans: 1, exp: R`De $U_1$ à $U_n$, on ajoute $(n-1)$ fois la raison.` },
    { q: R`Somme des $n$ premiers termes d'une suite géométrique ($q \neq 1$) :`, opts: [R`$U_1 \times \dfrac{q^n - 1}{q - 1}$`, R`$n \times \dfrac{U_1 + U_n}{2}$`, R`$U_1 \times q^n$`, R`$\dfrac{U_1}{1 - q}$`], ans: 0, exp: 'Formule du cours. La deuxième proposition est celle des suites arithmétiques.' },
    { q: R`Un capital placé à intérêts composés au taux $t$ forme une suite :`, opts: ['arithmétique de raison $t$', 'géométrique de raison $t$', 'géométrique de raison $1+t$', 'arithmétique de raison $1+t$'], ans: 2, exp: R`Chaque année on multiplie par $(1+t)$ : $V_n = C(1+t)^n$.` },
    { q: R`$U_{10} = 20$, $q = 3$. Alors $U_{12}$ vaut :`, opts: ['26', '60', '180', '540'], ans: 2, exp: R`$U_{12} = U_{10} \times 3^2 = 180$.` },
  ],
  interets: [
    { q: R`La valeur acquise d'un capital $C$ au taux $t$ pendant $n$ périodes est :`, opts: [R`$C(1 + nt)$`, R`$C(1+t)^n$`, R`$C(1+t)^{-n}$`, R`$C + t^n$`], ans: 1, exp: R`$C(1 + nt)$ est la formule des intérêts <em>simples</em>.` },
    { q: R`Capitalisation mensuelle, taux annuel de 6 %. Quel taux utiliser ?`, opts: ['6 %', '0,5 %', R`$1{,}06^{1/12} - 1 \approx 0{,}487\,\%$`, R`$1{,}06^{12} - 1$`], ans: 2, exp: 'La capitalisation impose un taux mensuel : on prend le taux équivalent (racine 12e), pas le taux proportionnel 6/12.' },
    { q: R`Taux annuel équivalent à 1 % mensuel :`, opts: ['12 %', '12,68 %', '11,36 %', '1 %'], ans: 1, exp: R`$1{,}01^{12} - 1 \approx 12{,}68\,\%$.` },
    { q: R`5 ans et 3 mois, en trimestres :`, opts: ['15', '21', '5,3', '63'], ans: 1, exp: R`63 mois / 3 = 21 trimestres.` },
    { q: R`Un capital a rapporté 3 200 € d'intérêts sur 12 500 €. $V_n$ vaut :`, opts: ['3 200 €', '12 500 €', '15 700 €', '9 300 €'], ans: 2, exp: R`$V_n = C + I$.` },
    { q: R`Actualiser une somme $V_n$ revient à calculer :`, opts: [R`$V_n(1+t)^n$`, R`$V_n(1+t)^{-n}$`, R`$V_n(1 - t)^n$`, R`$V_n - t \times n$`], ans: 1, exp: R`On « remonte le temps » : on divise par $(1+t)^n$.` },
    { q: R`Deux taux sont équivalents quand, pour le même capital et la même durée :`, opts: ['ils sont proportionnels', 'ils donnent la même valeur acquise', 'ils ont la même unité', 'leur somme vaut 1'], ans: 1, exp: 'Définition du cours.' },
    { q: R`On connaît $V_7$ et $V_{10}$. $\dfrac{V_{10}}{V_7}$ est égal à :`, opts: [R`$(1+t)^{17}$`, R`$(1+t)^{3}$`, R`$C(1+t)^3$`, R`$\dfrac{10}{7}$`], ans: 1, exp: R`Le capital s'élimine : $\frac{C(1+t)^{10}}{C(1+t)^7} = (1+t)^3$.` },
    { q: R`Pour un taux mensuel, la formule $t_1 = (1+t_2)^{\frac{n_2}{n_1}} - 1$ avec $t_2$ = 8 % annuel donne l'exposant :`, opts: ['12', R`$\frac{1}{12}$`, '8', R`$\frac{12}{8}$`], ans: 1, exp: R`$n_2 = 1$ an et $n_1 = 12$ mois : exposant $\frac{1}{12}$.` },
    { q: R`Un placement double en $n$ périodes. Quelle équation ?`, opts: [R`$(1+t)^n = 2$`, R`$(1+t) \times n = 2$`, R`$C(1+t)^n = C + 2$`, R`$(1+2t)^n = 1$`], ans: 0, exp: R`$2C = C(1+t)^n$, on simplifie par $C$.` },
  ],
};
