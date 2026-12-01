// Contenu du cours — Mathématiques financières (IGENSIA, M1 Expert financier)
// Conventions de rédaction :
//  - <div class="box def|formule|methode|astuce|piege">…</div> : encadrés
//  - <div class="exemple"><h4>…</h4><p>énoncé</p><ol class="steps"><li>…</li></ol></div> : exemple résolu pas à pas
//  - <div data-widget="nom"></div> : illustration interactive
const R = String.raw;

export default [
  // ───────────────────────────────────────────── CHAPITRE 1
  {
    id: 'rappels',
    num: 1,
    title: "Rappels d'algèbre",
    subtitle: 'Les outils de calcul utilisés partout dans la matière',
    icon: 'sigma',
    color: 'violet',
    source: 'Rappels mathématiques — séance du 7 octobre',
    sections: [
      {
        id: 'r-2nd-degre',
        title: 'Équation du second degré',
        html: R`
<p>Une équation du second degré s'écrit $ax^2 + bx + c = 0$ avec $a \neq 0$. On la retrouve en mathématiques financières dès qu'on cherche un taux à partir de <strong>plusieurs sommes</strong> (exercice IX du TD par exemple).</p>
<div class="box methode"><h4>La méthode en 3 temps</h4>
<ol>
<li><strong>Identifier</strong> $a$, $b$ et $c$ (attention aux signes !).</li>
<li><strong>Calculer le discriminant</strong> $\Delta = b^2 - 4ac$.</li>
<li><strong>Conclure</strong> selon le signe de $\Delta$.</li>
</ol></div>
<div class="box formule"><h4>Selon le signe de Δ</h4>
<ul>
<li>$\Delta > 0$ : deux solutions $\;x_1 = \dfrac{-b + \sqrt{\Delta}}{2a}\;$ et $\;x_2 = \dfrac{-b - \sqrt{\Delta}}{2a}$</li>
<li>$\Delta = 0$ : une seule solution $\;x = \dfrac{-b}{2a}$</li>
<li>$\Delta < 0$ : pas de solution réelle</li>
</ul></div>
<div class="exemple"><h4>Exemple du cours : $3x^2 - 8x + 5 = 0$</h4>
<ol class="steps">
<li>On identifie : $a = 3$, $b = -8$, $c = 5$.</li>
<li>$\Delta = (-8)^2 - 4 \times 3 \times 5 = 64 - 60 = 4$. Comme $\Delta > 0$, il y a deux solutions et $\sqrt{\Delta} = 2$.</li>
<li>$x_1 = \dfrac{-(-8) + 2}{2 \times 3} = \dfrac{10}{6} = \dfrac{5}{3} \approx 1{,}67$</li>
<li>$x_2 = \dfrac{-(-8) - 2}{2 \times 3} = \dfrac{6}{6} = 1$</li>
<li><strong>Vérification</strong> (réflexe à prendre) : $3 \times 1^2 - 8 \times 1 + 5 = 0$ ✓</li>
</ol></div>
<div class="box piege"><h4>Piège classique</h4><p>$b = -8$ donc $-b = +8$ et $b^2 = (-8)^2 = 64$ (positif). Sur la calculatrice, tape bien <code>(-8)²</code> avec les parenthèses : <code>-8²</code> donne $-64$ !</p></div>
<div data-widget="delta"></div>
`,
      },
      {
        id: 'r-fractions',
        title: 'Équations avec des fractions',
        html: R`
<p>Quand l'inconnue est au dénominateur, on se ramène à une équation sans fraction en <strong>mettant tout au même dénominateur</strong>.</p>
<div class="box rappel"><h4>Rappel : même dénominateur</h4>
<p>Multiplier le numérateur <em>et</em> le dénominateur par le même nombre ne change pas la fraction : $\dfrac{1}{2} = \dfrac{1 \times 4}{2 \times 4} = \dfrac{4}{8}$. C'est ce qui permet d'additionner : $\dfrac{4}{2} + \dfrac{6}{2} = \dfrac{10}{2}$.</p></div>
<div class="exemple"><h4>Exemple du cours : $\dfrac{x+1}{x} + \dfrac{1-x}{x+2} = 4$</h4>
<ol class="steps">
<li><strong>Valeurs interdites</strong> : un dénominateur ne peut pas valoir 0, donc $x \neq 0$ et $x \neq -2$.</li>
<li>Dénominateur commun $x(x+2)$ : $\dfrac{(x+1)(x+2)}{x(x+2)} + \dfrac{x(1-x)}{x(x+2)} = \dfrac{4x(x+2)}{x(x+2)}$</li>
<li>Les dénominateurs étant égaux, on garde les numérateurs : $(x+1)(x+2) + x(1-x) = 4x(x+2)$</li>
<li>On développe : $x^2 + 3x + 2 + x - x^2 = 4x^2 + 8x$, soit $4x + 2 = 4x^2 + 8x$.</li>
<li>Tout d'un côté : $-4x^2 - 4x + 2 = 0$, puis on divise par 2 : $-2x^2 - 2x + 1 = 0$.</li>
<li>$a = -2,\ b = -2,\ c = 1$ ; $\Delta = (-2)^2 - 4 \times (-2) \times 1 = 4 + 8 = 12$.</li>
<li>$x_1 = \dfrac{2 + \sqrt{12}}{-4} \approx -1{,}37$ et $x_2 = \dfrac{2 - \sqrt{12}}{-4} \approx 0{,}37$. Aucune n'est interdite : les deux sont solutions.</li>
</ol></div>
`,
      },
      {
        id: 'r-puissances',
        title: 'Puissances et racines n-ièmes',
        html: R`
<p>C'est <strong>l'outil n°1</strong> des intérêts composés : on passe son temps à élever à une puissance $(1+t)^n$ ou à prendre une racine n-ième pour retrouver un taux.</p>
<div class="box formule"><h4>À connaître par cœur</h4>
<ul>
<li>$\sqrt[n]{a} = a^{\frac{1}{n}}$ &nbsp;— c'est comme ça qu'on la tape à la calculatrice.</li>
<li>$a^m \times a^n = a^{m+n}$ &nbsp;; &nbsp;$\dfrac{a^m}{a^n} = a^{m-n}$ &nbsp;; &nbsp;$(a^m)^n = a^{m \times n}$</li>
<li>$a^{-n} = \dfrac{1}{a^n}$ &nbsp;— utile pour l'actualisation : $C = V_n(1+t)^{-n}$</li>
<li>Si $x^n = a$ : $x = a^{\frac{1}{n}}$, et si $n$ est <strong>pair</strong> il y a aussi la solution négative $x = -a^{\frac{1}{n}}$.</li>
</ul></div>
<div class="exemple"><h4>Exemple du cours : $3x^8 - 15\,000 = 181\,608$</h4>
<ol class="steps">
<li>On isole le terme en $x$ : $3x^8 = 181\,608 + 15\,000 = 196\,608$.</li>
<li>On divise par 3 : $x^8 = 65\,536$.</li>
<li>Racine 8<sup>e</sup> : $x = 65\,536^{\frac{1}{8}} = 4$. Comme 8 est pair : $x = 4$ ou $x = -4$.</li>
</ol></div>
<div class="box astuce"><h4>En finance, on ne garde que le positif</h4><p>Quand l'inconnue est $(1+t)$, elle est forcément positive : on ignore la solution négative.</p></div>
`,
      },
      {
        id: 'r-changement',
        title: 'Changement de variable',
        html: R`
<p>Quand une équation contient $x^6$ et $x^3$ (ou $x^4$ et $x^2$), on pose $T = x^3$ : comme $x^6 = (x^3)^2 = T^2$, on retombe sur une équation du second degré en $T$.</p>
<div class="exemple"><h4>Exemple du cours : $-x^6 + 8x^3 - 7 = 0$</h4>
<ol class="steps">
<li>On pose $T = x^3$, donc $x^6 = T^2$ : l'équation devient $-T^2 + 8T - 7 = 0$.</li>
<li>$a = -1,\ b = 8,\ c = -7$ ; $\Delta = 8^2 - 4 \times (-1) \times (-7) = 64 - 28 = 36$, $\sqrt{\Delta} = 6$.</li>
<li>$T_1 = \dfrac{-8 + 6}{-2} = 1$ et $T_2 = \dfrac{-8 - 6}{-2} = 7$.</li>
<li>On revient à $x$ : $x^3 = T$ donc $x = \sqrt[3]{T}$. D'où $x = \sqrt[3]{1} = 1$ ou $x = \sqrt[3]{7} \approx 1{,}91$.</li>
</ol></div>
<div class="box astuce"><h4>Lien avec la finance</h4><p>Dans l'exercice IX du TD, on pose $X = (1+t)^{-3}$ : comme $(1+t)^{-6} = X^2$, on obtient une équation du second degré en $X$. Même technique !</p></div>
`,
      },
      {
        id: 'r-systemes',
        title: 'Systèmes de deux équations',
        html: R`
<p>Deux inconnues, deux équations. On utilise surtout la <strong>combinaison</strong> (on multiplie les équations pour qu'une inconnue disparaisse en additionnant) ou la <strong>substitution</strong> (on exprime une inconnue en fonction de l'autre).</p>
<div class="exemple"><h4>Exemple du cours : $\begin{cases} 3x - 2y = -7 \\ 4x + 5y = 6 \end{cases}$</h4>
<ol class="steps">
<li>But : éliminer $y$. On multiplie la 1<sup>re</sup> ligne par 5 et la 2<sup>e</sup> par 2 pour avoir $-10y$ et $+10y$ :<br>$15x - 10y = -35$ et $8x + 10y = 12$.</li>
<li>On additionne membre à membre : $23x = -23$, donc $x = -1$.</li>
<li>On remplace dans une équation : $4 \times (-1) + 5y = 6 \Rightarrow 5y = 10 \Rightarrow y = 2$.</li>
<li>Vérification dans l'autre : $3 \times (-1) - 2 \times 2 = -7$ ✓</li>
</ol></div>
<div class="box astuce"><h4>En finance : la substitution</h4><p>Dans les problèmes de « partage d'un capital » (TD V et VI), on a $C_1 + C_2 = \text{total}$, donc $C_2 = \text{total} - C_1$ : on remplace dans la 2<sup>e</sup> équation et il ne reste qu'une inconnue.</p></div>
`,
      },
      {
        id: 'r-ln',
        title: 'Le logarithme népérien (ln)',
        html: R`
<p>Quand l'inconnue est <strong>en exposant</strong> (on cherche une durée $n$), on utilise le logarithme népérien, touche <kbd>ln</kbd> de la calculatrice.</p>
<div class="box formule"><h4>La propriété clé</h4>
<p>$$\ln(a^n) = n \times \ln(a)$$</p>
<p>Elle « fait descendre » l'exposant. Exemple : $\ln(4^3) = 3 \ln(4)$.</p></div>
<div class="box methode"><h4>Résoudre $a^n = b$</h4>
<ol><li>On applique ln des deux côtés : $\ln(a^n) = \ln(b)$</li><li>On fait descendre l'exposant : $n \ln(a) = \ln(b)$</li><li>On isole : $n = \dfrac{\ln(b)}{\ln(a)}$</li></ol></div>
<div class="exemple"><h4>Exemple : $1{,}03^n = 2$</h4>
<ol class="steps"><li>$n \ln(1{,}03) = \ln(2)$</li><li>$n = \dfrac{\ln 2}{\ln 1{,}03} = \dfrac{0{,}6931}{0{,}02956} \approx 23{,}45$</li></ol></div>
`,
      },
      {
        id: 'r-calculatrice',
        title: 'Bien utiliser sa calculatrice',
        html: R`
<p>Le jour de l'évaluation, la moitié des erreurs viennent de la saisie. Voici les bons réflexes.</p>
<table class="tbl">
<thead><tr><th>Je veux calculer</th><th>Je tape</th></tr></thead>
<tbody>
<tr><td>$1{,}05^{3{,}5}$</td><td><code>1.05^3.5</code> (ou <code>1.05^(3.5)</code>)</td></tr>
<tr><td>$\sqrt[12]{1{,}08}$</td><td><code>1.08^(1/12)</code> — <strong>parenthèses obligatoires</strong></td></tr>
<tr><td>$(1{,}03)^{\frac{1}{6}} - 1$</td><td><code>1.03^(1/6)-1</code></td></tr>
<tr><td>$\dfrac{10\,000}{1{,}1^2}$</td><td><code>10000/1.1^2</code> ou <code>10000×1.1^-2</code></td></tr>
<tr><td>$\dfrac{\ln 2}{\ln 1{,}03}$</td><td><code>ln(2)/ln(1.03)</code></td></tr>
</tbody></table>
<div class="box piege"><h4>Ne pas arrondir trop tôt</h4><p>Garde le taux intermédiaire en mémoire (touche <kbd>Ans</kbd> ou <kbd>STO</kbd>) plutôt que de retaper 0,494 %. Dans le cours, arrondir le taux mensuel à 0,494 % donne 6 820,22 € au lieu de 6 819,63 € : un écart de 59 centimes. Le correcteur l'accepte en général, mais autant être précis.</p></div>
<div class="box astuce"><h4>Un taux s'écrit en décimal</h4><p>$3\,\% = \dfrac{3}{100} = 0{,}03$ donc $1 + t = 1{,}03$. Et $0{,}5\,\% = 0{,}005$ (pas 0,05 !).</p></div>
`,
      },
    ],
  },

  // ───────────────────────────────────────────── CHAPITRE 2
  {
    id: 'pourcentages',
    num: 2,
    title: 'Pourcentages et taux',
    subtitle: 'Variations, taux global, taux moyen',
    icon: 'percent',
    color: 'green',
    source: 'Rappels mathématiques — partie II',
    sections: [
      {
        id: 'p-variation',
        title: "Taux de variation et coefficient multiplicateur",
        html: R`
<p>Une valeur de départ $P_0$ subit une variation de taux $t$ et devient $P_1$.</p>
<div class="box formule"><h4>Les 3 formules</h4>
$$t = \frac{P_1 - P_0}{P_0} \qquad P_1 = P_0 \times (1+t) \qquad P_0 = \frac{P_1}{1+t}$$
<p>Le nombre $(1+t)$ s'appelle le <strong>coefficient multiplicateur</strong> (CM). Hausse de 12 % → CM = 1,12. Baisse de 30 % → CM = 0,70.</p></div>
<div class="exemple"><h4>Exemple : un prix passe de 80 € à 92 €</h4>
<ol class="steps"><li>$t = \dfrac{92 - 80}{80} = \dfrac{12}{80} = 0{,}15$</li><li>Soit une hausse de 15 %. Vérification : $80 \times 1{,}15 = 92$ ✓</li></ol></div>
`,
      },
      {
        id: 'p-global',
        title: 'Variations successives : le taux global',
        html: R`
<p>Quand plusieurs variations s'enchaînent, <strong>on multiplie les coefficients</strong>, on n'additionne jamais les pourcentages.</p>
<div class="box formule"><h4>Taux global $t_g$</h4>
$$t_g = (1 + t_1)(1 - t_2)(1 + t_3)\cdots - 1$$
<p>(+ pour une hausse, − pour une baisse)</p></div>
<div class="exemple"><h4>Exemple du cours : baisse de 30 % puis baisse de 20 %</h4>
<ol class="steps"><li>$t_g = (1 - 0{,}30)(1 - 0{,}20) - 1 = 0{,}70 \times 0{,}80 - 1$</li><li>$= 0{,}56 - 1 = -0{,}44$, soit une <strong>baisse globale de 44 %</strong>.</li><li>Et pas −50 % ! La 2<sup>e</sup> baisse s'applique sur un prix déjà réduit.</li></ol></div>
<div data-widget="chain"></div>
`,
      },
      {
        id: 'p-initial',
        title: 'Retrouver la valeur de départ',
        html: R`
<p>On connaît la valeur finale et les variations : on <strong>divise</strong> par le produit des coefficients.</p>
<div class="exemple"><h4>Exemple du cours : +12 % puis +28 %, prix final 2 075 €</h4>
<ol class="steps"><li>$P_1 = P_0 \times 1{,}12 \times 1{,}28$ donc $P_0 = \dfrac{P_1}{1{,}12 \times 1{,}28}$</li><li>$P_0 = \dfrac{2\,075}{1{,}4336} \approx 1\,447{,}41$ €</li></ol></div>
<div class="box astuce"><h4>C'est déjà de l'actualisation</h4><p>Le cours fait le lien : quel capital $C_0$ faut-il placer à 10 % par an pour avoir 10 000 € dans 2 ans ? $C_0 = \dfrac{10\,000}{1{,}10^2} \approx 8\,264{,}46$ €. Même logique : on divise par les coefficients.</p></div>
`,
      },
      {
        id: 'p-moyen',
        title: 'Le taux moyen',
        html: R`
<p>Le taux moyen $t_m$ est le taux <strong>constant</strong> qui, appliqué $n$ fois, donnerait la même évolution globale.</p>
<div class="box formule"><h4>Taux moyen sur $n$ périodes</h4>
$$t_m = \sqrt[n]{1 + t_g} - 1 = \left(\frac{P_1}{P_0}\right)^{\frac{1}{n}} - 1 \qquad\text{et inversement}\qquad t_g = (1+t_m)^n - 1$$
<p>Pour une hausse, on a toujours $t_m < t_g$ (le taux moyen est « par période », le global « sur toute la durée »).</p></div>
<div class="exemple"><h4>Exemple du cours : 10 500 € en 2010 → 11 260 € en 2015</h4>
<ol class="steps"><li>$n$ = nombre d'années de 2010 à 2015 = $2015 - 2010 = 5$.</li><li>$t_m = \left(\dfrac{11\,260}{10\,500}\right)^{\frac{1}{5}} - 1 = 1{,}07238^{0{,}2} - 1 \approx 0{,}0141$</li><li>Soit un taux moyen de <strong>1,41 % par an</strong>.</li></ol></div>
<div class="box piege"><h4>Compter les périodes</h4><p>De 2010 à 2015, il y a <strong>5</strong> variations annuelles (pas 6). On fait une soustraction : année d'arrivée − année de départ.</p></div>
`,
      },
      {
        id: 'p-unites',
        title: "Changer d'unité : taux moyen semestriel, mensuel…",
        html: R`
<p>On peut exprimer un taux moyen dans n'importe quelle unité : il suffit de compter le nombre de <strong>périodes de cette unité</strong> sur toute la durée.</p>
<div class="exemple"><h4>Exemple du cours : +4 % la 1<sup>re</sup> année, puis +0,2 % par mois la 2<sup>e</sup> année. Taux moyen semestriel ?</h4>
<ol class="steps">
<li>Taux global sur 2 ans : $t_g = (1{,}04)(1{,}002)^{12} - 1 \approx 0{,}0652$ soit 6,52 %. (La 2<sup>e</sup> année compte 12 hausses mensuelles.)</li>
<li>Sur 2 ans il y a <strong>4 semestres</strong> : $t_{ms} = \sqrt[4]{1{,}0652} - 1 \approx 0{,}0159$</li>
<li>Soit <strong>1,59 % par semestre</strong>.</li>
</ol></div>
<table class="tbl"><thead><tr><th>Durée</th><th>en années</th><th>en semestres</th><th>en trimestres</th><th>en mois</th></tr></thead>
<tbody><tr><td>1 an</td><td>1</td><td>2</td><td>4</td><td>12</td></tr><tr><td>7 ans</td><td>7</td><td>14</td><td>28</td><td>84</td></tr><tr><td>10 ans</td><td>10</td><td>20</td><td>40</td><td>120</td></tr></tbody></table>
`,
      },
    ],
  },

  // ───────────────────────────────────────────── CHAPITRE 3
  {
    id: 'suites',
    num: 3,
    title: 'Suites numériques',
    subtitle: 'Arithmétiques, géométriques, sommes',
    icon: 'chart-column',
    color: 'orange',
    source: 'Rappels mathématiques — partie III',
    sections: [
      {
        id: 's-arith',
        title: 'Suite arithmétique',
        html: R`
<p>On passe d'un terme au suivant en <strong>ajoutant</strong> toujours le même nombre $r$, la <em>raison</em>. Exemple : 35, 40, 45, 50… ($r = 5$).</p>
<div class="box formule"><h4>Terme général</h4>
$$U_n = U_1 + (n-1)\,r \qquad\text{et plus généralement}\qquad U_n = U_p + (n-p)\,r$$</div>
<div class="exemple"><h4>Exemple : $U_1 = 35$, $r = 5$. Calculer $U_{10}$ et $U_{300}$.</h4>
<ol class="steps"><li>$U_{10} = 35 + 9 \times 5 = 80$</li><li>$U_{300} = 35 + 299 \times 5 = 1\,530$</li></ol></div>
<div class="box astuce"><h4>En finance</h4><p>Les <strong>intérêts simples</strong> forment une suite arithmétique : on gagne le même montant d'intérêts chaque année.</p></div>
`,
      },
      {
        id: 's-geo',
        title: 'Suite géométrique',
        html: R`
<p>On passe d'un terme au suivant en <strong>multipliant</strong> toujours par le même nombre $q$, la <em>raison</em>. Exemple : 3, 12, 48, 192… ($q = 4$).</p>
<div class="box formule"><h4>Terme général</h4>
$$U_n = U_1 \times q^{\,n-1} \qquad\text{et plus généralement}\qquad U_n = U_p \times q^{\,n-p}$$</div>
<div class="box astuce"><h4>Le lien direct avec les intérêts composés</h4><p>Un capital placé à intérêts composés est une suite géométrique de raison $q = 1 + t$ : $C,\ C(1+t),\ C(1+t)^2,\ \dots,\ C(1+t)^n$. C'est exactement la formule $V_n = C(1+t)^n$.</p></div>
<div data-widget="suite"></div>
`,
      },
      {
        id: 's-sommes',
        title: 'Somme des termes',
        html: R`
<div class="box formule"><h4>Suite arithmétique</h4>
$$S = \text{nombre de termes} \times \frac{\text{premier terme} + \text{dernier terme}}{2}$$
<p>Pour $U_1 + \dots + U_n$ : $\;S = n \times \dfrac{U_1 + U_n}{2}$</p></div>
<div class="box formule"><h4>Suite géométrique ($q \neq 1$)</h4>
$$S = \text{premier terme} \times \frac{q^{\,\text{nombre de termes}} - 1}{q - 1}$$
<p>Pour $U_1 + \dots + U_n$ : $\;S = U_1 \times \dfrac{q^n - 1}{q - 1}$</p></div>
<div class="box piege"><h4>Nombre de termes de $U_p$ à $U_n$</h4><p>Il y a $n - p + 1$ termes. Du 10<sup>e</sup> au 300<sup>e</sup> : $300 - 10 + 1 = 291$ termes (pas 290).</p></div>
<div class="exemple"><h4>Exercice III.1 : somme du 10<sup>e</sup> au 300<sup>e</sup> terme, $U_1 = 35$, $r = 5$</h4>
<ol class="steps"><li>Premier terme de la somme : $U_{10} = 35 + 9 \times 5 = 80$</li><li>Dernier terme : $U_{300} = 35 + 299 \times 5 = 1\,530$</li><li>Nombre de termes : $300 - 10 + 1 = 291$</li><li>$S = 291 \times \dfrac{80 + 1\,530}{2} = 291 \times 805 = 234\,255$</li></ol></div>
`,
      },
      {
        id: 's-inconnues',
        title: 'Trouver une position ou un nombre de termes',
        html: R`
<div class="exemple"><h4>Position : à quel rang se trouve 131 220 ? ($U_{10} = 20$, $q = 3$)</h4>
<ol class="steps"><li>$U_n = U_{10} \times 3^{\,n-10}$ donc $131\,220 = 20 \times 3^{\,n-10}$</li><li>$3^{\,n-10} = \dfrac{131\,220}{20} = 6\,561$</li><li>$n - 10 = \dfrac{\ln 6\,561}{\ln 3} = 8$ (en effet $3^8 = 6\,561$)</li><li>Donc $n = 18$ : c'est le <strong>18<sup>e</sup> terme</strong>.</li></ol></div>
<div class="exemple"><h4>Nombre de termes (géométrique) : $S = 20\,475$, $U_1 = 5$, $q = 2$</h4>
<ol class="steps"><li>$5 \times \dfrac{2^n - 1}{2 - 1} = 20\,475$ donc $2^n - 1 = 4\,095$ et $2^n = 4\,096$</li><li>$n = \dfrac{\ln 4\,096}{\ln 2} = 12$ termes.</li></ol></div>
<div class="exemple"><h4>Nombre de termes (arithmétique) : $S = 125\,625$, $U_1 = 25$, $r = 6$</h4>
<ol class="steps"><li>$U_n = 25 + 6(n-1) = 6n + 19$</li><li>$S = n \times \dfrac{25 + 6n + 19}{2} = n(3n + 22) = 3n^2 + 22n$</li><li>On résout $3n^2 + 22n - 125\,625 = 0$ : $\Delta = 22^2 + 12 \times 125\,625 = 1\,507\,984$, $\sqrt{\Delta} = 1\,228$</li><li>$n = \dfrac{-22 + 1\,228}{6} = 201$ (on garde la solution positive) : <strong>201 termes</strong>.</li></ol></div>
`,
      },
    ],
  },

  // ───────────────────────────────────────────── CHAPITRE 4
  {
    id: 'interets',
    num: 4,
    title: 'Intérêts composés',
    subtitle: 'Opérations financières à long terme (OFLT)',
    icon: 'trending-up',
    color: 'sky',
    source: 'Cours OFLT — séance du 27 octobre',
    sections: [
      {
        id: 'ic-principe',
        title: 'Le principe : des intérêts qui produisent des intérêts',
        html: R`
<p>À <strong>intérêts composés</strong>, les intérêts gagnés à la fin de chaque période sont ajoutés au capital (on dit qu'ils sont <em>capitalisés</em>) et rapportent à leur tour des intérêts. C'est la règle des placements et des emprunts de <strong>plus d'un an</strong>, d'où le nom « opérations financières à long terme ».</p>
<div class="box def"><h4>Vocabulaire</h4>
<ul><li><strong>Capital</strong> $C$ (ou $V_0$) : la somme placée au départ.</li>
<li><strong>Taux</strong> $t$ : le pourcentage d'intérêt par période.</li>
<li><strong>Durée</strong> $n$ : le nombre de périodes.</li>
<li><strong>Capitalisation</strong> : le rythme auquel les intérêts sont ajoutés au capital (annuelle, semestrielle, trimestrielle, mensuelle).</li>
<li><strong>Valeur acquise</strong> $V_n$ : ce qu'on récupère à la fin = capital + intérêts.</li></ul></div>
<p>Compare ci-dessous : à intérêts simples on gagne toujours la même somme ; à intérêts composés, l'écart se creuse avec le temps (effet « boule de neige »).</p>
<div data-widget="growth"></div>
`,
      },
      {
        id: 'ic-valeur-acquise',
        title: 'La valeur acquise',
        html: R`
<div class="box formule"><h4>Formule fondamentale</h4>
$$V_n = C\,(1+t)^n \qquad\qquad \text{Intérêts} = V_n - C$$</div>
<div class="box piege"><h4>La règle d'or : même unité pour $t$ et $n$</h4>
<ul><li>Taux annuel → durée en <strong>années</strong></li><li>Taux semestriel → durée en <strong>semestres</strong></li><li>Taux trimestriel → durée en <strong>trimestres</strong></li><li>Taux mensuel → durée en <strong>mois</strong></li></ul>
<p>Et c'est <strong>la capitalisation qui impose l'unité</strong> : si la capitalisation est mensuelle, le taux doit être mensuel, donc la durée en mois. Si le taux de l'énoncé n'est pas dans la bonne unité, on calcule d'abord le <strong>taux équivalent</strong>.</p></div>
<div class="exemple"><h4>Exemple simple : 8 000 € placés 4 ans à 3 % par an, capitalisation annuelle</h4>
<ol class="steps"><li>Taux annuel, capitalisation annuelle : tout est cohérent, $n = 4$ ans.</li><li>$V_4 = 8\,000 \times 1{,}03^4 = 8\,000 \times 1{,}12551 \approx 9\,004{,}07$ €</li><li>Intérêts : $9\,004{,}07 - 8\,000 = 1\,004{,}07$ €</li></ol></div>
<div data-widget="timeline"></div>
`,
      },
      {
        id: 'ic-taux-eq',
        title: 'Les taux équivalents',
        html: R`
<div class="box def"><h4>Définition</h4><p>Deux taux sont <strong>équivalents</strong> si, pour le même capital et la même durée, ils donnent la <strong>même valeur acquise</strong>.</p></div>
<p>Placer $C$ un trimestre au taux trimestriel $t$ ou trois mois au taux mensuel $t_{me}$ doit donner la même chose :</p>
$$C(1 + t) = C(1 + t_{me})^3 \quad\Longrightarrow\quad t = (1+t_{me})^3 - 1 \quad\text{ou}\quad t_{me} = \sqrt[3]{1+t} - 1$$
<div class="box formule"><h4>Formule générale du cours</h4>
$$t_1 = (1 + t_2)^{\frac{n_2}{n_1}} - 1$$
<p>où $n_1$ et $n_2$ sont les nombres de périodes de chaque taux <strong>dans une même durée</strong> (par exemple 1 an).</p>
<p>Les cas les plus fréquents :</p>
$$t_{annuel} = (1 + t_{mensuel})^{12} - 1 \qquad t_{mensuel} = (1 + t_{annuel})^{\frac{1}{12}} - 1$$</div>
<div class="box methode"><h4>Ma méthode sans me tromper</h4>
<p>Je pars du taux connu et je me demande : <em>« combien de périodes connues y a-t-il dans une période cherchée ? »</em> C'est l'exposant.</p>
<ul><li>Mensuel → trimestriel : 3 mois dans un trimestre → exposant $3$</li><li>Trimestriel → mensuel : un mois = $\frac{1}{3}$ de trimestre → exposant $\frac{1}{3}$</li><li>Semestriel → annuel : exposant $2$ ; Semestriel → mensuel : exposant $\frac{1}{6}$</li></ul></div>
<div class="exemple"><h4>Exemples du cours</h4>
<ol class="steps"><li>Taux mensuel équivalent à 8 % annuel : $t_m = 1{,}08^{\frac{1}{12}} - 1 \approx 0{,}0064$ soit <strong>0,64 % par mois</strong>.</li><li>Taux annuel équivalent à 1,5 % mensuel : $t_a = 1{,}015^{12} - 1 \approx 0{,}1956$ soit <strong>19,56 % par an</strong>.</li></ol></div>
<div class="box piege"><h4>Ne pas confondre avec les taux proportionnels</h4><p>Diviser 8 % par 12 donne 0,667 % : c'est un taux <em>proportionnel</em> (utilisé pour les intérêts simples), pas équivalent. À intérêts composés, on utilise toujours les <strong>puissances et racines</strong>.</p></div>
<div data-widget="converter"></div>
`,
      },
      {
        id: 'ic-durees',
        title: 'Convertir les durées',
        html: R`
<p>Les énoncés donnent souvent des durées comme « 5 ans et 3 mois ». On les convertit dans l'unité de la capitalisation.</p>
<table class="tbl"><thead><tr><th>Durée</th><th>en mois</th><th>en trimestres</th><th>en semestres</th><th>en années</th></tr></thead>
<tbody>
<tr><td>5 ans et 3 mois</td><td>$5 \times 12 + 3 = 63$</td><td>$63 / 3 = 21$</td><td>$63 / 6 = 10{,}5$</td><td>$5 + \frac{3}{12} = 5{,}25$</td></tr>
<tr><td>6 ans et 9 mois</td><td>81</td><td>27</td><td>13,5</td><td>$6 + \frac{9}{12} = 6{,}75$</td></tr>
<tr><td>2 ans et 9 mois</td><td>33</td><td>11</td><td>5,5</td><td>2,75</td></tr>
<tr><td>3 ans et 6 mois</td><td>42</td><td>14</td><td>7</td><td>3,5</td></tr>
</tbody></table>
<div class="box astuce"><h4>Le plus sûr : passer par les mois</h4><p>Convertis tout en mois, puis divise par 3 (trimestres), 6 (semestres) ou 12 (années).</p></div>
<div class="box def"><h4>Durée non entière</h4><p>Dans le cours, on applique directement la formule avec un exposant décimal (ex. $(1+t)^{6{,}75}$). C'est la méthode à utiliser à l'évaluation.</p></div>
`,
      },
      {
        id: 'ic-applications',
        title: 'Les 3 applications du cours (Vn, t, n)',
        html: R`
<div class="exemple"><h4>i. Trouver $V_n$ — 5 000 € au taux semestriel de 3 % pendant 5 ans et 3 mois, capitalisation mensuelle</h4>
<ol class="steps">
<li>Capitalisation mensuelle ⇒ il faut un <strong>taux mensuel</strong> et une durée en <strong>mois</strong>.</li>
<li>Taux mensuel équivalent : 1 mois = $\frac{1}{6}$ de semestre, donc $t = 1{,}03^{\frac{1}{6}} - 1 \approx 0{,}494\,\%$ par mois.</li>
<li>Durée : $5 \times 12 + 3 = 63$ mois.</li>
<li>$V_n = 5\,000 \times 1{,}00494^{63} \approx 6\,819{,}63$ € (le cours trouve 6 820,22 € en arrondissant le taux à 0,494 %).</li>
<li>Raccourci : $1{,}03^{\frac{63}{6}} = 1{,}03^{10{,}5}$ — c'est pareil, 63 mois = 10,5 semestres.</li>
</ol></div>
<div class="exemple"><h4>ii. Trouver $t$ — 6 000 € deviennent 9 000 € en 6 ans et 9 mois, capitalisation annuelle</h4>
<ol class="steps">
<li>Capitalisation annuelle ⇒ taux annuel, durée en années : $n = 6 + \frac{9}{12} = 6{,}75$ ans.</li>
<li>$9\,000 = 6\,000(1+t)^{6{,}75}$ donc $(1+t)^{6{,}75} = \dfrac{9\,000}{6\,000} = 1{,}5$</li>
<li>Racine : $1 + t = 1{,}5^{\frac{1}{6{,}75}} \approx 1{,}0619$</li>
<li>$t \approx 6{,}19\,\%$ par an.</li>
</ol></div>
<div class="exemple"><h4>iii. Trouver $n$ — 5 000 € à 3 % semestriel deviennent 10 000 €, capitalisation semestrielle</h4>
<ol class="steps">
<li>Tout est en semestres. $10\,000 = 5\,000 \times 1{,}03^n$ donc $1{,}03^n = 2$.</li>
<li>Logarithme : $n \ln(1{,}03) = \ln(2)$</li>
<li>$n = \dfrac{\ln 2}{\ln 1{,}03} \approx 23{,}45$ semestres, soit environ 11,7 ans.</li>
</ol></div>
<div class="box methode"><h4>Résumé : isoler l'inconnue de $V_n = C(1+t)^n$</h4>
<table class="tbl"><tbody>
<tr><td>Je cherche $V_n$</td><td>$V_n = C(1+t)^n$</td></tr>
<tr><td>Je cherche $C$</td><td>$C = V_n(1+t)^{-n} = \dfrac{V_n}{(1+t)^n}$</td></tr>
<tr><td>Je cherche $t$</td><td>$t = \left(\dfrac{V_n}{C}\right)^{\frac{1}{n}} - 1$</td></tr>
<tr><td>Je cherche $n$</td><td>$n = \dfrac{\ln(V_n / C)}{\ln(1+t)}$</td></tr>
</tbody></table></div>
`,
      },
      {
        id: 'ic-actualisation',
        title: 'Capitalisation et actualisation',
        html: R`
<div class="box def"><h4>Deux sens de lecture de la même formule</h4>
<ul><li><strong>Capitaliser</strong> : partir d'aujourd'hui ($C$) pour trouver la valeur future ($V_n$). On multiplie par $(1+t)^n$.</li>
<li><strong>Actualiser</strong> : partir d'une somme future ($V_n$) pour trouver sa valeur aujourd'hui, appelée <strong>valeur actuelle</strong> $V_0$. On multiplie par $(1+t)^{-n}$.</li></ul>
$$V_0 = C = V_n\,(1+t)^{-n}$$</div>
<div class="exemple"><h4>TD VII : héritage de 125 000 € dans 2 ans, taux d'actualisation 6 % annuel</h4>
<ol class="steps"><li>On cherche la valeur aujourd'hui : $V_0 = 125\,000 \times 1{,}06^{-2}$</li><li>$V_0 = \dfrac{125\,000}{1{,}1236} \approx 111\,249{,}56$ €</li><li>Interprétation : recevoir 111 249,56 € aujourd'hui ou 125 000 € dans 2 ans, c'est équivalent à 6 %.</li></ol></div>
<div class="box astuce"><h4>Plusieurs sommes à des dates différentes</h4><p>Pour comparer ou additionner des sommes disponibles à des dates différentes, on les <strong>ramène toutes à la même date</strong> (souvent aujourd'hui, en actualisant chacune). C'est la clé de l'exercice IX.</p></div>
`,
      },
      {
        id: 'ic-problemes',
        title: 'Méthode pour les problèmes du TD',
        html: R`
<div class="box methode"><h4>Les 5 réflexes</h4>
<ol>
<li><strong>Repérer l'inconnue</strong> : $V_n$, $C$, $t$ ou $n$ ? Une ou deux ?</li>
<li><strong>Repérer la capitalisation</strong> : elle fixe l'unité de travail.</li>
<li><strong>Convertir</strong> le taux (taux équivalent) et la durée dans cette unité.</li>
<li><strong>Écrire l'équation</strong> $V_n = C(1+t)^n$ (une par placement s'il y en a plusieurs).</li>
<li><strong>Résoudre et vérifier</strong> : une valeur acquise est toujours plus grande que le capital, un taux plausible est entre 0 et 20 %.</li>
</ol></div>
<h3>Les 4 grands types de problèmes</h3>
<div class="types">
<div class="type"><h4>Partage d'un capital</h4><p>$C_1 + C_2 = \text{total}$ et une condition sur les valeurs acquises (égales, somme connue…). On remplace $C_2 = \text{total} - C_1$. <em>TD V et VI.</em></p></div>
<div class="type"><h4>Deux valeurs acquises connues</h4><p>$\dfrac{V_{10}}{V_7} = \dfrac{C(1+t)^{10}}{C(1+t)^7} = (1+t)^3$ : le capital s'élimine, on trouve $t$. <em>TD VIII.</em></p></div>
<div class="type"><h4>Valeur actuelle de plusieurs sommes</h4><p>On actualise chaque somme et on additionne. Si les durées sont $k$ et $2k$, on pose $X = (1+t)^{-k}$ ⇒ équation du 2<sup>nd</sup> degré. <em>TD IX.</em></p></div>
<div class="type"><h4>Intérêts connus</h4><p>On n'oublie pas que $V_n = C + \text{intérêts}$ avant d'appliquer la formule. <em>TD III et VIII.3.</em></p></div>
</div>
`,
      },
    ],
  },
];
